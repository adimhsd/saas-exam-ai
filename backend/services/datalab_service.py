"""
services/datalab_service.py — Datalab OCR Service
AI Exam Assessment System

Mengirim file PDF ke Datalab API untuk ekstraksi teks (OCR)
dan mengevaluasi confidence score hasilnya.

Threshold confidence (sesuai PRD):
  ≥ 0.80 → OCR_SUCCESS
  0.60–0.79 → NEEDS_REVIEW
  < 0.60 → FAILED_OCR

Datalab API Docs: https://www.datalab.to/docs/
Endpoint: POST /api/v1/convert
"""

import logging
import time
from typing import Optional, Tuple

import httpx

from config import get_settings
from utils.exceptions import (
    DataLabCreditsExhaustedError,
    DataLabParseError,
    DataLabRateLimitError,
    DataLabServerError,
    DataLabTimeoutError,
)

settings = get_settings()
logger = logging.getLogger(__name__)

# Endpoint Datalab OCR (Convert endpoint)
DATALAB_BASE_URL = "https://www.datalab.to/api/v1"
DATALAB_CONVERT_URL = f"{DATALAB_BASE_URL}/convert"
VALID_OCR_MODES = ("lite", "fast", "balanced", "accurate")
MODE_FALLBACK_COST_PER_PAGE = {
    "lite": 0.0005,
    "fast": 0.00133,
    "balanced": 0.003,
    "accurate": 0.0075,
}

# Polling config — Datalab API bersifat async (submit → poll)
POLL_INTERVAL_SECONDS = 3
POLL_MAX_ATTEMPTS = 20  # 20 × 3s = 60 detik max


async def extract_text_from_pdf(
    file_content: bytes,
    mode: Optional[str] = None,
) -> dict:
    """
    Mengirim file PDF ke Datalab Convert API dan menunggu hasil OCR.

    Datalab bekerja secara async:
    1. POST file → dapatkan request_check_url
    2. GET request_check_url secara polling hingga status = 'complete'
    3. Parse dan return hasil

    Args:
        file_content: Konten file PDF dalam bytes
        mode: Override mode OCR ('lite' | 'fast' | 'balanced' | 'accurate').
              Jika None, menggunakan settings.datalab_ocr_mode.

    Returns:
        dict berisi:
        - text: str — teks hasil ekstraksi lengkap
        - confidence: float — skor keyakinan OCR (0.0–1.0)
        - pages: int — jumlah halaman yang diproses

    Raises:
        DataLabRateLimitError: HTTP 429 — terlalu banyak request
        DataLabServerError: HTTP 5xx — error server Datalab
        DataLabTimeoutError: Timeout / koneksi gagal
        DataLabParseError: Response format tidak sesuai
    """
    ocr_mode = (mode or settings.datalab_ocr_mode or "fast").strip().lower()
    if ocr_mode not in VALID_OCR_MODES:
        logger.warning(
            f"Mode OCR Datalab tidak valid: '{ocr_mode}'. Fallback ke 'fast'."
        )
        ocr_mode = "fast"

    headers = {
        "X-Api-Key": settings.datalab_api_key,
    }

    try:
        async with httpx.AsyncClient(timeout=60.0) as client:
            # ---- STEP 1: Submit PDF ke Datalab ----
            logger.info(
                f"Mengirim PDF ke Datalab API ({len(file_content)} bytes, mode={ocr_mode})..."
            )

            response = await client.post(
                DATALAB_CONVERT_URL,
                headers=headers,
                files={"file": ("document.pdf", file_content, "application/pdf")},
                data={
                    "output_format": "json",
                    "mode": ocr_mode,
                    "force_ocr": True,
                    "langs": "id,en",  # Bahasa Indonesia + English
                },
            )

            # Handle error HTTP
            if response.status_code == 402:
                raise DataLabCreditsExhaustedError(
                    f"Kredit Datalab habis atau batas pengeluaran bulanan tercapai (HTTP 402). "
                    f"Response: {response.text[:300]}"
                )
            if response.status_code == 429:
                raise DataLabRateLimitError(
                    f"Datalab API rate limit exceeded (HTTP 429). "
                    f"Retry setelah beberapa saat."
                )
            if response.status_code >= 500:
                raise DataLabServerError(
                    f"Datalab API server error: HTTP {response.status_code}. "
                    f"Response: {response.text[:200]}"
                )
            if response.status_code != 200:
                raise DataLabParseError(
                    f"Datalab API mengembalikan status tak terduga: "
                    f"HTTP {response.status_code}. Response: {response.text[:200]}"
                )

            # Parse initial response
            try:
                initial_data = response.json()
            except Exception as e:
                raise DataLabParseError(f"Response Datalab bukan JSON valid: {e}")

            # Cek apakah response langsung berisi hasil atau perlu polling
            if initial_data.get("success") is not False:
                # Periksa apakah ada konten teks (langsung return)
                has_content = (
                    initial_data.get("markdown") or
                    initial_data.get("text") or
                    initial_data.get("chunks") or
                    initial_data.get("json")
                )
                if has_content:
                    logger.info("Datalab mengembalikan hasil langsung (no polling needed)")
                    return parse_ocr_result(initial_data, mode=ocr_mode)

            # ---- STEP 2: Polling untuk hasil async ----
            request_check_url = initial_data.get("request_check_url")

            if not request_check_url:
                # Coba parse langsung jika tidak ada polling URL
                if initial_data.get("success") is False:
                    raise DataLabParseError(
                        f"Datalab API menolak request: {initial_data.get('error', 'Unknown error')}"
                    )
                # Mungkin response langsung dalam format lain
                return _parse_fallback_response(initial_data, mode=ocr_mode)

            logger.info(f"Polling hasil OCR dari: {request_check_url}")

            for attempt in range(POLL_MAX_ATTEMPTS):
                # Tunggu sebelum poll
                await _async_sleep(POLL_INTERVAL_SECONDS)

                poll_response = await client.get(
                    request_check_url,
                    headers=headers,
                )

                if poll_response.status_code != 200:
                    logger.warning(
                        f"Poll attempt {attempt + 1}: "
                        f"HTTP {poll_response.status_code}"
                    )
                    continue

                try:
                    poll_data = poll_response.json()
                except Exception:
                    continue

                status = poll_data.get("status", "")
                logger.info(f"Poll attempt {attempt + 1}/{POLL_MAX_ATTEMPTS}: status={status}")

                if status == "complete":
                    logger.info("OCR selesai — parsing hasil...")
                    return parse_ocr_result(poll_data, mode=ocr_mode)

                if status in ("error", "failed"):
                    raise DataLabServerError(
                        f"Datalab OCR gagal: {poll_data.get('error', 'Unknown error')}"
                    )

                # Status masih 'pending' atau 'processing' — lanjut polling

            raise DataLabTimeoutError(
                f"Datalab OCR timeout setelah {POLL_MAX_ATTEMPTS * POLL_INTERVAL_SECONDS} detik. "
                f"File mungkin terlalu besar atau server overloaded."
            )

    except (DataLabCreditsExhaustedError, DataLabRateLimitError,
            DataLabServerError, DataLabTimeoutError, DataLabParseError):
        raise
    except httpx.TimeoutException as e:
        raise DataLabTimeoutError(f"Koneksi ke Datalab timeout: {e}")
    except httpx.ConnectError as e:
        raise DataLabServerError(f"Tidak bisa konek ke Datalab API: {e}")
    except Exception as e:
        raise DataLabParseError(f"Error tidak terduga saat OCR: {e}")


async def _async_sleep(seconds: float) -> None:
    """Async sleep wrapper."""
    import asyncio
    await asyncio.sleep(seconds)


def _extract_cost_usd(raw_response: dict, pages: int, mode: str) -> float:
    """Ambil biaya aktual USD dari cost_breakdown Datalab, atau fallback tarif per halaman."""
    cost_breakdown = raw_response.get("cost_breakdown")
    if isinstance(cost_breakdown, dict) and cost_breakdown.get("final_cost_cents") is not None:
        try:
            return round(float(cost_breakdown["final_cost_cents"]) / 100.0, 6)
        except (ValueError, TypeError):
            pass
    return round(pages * MODE_FALLBACK_COST_PER_PAGE.get(mode, 0.00133), 6)


def parse_ocr_result(raw_response: dict, mode: str = "fast") -> dict:
    """
    Parse dan normalisasi response dari Datalab API.

    Mendukung berbagai format response Datalab:
    - Format Marker: { "markdown": "...", "pages": [...], "success": true }
    - Format polling: { "status": "complete", "output": {...} }

    Args:
        raw_response: Raw JSON response dari Datalab API

    Returns:
        dict berisi:
        - text: str — teks OCR yang diekstrak
        - confidence: float — skor kepercayaan (0.0–1.0)
        - pages: int — jumlah halaman

    Raises:
        DataLabParseError: Jika response tidak bisa diparsing
    """
    try:
        text = ""
        confidence = 0.0
        pages = 1

        # Format 1: Output dalam field 'output'
        output = raw_response.get("output", raw_response)

        # Ekstrak teks — cek berbagai field sesuai format Datalab Marker API
        if output.get("markdown"):
            text = output["markdown"]
        elif output.get("text"):
            text = output["text"]
        elif output.get("content"):
            text = output["content"]
        elif output.get("chunks"):
            # Format Datalab: list of chunks dengan field 'text'
            chunks = output["chunks"]
            if isinstance(chunks, list):
                chunk_texts = []
                for chunk in chunks:
                    if isinstance(chunk, dict):
                        chunk_texts.append(
                            chunk.get("text", chunk.get("content", ""))
                        )
                    elif isinstance(chunk, str):
                        chunk_texts.append(chunk)
                text = "\n".join(t for t in chunk_texts if t)
        elif output.get("json"):
            # Format JSON extraction — ambil semua nilai teks
            json_data = output["json"]
            if isinstance(json_data, dict):
                texts = [str(v) for v in json_data.values() if v]
                text = " ".join(texts)
            elif isinstance(json_data, str):
                text = json_data
        elif isinstance(output.get("pages"), list):
            # Gabungkan teks dari semua halaman
            page_texts = []
            for page in output["pages"]:
                if isinstance(page, dict):
                    page_texts.append(
                        page.get("markdown", page.get("text", ""))
                    )
            text = "\n\n".join(page_texts)

        # Hitung jumlah halaman dan biaya aktual
        pages = output.get("page_count", 1)
        if isinstance(output.get("pages"), list):
            pages = max(pages, len(output["pages"]))
        cost_usd = _extract_cost_usd(raw_response, pages, mode)

        # Jika tidak ada teks — log warning dan kembalikan confidence rendah
        # (bukan error fatal — mungkin PDF adalah gambar murni)
        if not text:
            logger.warning(
                f"Datalab tidak mengekstrak teks dari dokumen. "
                f"Fields tersedia: {list(output.keys())}. "
                f"Mungkin dokumen adalah gambar murni atau kualitas scan sangat rendah."
            )
            return {
                "text": "[Teks tidak dapat diekstrak oleh OCR]",
                "confidence": 0.1,
                "pages": pages,
                "cost_usd": cost_usd,
                "mode": mode,
            }

        # Ekstrak confidence score
        confidence = _extract_confidence(output, text)

        logger.info(
            f"OCR parsing selesai: "
            f"{len(text)} karakter, confidence={confidence:.2f}, pages={pages}, cost_usd=${cost_usd:.6f}"
        )

        return {
            "text": text.strip(),
            "confidence": round(confidence, 4),
            "pages": pages,
            "cost_usd": cost_usd,
            "mode": mode,
        }


    except DataLabParseError:
        raise
    except Exception as e:
        raise DataLabParseError(f"Gagal parsing response Datalab: {e}")


def _extract_confidence(output: dict, text: str) -> float:
    """
    Ekstrak atau estimasi confidence score dari response Datalab.

    Mendukung field:
    - parse_quality_score (Datalab Marker native field)
    - extraction_score_average (Datalab Extraction)
    - confidence per halaman
    - Estimasi heuristik dari kualitas teks

    Args:
        output: Data output dari Datalab
        text: Teks OCR yang sudah diekstrak

    Returns:
        Confidence score (0.0–1.0)
    """
    # Field native Datalab Marker: parse_quality_score
    for field in ["parse_quality_score", "extraction_score_average",
                  "confidence", "score", "quality_score"]:
        val = output.get(field)
        if val is not None:
            try:
                return max(0.0, min(1.0, float(val)))
            except (ValueError, TypeError):
                pass

    # Cek confidence per halaman
    if isinstance(output.get("pages"), list):
        confidences = []
        for page in output["pages"]:
            if isinstance(page, dict):
                for cf in ["confidence", "score", "quality"]:
                    c = page.get(cf)
                    if c is not None:
                        try:
                            confidences.append(float(c))
                            break
                        except (ValueError, TypeError):
                            pass
        if confidences:
            avg = sum(confidences) / len(confidences)
            return max(0.0, min(1.0, avg))

    # Cek chunks jika ada
    if isinstance(output.get("chunks"), list) and len(output["chunks"]) > 0:
        # Ada chunks — OCR berhasil, estimasi confidence tinggi
        return 0.85

    # Estimasi heuristik berdasarkan kualitas teks
    if text and len(text.strip()) > 100:
        readable = sum(1 for c in text if c.isalnum() or c in " .,!?;:()'\"\n-")
        ratio = readable / len(text) if text else 0
        return max(0.5, min(0.95, ratio * 1.2))

    return 0.5  # Default moderate confidence


def _parse_fallback_response(data: dict, mode: str = "fast") -> dict:
    """
    Coba parse response Datalab dengan format yang tidak dikenal.
    Digunakan sebagai fallback jika format utama gagal.
    """
    # Coba cari teks di root level
    for key in ["text", "content", "markdown", "result", "data"]:
        if key in data and isinstance(data[key], str) and len(data[key]) > 10:
            return {
                "text": data[key].strip(),
                "confidence": 0.6,  # Moderate confidence untuk format tidak dikenal
                "pages": 1,
                "cost_usd": round(MODE_FALLBACK_COST_PER_PAGE.get(mode, 0.00133), 6),
                "mode": mode,
            }

    raise DataLabParseError(
        f"Response Datalab dalam format yang tidak dikenal. "
        f"Fields: {list(data.keys())}"
    )


def evaluate_confidence(confidence: float) -> str:
    """
    Evaluasi confidence score OCR dan tentukan status.

    Threshold sesuai PRD:
    - ≥ 0.80 → OCR_SUCCESS
    - 0.60–0.79 → NEEDS_REVIEW
    - < 0.60 → FAILED_OCR

    Args:
        confidence: Skor OCR (0.0–1.0)

    Returns:
        String status: "OCR_SUCCESS" | "NEEDS_REVIEW" | "FAILED_OCR"
    """
    success_threshold = settings.ocr_success_threshold    # 0.80
    review_threshold = settings.ocr_review_threshold      # 0.60

    if confidence >= success_threshold:
        return "OCR_SUCCESS"
    elif confidence >= review_threshold:
        return "NEEDS_REVIEW"
    else:
        return "FAILED_OCR"
