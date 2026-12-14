"""
workers/tasks.py — Celery Background Tasks
AI Exam Assessment System

Pipeline otomatis pemrosesan lembar jawaban:
  TASK 1: process_ocr_task     — Download PDF → OCR via Datalab
  TASK 2: process_scoring_task — Scoring via GPT-4.1 mini
  TASK 3: process_email_task   — Kirim email via Resend

Setiap task dieksekusi secara berurutan, status submission
diupdate di database pada setiap tahap.

Error handling:
- Network errors (Connection, Timeout): retry dengan backoff
- Rate limit (429): retry dengan countdown lebih lama
- Parse errors: catat di job_log, tidak retry
"""

import logging
from datetime import datetime, timezone

from workers.celery_app import celery_app

logger = logging.getLogger(__name__)


# ============================================================
# HELPER: Database session untuk Celery task
# ============================================================

def _get_db():
    """Buat database session baru untuk digunakan dalam Celery task."""
    from database import SessionLocal
    return SessionLocal()


def _log_job(db, submission_id: int, task_name: str, status: str,
             duration_ms: int = 0, error_message: str = None,
             metadata: dict = None) -> None:
    """
    Catat entry ke tabel job_log.

    Args:
        db: SQLAlchemy session
        submission_id: ID submission
        task_name: Nama task (e.g., "OCR", "SCORING", "EMAIL")
        status: "SUCCESS" | "FAILED" | "RETRYING"
        duration_ms: Durasi eksekusi dalam milidetik
        error_message: Pesan error jika gagal
        metadata: Data tambahan (token usage, confidence, dsb)
    """
    from models.job_log import JobLog

    try:
        job_log = JobLog(
            submission_id=submission_id,
            stage=task_name,
            status=status,
            duration_ms=duration_ms,
            message=str(error_message)[:500] if error_message else None,
        )
        db.add(job_log)
        db.commit()
    except Exception as e:
        logger.error(f"Gagal mencatat job_log: {e}")
        try:
            db.rollback()
        except Exception:
            pass


def _log_token_usage(db, submission_id: int, token_data: dict) -> None:
    """
    Catat penggunaan token OpenAI ke tabel token_usage_log.

    Args:
        db: SQLAlchemy session
        submission_id: ID submission
        token_data: dict dari openai_service (stage, model, prompt_tokens, dll)
    """
    from models.submission import Submission
    from models.token_usage_log import TokenUsageLog

    try:
        submission = db.query(Submission).filter(Submission.id == submission_id).first()
        if not submission:
            logger.error(f"Submission ID {submission_id} tidak ditemukan untuk logging token usage")
            return

        ujian_id = submission.ujian_id
        input_tokens = token_data.get("prompt_tokens", 0)
        output_tokens = token_data.get("completion_tokens", 0)

        # GPT-4o mini pricing: $0.15 / 1M input, $0.60 / 1M output
        cost_usd = (input_tokens * 0.00000015) + (output_tokens * 0.00000060)

        log = TokenUsageLog(
            submission_id=submission_id,
            ujian_id=ujian_id,
            stage=token_data.get("stage", "UNKNOWN"),
            input_tokens=input_tokens,
            output_tokens=output_tokens,
            cost_usd=cost_usd,
        )
        db.add(log)
        db.commit()
    except Exception as e:
        logger.error(f"Gagal mencatat token_usage_log: {e}")
        try:
            db.rollback()
        except Exception:
            pass


def _log_ocr_usage(
    db,
    submission_id: int | None,
    ujian_id: int | None,
    mode: str,
    pages: int,
    cost_usd: float,
    status: str = "SUCCESS",
    duration_ms: int = 0,
    error_message: str | None = None,
) -> None:
    """Catat penggunaan dan biaya OCR Datalab ke tabel ocr_usage_log."""
    from models.ocr_usage_log import OcrUsageLog

    try:
        log = OcrUsageLog(
            submission_id=submission_id,
            ujian_id=ujian_id,
            mode=mode or "fast",
            pages=pages or 0,
            cost_usd=cost_usd or 0.0,
            status=status,
            duration_ms=duration_ms,
            error_message=str(error_message)[:500] if error_message else None,
        )
        db.add(log)
        db.commit()
    except Exception as e:
        logger.error(f"Gagal mencatat ocr_usage_log: {e}")
        try:
            db.rollback()
        except Exception:
            pass


# ============================================================
# TASK 1: OCR Processing
# ============================================================

@celery_app.task(
    bind=True,
    name="workers.tasks.process_ocr_task",
    max_retries=3,
    queue="default",
)
def process_ocr_task(self, submission_id: int):
    """
    Task 1: OCR lembar jawaban via Datalab API.

    Alur:
    1. Ambil submission dari database
    2. Update status → PROCESSING
    3. Download file PDF dari Google Drive URL
    4. Kirim ke Datalab API untuk OCR
    5. Evaluasi confidence score
    6. Update submission dengan hasil OCR
    7. Catat di job_log
    8. Trigger process_scoring_task jika OCR berhasil/review

    Args:
        submission_id: ID submission yang akan diproses
    """
    import asyncio
    import os
    import time
    import httpx

    from config import get_settings
    from models.submission import Submission
    from services.datalab_service import (
        extract_text_from_pdf,
        evaluate_confidence,
    )
    from utils.exceptions import (
        DataLabCreditsExhaustedError,
        DataLabRateLimitError,
        DataLabServerError,
        DataLabTimeoutError,
        DataLabParseError,
    )

    start_time = time.time()
    db = _get_db()
    submission_ujian_id = None
    active_ocr_mode = get_settings().datalab_ocr_mode

    logger.info(f"[OCR Task] Memulai OCR untuk submission_id={submission_id}")

    try:
        # ---- 1. Ambil submission ----
        submission = db.query(Submission).filter(
            Submission.id == submission_id
        ).first()

        if not submission:
            raise ValueError(f"Submission {submission_id} tidak ditemukan di database")

        submission_ujian_id = submission.ujian_id

        # ---- 2. Update status → PROCESSING ----
        submission.status = "PROCESSING"
        submission.updated_at = datetime.now(timezone.utc)
        db.commit()

        logger.info(
            f"[OCR Task] Submission {submission_id}: "
            f"mahasiswa={submission.mahasiswa.nim}, "
            f"ujian={submission.ujian.nama}"
        )

        # ---- 3. Ambil file PDF (Storage Lokal Server atau Google Drive) ----
        file_url = submission.file_url
        if not file_url or file_url.startswith("placeholder"):
            raise DataLabParseError(
                f"File URL tidak valid untuk submission {submission_id}: {file_url}"
            )

        _settings = get_settings()
        upload_dir = getattr(_settings, "upload_dir", "/app/uploads")

        # Prioritas 1: Baca langsung dari disk server lokal jika tersedia
        nim = submission.mahasiswa.nim if submission.mahasiswa else None
        ujian_id = submission.ujian_id
        candidates = []
        if file_url.startswith("/api/submissions/files/"):
            candidates.append(os.path.join(upload_dir, os.path.basename(file_url)))
        if submission.file_id and submission.file_id.startswith("local_"):
            candidates.append(os.path.join(upload_dir, submission.file_id.replace("local_", "")))
        if nim and ujian_id:
            candidates.append(os.path.join(upload_dir, f"{ujian_id}_{nim}.pdf"))

        file_content = None
        for cand_path in candidates:
            if os.path.isfile(cand_path):
                try:
                    with open(cand_path, "rb") as f:
                        file_content = f.read()
                    logger.info(
                        f"[OCR Task] File dibaca langsung dari storage lokal: {cand_path} ({len(file_content)} bytes)"
                    )
                    break
                except Exception as read_err:
                    logger.warning(f"[OCR Task] Gagal membaca berkas lokal {cand_path}: {read_err}")

        # Prioritas 2: Unduh dari Google Drive jika tidak ditemukan di disk lokal
        if not file_content:
            logger.info(f"[OCR Task] Mengunduh berkas dari Google Drive: {file_url}")
            try:
                file_id = _extract_drive_file_id(file_url)
                download_url = f"https://drive.google.com/uc?export=download&id={file_id}"

                with httpx.Client(timeout=30.0, follow_redirects=True) as client:
                    response = client.get(download_url)
                    if response.status_code != 200:
                        raise DataLabParseError(
                            f"Gagal download file dari Google Drive: HTTP {response.status_code}"
                        )
                    file_content = response.content
                logger.info(f"[OCR Task] File downloaded dari Google Drive: {len(file_content)} bytes")
            except Exception as dl_err:
                raise DataLabParseError(f"Tidak dapat memuat berkas PDF: {dl_err}")

        # ---- 4. Kirim ke Datalab OCR ----
        ocr_result = asyncio.run(extract_text_from_pdf(file_content))

        ocr_text = ocr_result["text"]
        confidence = ocr_result["confidence"]
        pages = ocr_result["pages"]

        # ---- 5. Evaluasi confidence ----
        ocr_status = evaluate_confidence(confidence)

        logger.info(
            f"[OCR Task] Hasil OCR: "
            f"confidence={confidence:.2f}, status={ocr_status}, "
            f"pages={pages}, chars={len(ocr_text)}"
        )

        # ---- 6. Update submission dengan hasil OCR ----
        submission.ocr_text = ocr_text
        submission.ocr_confidence = confidence
        submission.status = ocr_status
        submission.updated_at = datetime.now(timezone.utc)
        db.commit()

        # ---- 7. Catat di job_log & ocr_usage_log ----
        duration_ms = int((time.time() - start_time) * 1000)
        _log_job(
            db, submission_id, "OCR", "SUCCESS",
            duration_ms=duration_ms,
            metadata={
                "confidence": confidence,
                "ocr_status": ocr_status,
                "pages": pages,
                "text_length": len(ocr_text),
            }
        )
        _log_ocr_usage(
            db,
            submission_id=submission_id,
            ujian_id=submission_ujian_id,
            mode=ocr_result.get("mode", active_ocr_mode),
            pages=pages,
            cost_usd=ocr_result.get("cost_usd", 0.0),
            status="SUCCESS",
            duration_ms=duration_ms,
        )

        # ---- 8. Pipeline logic ----
        if ocr_status == "FAILED_OCR":
            logger.warning(
                f"[OCR Task] Submission {submission_id} FAILED_OCR "
                f"(confidence={confidence:.2f} < 0.60). Pipeline dihentikan."
            )
            return {
                "status": "FAILED_OCR",
                "submission_id": submission_id,
                "confidence": confidence,
            }

        # OCR_SUCCESS atau NEEDS_REVIEW → lanjut ke scoring
        logger.info(
            f"[OCR Task] OCR berhasil ({ocr_status}). "
            f"Memulai process_scoring_task..."
        )
        process_scoring_task.delay(submission_id)

        return {
            "status": ocr_status,
            "submission_id": submission_id,
            "confidence": confidence,
        }

    except DataLabRateLimitError as e:
        logger.warning(
            f"[OCR Task] Rate limit Datalab (attempt {self.request.retries + 1}/3). "
            f"Retry dalam 30 detik... Error: {e}"
        )
        _log_job(db, submission_id, "OCR", "RETRYING", error_message=str(e))
        raise self.retry(exc=e, countdown=30 * (self.request.retries + 1))

    except (DataLabServerError, DataLabTimeoutError) as e:
        logger.warning(
            f"[OCR Task] Network error Datalab (attempt {self.request.retries + 1}/3). "
            f"Retry dalam {10 * (self.request.retries + 1)} detik... Error: {e}"
        )
        _log_job(db, submission_id, "OCR", "RETRYING", error_message=str(e))
        raise self.retry(
            exc=e,
            countdown=10 * (self.request.retries + 1),
        )

    except DataLabCreditsExhaustedError as e:
        # Kredit habis / spend limit tercapai (HTTP 402) — tidak retry
        logger.error(f"[OCR Task] Kredit Datalab habis / limit tercapai: {e}")
        duration_ms = int((time.time() - start_time) * 1000)
        _log_job(db, submission_id, "OCR", "FAILED",
                 duration_ms=duration_ms, error_message=str(e))
        _log_ocr_usage(
            db,
            submission_id=submission_id,
            ujian_id=submission_ujian_id,
            mode=active_ocr_mode,
            pages=0,
            cost_usd=0.0,
            status="CREDITS_EXHAUSTED",
            duration_ms=duration_ms,
            error_message=str(e),
        )

        try:
            submission = db.query(Submission).filter(
                Submission.id == submission_id
            ).first()
            if submission:
                submission.status = "FAILED_OCR"
                db.commit()
        except Exception:
            pass

        return {"status": "FAILED_OCR", "error": str(e)}

    except DataLabParseError as e:
        # Parse error — tidak retry
        logger.error(f"[OCR Task] Parse error Datalab: {e}")
        duration_ms = int((time.time() - start_time) * 1000)
        _log_job(db, submission_id, "OCR", "FAILED",
                 duration_ms=duration_ms, error_message=str(e))
        _log_ocr_usage(
            db,
            submission_id=submission_id,
            ujian_id=submission_ujian_id,
            mode=active_ocr_mode,
            pages=0,
            cost_usd=0.0,
            status="FAILED",
            duration_ms=duration_ms,
            error_message=str(e),
        )

        # Update submission status
        try:
            submission = db.query(Submission).filter(
                Submission.id == submission_id
            ).first()
            if submission:
                submission.status = "FAILED_OCR"
                db.commit()
        except Exception:
            pass

        return {"status": "FAILED_OCR", "error": str(e)}

    except Exception as e:
        logger.error(f"[OCR Task] Error tidak terduga: {e}", exc_info=True)
        duration_ms = int((time.time() - start_time) * 1000)
        _log_job(db, submission_id, "OCR", "FAILED",
                 duration_ms=duration_ms, error_message=str(e))

        try:
            submission = db.query(Submission).filter(
                Submission.id == submission_id
            ).first()
            if submission:
                submission.status = "FAILED_OCR"
                db.commit()
        except Exception:
            pass

        raise self.retry(
            exc=e,
            countdown=10 * (self.request.retries + 1),
        )

    finally:
        db.close()


# ============================================================
# TASK 2: AI Scoring
# ============================================================

@celery_app.task(
    bind=True,
    name="workers.tasks.process_scoring_task",
    max_retries=3,
    queue="default",
)
def process_scoring_task(self, submission_id: int):
    """
    Task 2: Penilaian jawaban menggunakan GPT-4.1 mini.

    Alur:
    1. Ambil submission + soal + rubrik dari database
    2. Cleanup dan struktur teks OCR
    3. Nilai setiap jawaban per soal
    4. Validasi output
    5. Simpan ke tabel hasil_penilaian
    6. Update status → SCORED
    7. Trigger process_email_task

    Args:
        submission_id: ID submission yang akan dinilai
    """
    import time

    from models.submission import Submission
    from models.soal import Soal
    from models.hasil_penilaian import HasilPenilaian
    from services.openai_service import (
        cleanup_and_structure_ocr,
        score_answers,
        validate_scoring_output,
        build_final_result,
    )
    from utils.exceptions import OpenAIParseError

    start_time = time.time()
    db = _get_db()

    logger.info(f"[Scoring Task] Memulai scoring untuk submission_id={submission_id}")

    try:
        # ---- 1. Ambil data submission ----
        submission = db.query(Submission).filter(
            Submission.id == submission_id
        ).first()

        if not submission:
            raise ValueError(f"Submission {submission_id} tidak ditemukan")

        if not submission.ocr_text:
            raise ValueError(
                f"Submission {submission_id} belum memiliki teks OCR. "
                f"Jalankan OCR task terlebih dahulu."
            )

        # Ambil daftar soal ujian (diurutkan berdasarkan nomor)
        soal_list = (
            db.query(Soal)
            .filter(Soal.ujian_id == submission.ujian_id)
            .order_by(Soal.nomor)
            .all()
        )

        if not soal_list:
            raise ValueError(
                f"Tidak ada soal untuk ujian_id={submission.ujian_id}. "
                f"Dosen belum menginput soal."
            )

        logger.info(
            f"[Scoring Task] Submission {submission_id}: "
            f"{len(soal_list)} soal, "
            f"OCR confidence={submission.ocr_confidence:.2f}"
        )

        # ---- 2. Cleanup dan struktur OCR ----
        cleanup_result = cleanup_and_structure_ocr(
            ocr_text=submission.ocr_text,
            jumlah_soal=len(soal_list),
        )
        structured_answers = cleanup_result["result"]

        # Catat token usage cleanup
        _log_token_usage(db, submission_id, cleanup_result["token_usage"])

        logger.info(
            f"[Scoring Task] OCR cleanup selesai: "
            f"nama='{structured_answers.get('nama')}', "
            f"nim='{structured_answers.get('nim')}'"
        )

        # ---- 3. Nilai setiap jawaban ----
        scoring_output = score_answers(structured_answers, soal_list)

        # Catat token usage scoring
        _log_token_usage(db, submission_id, scoring_output["token_usage"])

        # ---- 4. Validasi output ----
        validate_scoring_output(scoring_output, soal_list)

        # ---- 5. Bangun hasil final ----
        ocr_status = submission.status  # OCR_SUCCESS atau NEEDS_REVIEW
        final_result = build_final_result(
            submission=submission,
            structured_answers=structured_answers,
            scoring_output=scoring_output,
            ocr_status=ocr_status,
        )

        # ---- 6. Simpan ke tabel hasil_penilaian ----
        # Hapus hasil lama jika ada (re-scoring)
        existing = db.query(HasilPenilaian).filter(
            HasilPenilaian.submission_id == submission_id
        ).first()

        if existing:
            existing.hasil_json = final_result
            existing.total_skor = final_result["total_skor"]
            existing.is_sementara = final_result["is_sementara"]
            existing.updated_at = datetime.now(timezone.utc)
        else:
            hasil = HasilPenilaian(
                submission_id=submission_id,
                hasil_json=final_result,
                total_skor=final_result["total_skor"],
                is_sementara=final_result["is_sementara"],
            )
            db.add(hasil)

        # Update status submission → SCORED
        submission.status = "SCORED"
        submission.updated_at = datetime.now(timezone.utc)
        db.commit()

        # ---- 7. Catat job_log ----
        duration_ms = int((time.time() - start_time) * 1000)
        _log_job(
            db, submission_id, "SCORING", "SUCCESS",
            duration_ms=duration_ms,
            metadata={
                "total_skor": final_result["total_skor"],
                "is_sementara": final_result["is_sementara"],
                "jumlah_soal": len(soal_list),
                "total_tokens": (
                    cleanup_result["token_usage"]["total_tokens"]
                    + scoring_output["token_usage"]["total_tokens"]
                ),
            }
        )

        # ---- 8. Trigger email task ----
        logger.info(
            f"[Scoring Task] Scoring berhasil (total={final_result['total_skor']}). "
            f"Memulai process_email_task..."
        )
        process_email_task.delay(submission_id)

        return {
            "status": "SCORED",
            "submission_id": submission_id,
            "total_skor": final_result["total_skor"],
            "is_sementara": final_result["is_sementara"],
        }

    except OpenAIParseError as e:
        logger.error(f"[Scoring Task] Parse error GPT: {e}")
        _log_job(db, submission_id, "SCORING", "RETRYING", error_message=str(e))

        # Retry 1x untuk parse error
        if self.request.retries < 1:
            raise self.retry(exc=e, countdown=15)

        # Setelah retry habis — mark sebagai FAILED
        _log_job(db, submission_id, "SCORING", "FAILED", error_message=str(e))
        try:
            s = db.query(Submission).filter(Submission.id == submission_id).first()
            if s:
                s.status = "FAILED_SCORING"
                db.commit()
        except Exception:
            pass
        return {"status": "FAILED_SCORING", "error": str(e)}

    except (ConnectionError, TimeoutError) as e:
        logger.warning(f"[Scoring Task] Network error (attempt {self.request.retries + 1}/3): {e}")
        _log_job(db, submission_id, "SCORING", "RETRYING", error_message=str(e))
        raise self.retry(exc=e, countdown=10 * (self.request.retries + 1))

    except Exception as e:
        logger.error(f"[Scoring Task] Error tidak terduga: {e}", exc_info=True)
        _log_job(db, submission_id, "SCORING", "FAILED", error_message=str(e))
        try:
            s = db.query(Submission).filter(Submission.id == submission_id).first()
            if s:
                s.status = "FAILED_SCORING"
                db.commit()
        except Exception:
            pass
        raise self.retry(exc=e, countdown=10 * (self.request.retries + 1))

    finally:
        db.close()


# ============================================================
# TASK 3: Email
# ============================================================

@celery_app.task(
    bind=True,
    name="workers.tasks.process_email_task",
    max_retries=3,
    queue="default",
)
def process_email_task(self, submission_id: int):
    """
    Task 3: Kirim email hasil penilaian via Resend.

    Alur:
    1. Ambil hasil penilaian dari database
    2. Generate konten email (template FINAL atau SEMENTARA)
    3. Kirim via Resend
    4. Catat ke email_log
    5. Update status → DONE

    Args:
        submission_id: ID submission
    """
    import time
    from services.email_service import send_result_email

    start_time = time.time()
    db = _get_db()

    logger.info(f"[Email Task] Memulai pengiriman email untuk submission_id={submission_id}")

    try:
        result = send_result_email(submission_id=submission_id, db=db)

        duration_ms = int((time.time() - start_time) * 1000)
        _log_job(
            db, submission_id, "EMAIL", "SUCCESS",
            duration_ms=duration_ms,
            metadata={
                "email_tujuan": result.get("email_tujuan"),
                "email_log_id": result.get("email_log_id"),
            }
        )

        logger.info(
            f"[Email Task] Email berhasil dikirim ke {result.get('email_tujuan')} "
            f"untuk submission {submission_id}"
        )

        return {
            "status": "DONE",
            "submission_id": submission_id,
            "email_tujuan": result.get("email_tujuan"),
        }

    except (ConnectionError, TimeoutError) as e:
        logger.warning(
            f"[Email Task] Network error (attempt {self.request.retries + 1}/3). "
            f"Retry dalam 15 detik... Error: {e}"
        )
        raise self.retry(exc=e, countdown=15)

    except Exception as e:
        logger.error(f"[Email Task] Error tidak terduga: {e}", exc_info=True)
        _log_job(db, submission_id, "EMAIL", "FAILED", error_message=str(e))

        err_str = str(e).lower()
        is_permanent = "testing emails" in err_str or "verify a domain" in err_str or "validation" in err_str or "unauthorized" in err_str

        if self.request.retries < 2 and not is_permanent:
            raise self.retry(exc=e, countdown=15)

        logger.error(
            f"[Email Task] Email gagal dikirim setelah 3 percobaan atau error permanen "
            f"untuk submission {submission_id}"
        )
        try:
            from models.submission import Submission
            s = db.query(Submission).filter(Submission.id == submission_id).first()
            if s:
                s.status = "FAILED_EMAIL"
                s.updated_at = datetime.now(timezone.utc)
                db.commit()
        except Exception as db_err:
            logger.error(f"[Email Task] Gagal mengupdate status submission ke FAILED_EMAIL: {db_err}")

        return {"status": "FAILED_EMAIL", "error": str(e)}

    finally:
        db.close()


# ============================================================
# HELPER FUNCTIONS
# ============================================================

def _extract_drive_file_id(url: str) -> str:
    """
    Ekstrak Google Drive File ID dari berbagai format URL.

    Format yang didukung:
    - https://drive.google.com/file/d/{ID}/view
    - https://drive.google.com/open?id={ID}
    - https://drive.google.com/uc?id={ID}

    Args:
        url: Google Drive URL

    Returns:
        File ID string

    Raises:
        ValueError: Jika URL tidak valid
    """
    import re

    # Format /file/d/{ID}/
    match = re.search(r"/file/d/([a-zA-Z0-9_-]+)", url)
    if match:
        return match.group(1)

    # Format ?id={ID}
    match = re.search(r"[?&]id=([a-zA-Z0-9_-]+)", url)
    if match:
        return match.group(1)

    raise ValueError(f"Tidak dapat mengekstrak File ID dari URL: {url}")
