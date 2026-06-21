"""
workers/queue_service.py — Queue Service
AI Exam Assessment System

Antarmuka antara FastAPI (upload router) dan Celery worker.
Fungsi utama:
- push_to_queue(submission_id): Kirim job ke Redis queue setelah upload
- get_queue_status(): Monitoring queue untuk dashboard
"""

import logging
from typing import Optional

logger = logging.getLogger(__name__)


def push_to_queue(submission_id: int) -> dict:
    """
    Kirim submission ke Celery queue untuk diproses pipeline OCR.

    Dipanggil oleh FastAPI upload router setelah:
    1. File PDF berhasil diupload ke Google Drive
    2. Submission berhasil disimpan ke database

    Args:
        submission_id: ID submission yang siap diproses

    Returns:
        dict berisi task_id dan status

    Raises:
        Exception: Jika koneksi ke Redis/Celery gagal
    """
    from workers.tasks import process_ocr_task

    try:
        # Kirim task ke Celery queue
        result = process_ocr_task.delay(submission_id)

        task_id = result.id
        logger.info(
            f"Submission {submission_id} berhasil dipush ke queue. "
            f"Task ID: {task_id}"
        )

        return {
            "success": True,
            "submission_id": submission_id,
            "task_id": task_id,
            "message": "Submission berhasil antri untuk diproses",
        }

    except Exception as e:
        logger.error(
            f"Gagal push submission {submission_id} ke queue: {e}"
        )
        raise Exception(
            f"Gagal mengirim ke antrian pemrosesan: {e}. "
            f"Pastikan Redis dan Celery worker berjalan."
        )


def push_to_queue_safe(submission_id: int) -> Optional[str]:
    """
    Versi aman dari push_to_queue — tidak raise exception.
    Digunakan di router jika ingin degradasi graceful
    (submission tetap tersimpan meskipun queue gagal).

    Returns:
        task_id jika berhasil, None jika gagal
    """
    try:
        result = push_to_queue(submission_id)
        return result.get("task_id")
    except Exception as e:
        logger.error(
            f"push_to_queue_safe: Gagal push submission {submission_id}: {e}. "
            f"Submission tersimpan di DB tapi belum diproses."
        )
        return None


def get_queue_status() -> dict:
    """
    Ambil status Celery queue untuk monitoring di dashboard.

    Returns:
        dict berisi informasi queue:
        - broker_connected: bool
        - workers_active: int
        - queue_length: int (jumlah task pending di 'default' queue)
        - workers_info: list info worker aktif
    """
    from workers.celery_app import celery_app

    result = {
        "broker_connected": False,
        "workers_active": 0,
        "queue_length": 0,
        "workers_info": [],
        "error": None,
    }

    try:
        # Cek koneksi broker
        inspect = celery_app.control.inspect(timeout=2.0)

        # Ambil statistik worker aktif
        stats = inspect.stats()
        if stats:
            result["broker_connected"] = True
            result["workers_active"] = len(stats)
            result["workers_info"] = [
                {
                    "worker": name,
                    "total_tasks": info.get("total", {}).get("workers.tasks.process_ocr_task", 0),
                }
                for name, info in stats.items()
            ]
        else:
            result["broker_connected"] = True
            result["workers_active"] = 0

        # Ambil jumlah task yang sedang aktif/reserved
        active = inspect.active()
        reserved = inspect.reserved()

        active_count = sum(len(v) for v in (active or {}).values())
        reserved_count = sum(len(v) for v in (reserved or {}).values())
        result["queue_length"] = active_count + reserved_count

    except Exception as e:
        result["error"] = f"Tidak bisa terhubung ke Celery broker: {e}"
        logger.warning(f"get_queue_status error: {e}")

    return result


def get_task_status(task_id: str) -> dict:
    """
    Ambil status satu task berdasarkan task_id.

    Args:
        task_id: Celery task ID

    Returns:
        dict berisi status task
    """
    from celery.result import AsyncResult
    from workers.celery_app import celery_app

    try:
        result = AsyncResult(task_id, app=celery_app)
        return {
            "task_id": task_id,
            "status": result.status,
            "result": result.result if result.ready() else None,
            "traceback": result.traceback if result.failed() else None,
        }
    except Exception as e:
        return {
            "task_id": task_id,
            "status": "UNKNOWN",
            "error": str(e),
        }
