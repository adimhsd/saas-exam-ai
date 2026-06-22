"""
services/openai_service.py — OpenAI GPT-4.1 mini Scoring Service
AI Exam Assessment System

Dua tahap pemrosesan menggunakan GPT-4.1 mini:
1. cleanup_and_structure_ocr — Membersihkan teks OCR & memisahkan per soal
2. score_answers — Menilai jawaban mahasiswa berdasarkan rubrik dosen

Model: gpt-4.1-mini (sesuai PRD)
Token usage dicatat ke tabel token_usage_log.
"""

import json
import logging
from typing import Any

from openai import OpenAI

from config import get_settings
from utils.exceptions import OpenAIParseError

settings = get_settings()
logger = logging.getLogger(__name__)

# Inisialisasi OpenAI client (lazy — dibuat saat pertama dipakai)
_client: OpenAI | None = None

# Model yang digunakan sesuai PRD
OPENAI_MODEL = "gpt-4.1-mini"


def _get_client() -> OpenAI:
    """Kembalikan OpenAI client — buat jika belum ada (singleton)."""
    global _client
    if _client is None:
        _client = OpenAI(api_key=settings.openai_api_key)
    return _client


# ============================================================
# FUNGSI 1: Cleanup dan Struktur OCR
# ============================================================

def cleanup_and_structure_ocr(
    ocr_text: str,
    jumlah_soal: int,
) -> dict:
    """
    Membersihkan teks OCR mentah dan memisahkan jawaban per soal.

    Teks OCR sering mengandung noise, typo, atau karakter tidak valid.
    GPT-4.1 mini digunakan untuk:
    1. Identifikasi nama dan NIM mahasiswa di bagian atas
    2. Pisahkan jawaban berdasarkan penanda "Jawaban No. X"
    3. Bersihkan noise karakter yang tidak relevan

    Args:
        ocr_text: Teks mentah hasil OCR dari Datalab
        jumlah_soal: Jumlah soal dalam ujian

    Returns:
        dict berisi:
        {
            "nama": "nama mahasiswa",
            "nim": "nim mahasiswa",
            "jawaban": {
                "1": "teks jawaban soal 1",
                "2": "teks jawaban soal 2",
                ...
            }
        }

    Raises:
        OpenAIParseError: Jika output GPT tidak bisa diparsing
    """
    client = _get_client()

    system_prompt = (
        "Kamu adalah asisten yang bertugas membersihkan dan menyusun teks "
        "hasil OCR dari lembar jawaban ujian mahasiswa. "
        "Teks mungkin mengandung noise, typo, atau karakter tidak valid "
        "akibat proses scan.\n\n"
        "Tugasmu:\n"
        "1. Identifikasi nama dan NIM mahasiswa di bagian atas\n"
        "2. Pisahkan jawaban per soal berdasarkan penanda 'Jawaban No. X'\n"
        "3. Bersihkan noise karakter yang tidak relevan\n"
        "4. Kembalikan hasil dalam format JSON yang valid\n\n"
        "PENTING: Kembalikan HANYA JSON valid, tanpa teks tambahan apapun."
    )

    user_prompt = (
        f"Teks OCR berikut berasal dari lembar jawaban ujian "
        f"dengan {jumlah_soal} soal. "
        f"Proses dan kembalikan dalam format JSON:\n\n"
        f"{{\n"
        f'  "nama": "nama mahasiswa",\n'
        f'  "nim": "nim mahasiswa",\n'
        f'  "jawaban": {{\n'
        f'    "1": "teks jawaban soal 1",\n'
        f'    "2": "teks jawaban soal 2"\n'
        f"    ... dst hingga soal ke-{jumlah_soal}\n"
        f"  }}\n"
        f"}}\n\n"
        f"Teks OCR:\n{ocr_text}"
    )

    try:
        logger.info(
            f"Mengirim teks OCR ke GPT untuk cleanup "
            f"({len(ocr_text)} karakter, {jumlah_soal} soal)..."
        )

        response = client.chat.completions.create(
            model=OPENAI_MODEL,
            messages=[
                {"role": "system", "content": system_prompt},
                {"role": "user", "content": user_prompt},
            ],
            temperature=0.1,  # Konsisten, tidak kreatif
            response_format={"type": "json_object"},
        )

        raw_output = response.choices[0].message.content
        token_usage = {
            "prompt_tokens": response.usage.prompt_tokens,
            "completion_tokens": response.usage.completion_tokens,
            "total_tokens": response.usage.total_tokens,
            "stage": "OCR_CLEANUP",
            "model": OPENAI_MODEL,
        }

        logger.info(
            f"GPT OCR cleanup selesai: "
            f"{token_usage['total_tokens']} tokens digunakan"
        )

        # Parse JSON output
        try:
            parsed = json.loads(raw_output)
        except json.JSONDecodeError as e:
            # Coba ekstrak JSON dari response yang mungkin mengandung teks lain
            parsed = _extract_json_from_text(raw_output)
            if not parsed:
                raise OpenAIParseError(
                    f"Output GPT cleanup bukan JSON valid: {e}. "
                    f"Raw output: {raw_output[:300]}"
                )

        # Validasi struktur minimal
        if "jawaban" not in parsed:
            raise OpenAIParseError(
                f"Output GPT cleanup tidak mengandung field 'jawaban'. "
                f"Output: {raw_output[:300]}"
            )

        # Pastikan semua soal ada dalam output
        for i in range(1, jumlah_soal + 1):
            if str(i) not in parsed["jawaban"]:
                logger.warning(
                    f"Soal No. {i} tidak ditemukan dalam hasil cleanup OCR. "
                    f"Mengisi dengan string kosong."
                )
                parsed["jawaban"][str(i)] = ""

        return {
            "result": parsed,
            "token_usage": token_usage,
        }

    except OpenAIParseError:
        raise
    except Exception as e:
        raise OpenAIParseError(f"Error saat cleanup OCR dengan GPT: {e}")


# ============================================================
# FUNGSI 2: Scoring Jawaban per Soal
# ============================================================

def score_answers(structured_answers: dict, soal_list: list) -> dict:
    """
    Menilai setiap jawaban mahasiswa berdasarkan rubrik dan kunci jawaban dosen.

    Setiap soal dinilai dengan satu request GPT terpisah untuk
    menjaga fokus dan akurasi penilaian.

    Args:
        structured_answers: Output dari cleanup_and_structure_ocr()
            {"nama": "...", "nim": "...", "jawaban": {"1": "...", ...}}
        soal_list: List objek Soal dari database, berisi:
            - nomor: int
            - pertanyaan: str
            - bobot: int
            - kunci_jawaban: str
            - rubrik: str
            - keyword_penting: str

    Returns:
        dict berisi:
        {
            "results": [
                {
                    "nomor": 1,
                    "skor": 80,
                    "skor_maksimal": 100,
                    "feedback": "...",
                    "keyword_ditemukan": [...],
                    "keyword_tidak_ditemukan": [...],
                    "confidence": 0.92
                },
                ...
            ],
            "token_usage": {...}
        }

    Raises:
        OpenAIParseError: Jika output GPT tidak valid
    """
    client = _get_client()

    system_prompt = (
        "Kamu adalah asisten penilai ujian essay yang objektif dan konsisten. "
        "Nilailah jawaban mahasiswa berdasarkan rubrik yang diberikan. "
        "Berikan skor numerik dan feedback konstruktif dalam Bahasa Indonesia. "
        "Kembalikan hasil dalam format JSON valid.\n\n"
        "PENTING: Kembalikan HANYA JSON valid, tanpa teks tambahan apapun."
    )

    scoring_results = []
    total_prompt_tokens = 0
    total_completion_tokens = 0
    jawaban_map = structured_answers.get("jawaban", {})

    for soal in soal_list:
        nomor = soal.nomor
        jawaban_mahasiswa = jawaban_map.get(str(nomor), "").strip()

        if not jawaban_mahasiswa:
            # Soal tidak dijawab — beri skor 0 tanpa API call
            scoring_results.append({
                "nomor": nomor,
                "skor": 0,
                "skor_maksimal": soal.bobot,
                "feedback": "Jawaban tidak ditemukan pada lembar jawaban mahasiswa.",
                "keyword_ditemukan": [],
                "keyword_tidak_ditemukan": (
                    soal.keyword_penting.split(",") if soal.keyword_penting else []
                ),
                "confidence": 1.0,  # Pasti tidak ada jawaban
            })
            continue

        user_prompt = (
            f"Soal No. {nomor}: {soal.pertanyaan}\n"
            f"Bobot Nilai: {soal.bobot} poin\n\n"
            f"Kunci Jawaban:\n{soal.kunci_jawaban or '(tidak ada kunci jawaban)'}\n\n"
            f"Rubrik Penilaian:\n{soal.rubrik or '(tidak ada rubrik)'}\n\n"
            f"Keyword Penting yang Harus Muncul:\n"
            f"{soal.keyword_penting or '(tidak ada keyword khusus)'}\n\n"
            f"Jawaban Mahasiswa:\n{jawaban_mahasiswa}\n\n"
            f"Kembalikan hasil dalam format JSON:\n"
            f'{{\n'
            f'  "nomor": {nomor},\n'
            f'  "skor": <angka 0 sampai {soal.bobot}>,\n'
            f'  "skor_maksimal": {soal.bobot},\n'
            f'  "feedback": "<feedback konstruktif dalam Bahasa Indonesia>",\n'
            f'  "keyword_ditemukan": ["<keyword yang ada dalam jawaban>"],\n'
            f'  "keyword_tidak_ditemukan": ["<keyword yang tidak ada>"],\n'
            f'  "confidence": <angka 0.0 sampai 1.0>\n'
            f'}}'
        )

        try:
            logger.info(f"Menilai Soal No. {nomor} (bobot={soal.bobot})...")

            response = client.chat.completions.create(
                model=OPENAI_MODEL,
                messages=[
                    {"role": "system", "content": system_prompt},
                    {"role": "user", "content": user_prompt},
                ],
                temperature=0.2,
                response_format={"type": "json_object"},
            )

            raw_output = response.choices[0].message.content
            total_prompt_tokens += response.usage.prompt_tokens
            total_completion_tokens += response.usage.completion_tokens

            # Parse hasil
            try:
                result = json.loads(raw_output)
            except json.JSONDecodeError:
                result = _extract_json_from_text(raw_output)
                if not result:
                    raise OpenAIParseError(
                        f"Output GPT scoring soal {nomor} bukan JSON valid. "
                        f"Raw: {raw_output[:200]}"
                    )

            # Validasi dan sanitasi nilai
            result = _sanitize_scoring_result(result, nomor, soal.bobot)
            scoring_results.append(result)
            logger.info(
                f"Soal {nomor} dinilai: skor={result['skor']}/{result['skor_maksimal']}"
            )

        except OpenAIParseError:
            raise
        except Exception as e:
            raise OpenAIParseError(f"Error scoring soal {nomor}: {e}")

    token_usage = {
        "prompt_tokens": total_prompt_tokens,
        "completion_tokens": total_completion_tokens,
        "total_tokens": total_prompt_tokens + total_completion_tokens,
        "stage": "SCORING",
        "model": OPENAI_MODEL,
    }

    logger.info(
        f"Scoring selesai: {len(soal_list)} soal, "
        f"{token_usage['total_tokens']} tokens total"
    )

    return {
        "results": scoring_results,
        "token_usage": token_usage,
    }


def validate_scoring_output(output: dict, soal_list: list) -> bool:
    """
    Validasi output scoring sebelum disimpan ke database.

    Cek:
    - Semua field wajib ada (nomor, skor, skor_maksimal, feedback, confidence)
    - Jumlah soal dalam output sesuai jumlah soal ujian
    - Nilai skor dalam rentang 0 hingga skor_maksimal

    Args:
        output: Output dari score_answers() — dict berisi "results"
        soal_list: List objek Soal dari database

    Returns:
        True jika valid

    Raises:
        OpenAIParseError: Jika validasi gagal
    """
    results = output.get("results", [])
    required_fields = ["nomor", "skor", "skor_maksimal", "feedback", "confidence"]

    errors = []

    # Cek jumlah soal
    if len(results) != len(soal_list):
        errors.append(
            f"Jumlah soal dalam output ({len(results)}) "
            f"tidak sesuai dengan soal ujian ({len(soal_list)})"
        )

    soal_bobot_map = {s.nomor: s.bobot for s in soal_list}

    for result in results:
        nomor = result.get("nomor")

        # Cek field wajib
        for field in required_fields:
            if field not in result:
                errors.append(f"Soal {nomor}: field '{field}' tidak ada")

        # Cek range skor
        if "skor" in result and "skor_maksimal" in result:
            skor = result["skor"]
            skor_maks = result["skor_maksimal"]
            if not (0 <= skor <= skor_maks):
                errors.append(
                    f"Soal {nomor}: skor {skor} di luar rentang "
                    f"[0, {skor_maks}]"
                )

            # Validasi skor_maksimal sesuai bobot di database
            if nomor in soal_bobot_map:
                expected_maks = soal_bobot_map[nomor]
                if skor_maks != expected_maks:
                    logger.warning(
                        f"Soal {nomor}: skor_maksimal GPT ({skor_maks}) "
                        f"berbeda dengan bobot database ({expected_maks}). "
                        f"Menggunakan nilai database."
                    )
                    result["skor_maksimal"] = expected_maks
                    # Clamp skor agar tidak melebihi bobot database
                    result["skor"] = min(result["skor"], expected_maks)

        # Cek confidence range
        if "confidence" in result:
            conf = result["confidence"]
            if not (0.0 <= conf <= 1.0):
                result["confidence"] = max(0.0, min(1.0, conf))

    if errors:
        error_msg = f"Validasi output scoring gagal: {'; '.join(errors)}"
        logger.error(error_msg)
        raise OpenAIParseError(error_msg)

    return True


def build_final_result(
    submission,
    structured_answers: dict,
    scoring_output: dict,
    ocr_status: str,
) -> dict:
    """
    Susun output JSON final dari semua hasil pipeline.

    Args:
        submission: Instance model Submission
        structured_answers: Output cleanup_and_structure_ocr()
        scoring_output: Output score_answers()
        ocr_status: "OCR_SUCCESS" | "NEEDS_REVIEW" | "FAILED_OCR"

    Returns:
        dict hasil akhir sesuai format PRD
    """
    scoring_results = scoring_output.get("results", [])

    # Hitung total skor
    total_skor = sum(r.get("skor", 0) for r in scoring_results)
    total_maks = sum(r.get("skor_maksimal", 0) for r in scoring_results)
    rata_rata = (total_skor / len(scoring_results)) if scoring_results else 0
    is_sementara = (ocr_status == "NEEDS_REVIEW")

    return {
        "nim": submission.mahasiswa.nim if submission.mahasiswa else "",
        "nama": structured_answers.get("nama", ""),
        "ujian_id": submission.ujian_id,
        "ocr_confidence": float(submission.ocr_confidence) if submission.ocr_confidence is not None else 0.0,
        "status_ocr": ocr_status,
        "soal": scoring_results,
        "total_skor": total_skor,
        "total_skor_maksimal": total_maks,
        "rata_rata_skor": round(rata_rata, 2),
        "is_sementara": is_sementara,
        "jawaban_bersih": structured_answers.get("jawaban", {}),
    }


# ============================================================
# HELPER FUNCTIONS
# ============================================================

def _extract_json_from_text(text: str) -> dict | None:
    """
    Coba ekstrak JSON dari teks yang mungkin mengandung penjelasan tambahan.
    Berguna jika GPT mengembalikan teks sebelum/sesudah JSON.
    """
    import re
    # Cari blok JSON di dalam teks
    pattern = r'\{[^{}]*(?:\{[^{}]*\}[^{}]*)*\}'
    matches = re.findall(pattern, text, re.DOTALL)
    for match in matches:
        try:
            return json.loads(match)
        except json.JSONDecodeError:
            continue
    return None


def _sanitize_scoring_result(result: dict, nomor: int, bobot: int) -> dict:
    """
    Sanitasi dan normalisasi satu hasil scoring.
    Pastikan semua field ada dengan nilai default yang aman.
    """
    return {
        "nomor": result.get("nomor", nomor),
        "skor": max(0, min(int(result.get("skor", 0)), bobot)),
        "skor_maksimal": bobot,
        "feedback": str(result.get("feedback", "Tidak ada feedback.")),
        "keyword_ditemukan": result.get("keyword_ditemukan", []) or [],
        "keyword_tidak_ditemukan": result.get("keyword_tidak_ditemukan", []) or [],
        "confidence": max(0.0, min(1.0, float(result.get("confidence", 0.8)))),
    }
