"""
utils/exceptions.py — Custom exception classes
AI Exam Assessment System

Exception khusus untuk setiap jenis error pada API eksternal.
Digunakan di Celery tasks untuk menentukan strategi retry.
"""


class DataLabRateLimitError(Exception):
    """
    Datalab API mengembalikan HTTP 429 (Too Many Requests).
    Celery akan retry dengan countdown=30 detik.
    """
    pass


class DataLabServerError(Exception):
    """
    Datalab API mengembalikan HTTP 5xx.
    Celery akan retry dengan countdown=10 detik.
    """
    pass


class DataLabTimeoutError(Exception):
    """
    Koneksi ke Datalab API timeout.
    Celery akan retry dengan countdown=15 detik.
    """
    pass


class DataLabParseError(Exception):
    """
    Response Datalab tidak dapat diparsing / format tidak valid.
    Tidak akan di-retry — catat ke job_log.
    """
    pass


class DataLabCreditsExhaustedError(Exception):
    """
    Datalab API mengembalikan HTTP 402 (kredit habis atau batas pengeluaran tercapai).
    Tidak akan di-retry — catat ke job_log dan ocr_usage_log.
    """
    pass


class OpenAIParseError(Exception):
    """
    Output JSON dari OpenAI tidak sesuai struktur yang diharapkan.
    Celery akan retry 1x dengan prompt yang sama.
    """
    pass


class GoogleDriveError(Exception):
    """
    Error saat upload atau download file dari Google Drive.
    Celery akan retry dengan countdown=3 detik (2x).
    """
    pass


class SubmissionDuplicateError(Exception):
    """
    Mahasiswa mencoba submit dua kali untuk ujian yang sama.
    Tidak di-retry — kembalikan error 400 ke client.
    """
    pass


class UjianNotActiveError(Exception):
    """
    Ujian tidak aktif atau batas waktu upload sudah terlewat.
    Tidak di-retry — kembalikan error 403 ke client.
    """
    pass
