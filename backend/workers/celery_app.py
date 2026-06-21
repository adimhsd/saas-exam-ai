"""
workers/celery_app.py — Konfigurasi Celery Application
AI Exam Assessment System

Inisialisasi Celery dengan Redis sebagai broker.
Implementasi task lengkap dilakukan di TAHAP 5.
"""

from celery import Celery
from config import get_settings

settings = get_settings()

# Inisialisasi Celery app
celery_app = Celery(
    "ai_exam",
    broker=settings.redis_url,
    backend=settings.redis_url,
    include=["workers.tasks"],
)

# Konfigurasi Celery sesuai PRD Section 6.3
celery_app.conf.update(
    # Serialisasi menggunakan JSON
    task_serializer="json",
    accept_content=["json"],
    result_serializer="json",
    timezone="Asia/Jakarta",
    enable_utc=True,
    # Time limit per task (sesuai PRD)
    task_soft_time_limit=settings.celery_task_soft_time_limit,  # 60 detik
    task_time_limit=settings.celery_task_time_limit,  # 90 detik
    # Jangan hapus task dari queue sebelum selesai dieksekusi
    # (task tidak hilang jika worker crash di tengah jalan)
    task_acks_late=True,
    # Setiap worker ambil 1 task sekaligus (lebih fair, cegah starvation)
    worker_prefetch_multiplier=1,
    # Routing default
    task_default_queue="default",
    task_routes={
        "workers.tasks.process_ocr_task": {"queue": "default"},
        "workers.tasks.process_scoring_task": {"queue": "default"},
        "workers.tasks.process_email_task": {"queue": "default"},
    },
)
