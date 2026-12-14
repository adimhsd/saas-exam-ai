"""
models/__init__.py — Export semua model SQLAlchemy
AI Exam Assessment System

Import semua model di sini agar Alembic dapat mendeteksi
seluruh tabel saat generate migrasi.
PENTING: Urutan import memperhatikan foreign key dependencies.
"""

# Model tanpa foreign key dependency — harus diimport lebih dulu
from models.admin import Admin
from models.mahasiswa import Mahasiswa
from models.mata_kuliah import MataKuliah

# Model dengan dependency ke mata_kuliah
from models.ujian import Ujian

# Model dengan dependency ke ujian
from models.soal import Soal

# Model dengan dependency ke ujian dan mahasiswa
from models.submission import Submission

# Model dengan dependency ke submission dan ujian
from models.hasil_penilaian import HasilPenilaian
from models.job_log import JobLog
from models.email_log import EmailLog
from models.token_usage_log import TokenUsageLog
from models.ocr_usage_log import OcrUsageLog

__all__ = [
    "Admin",
    "Mahasiswa",
    "MataKuliah",
    "Ujian",
    "Soal",
    "Submission",
    "HasilPenilaian",
    "JobLog",
    "EmailLog",
    "TokenUsageLog",
    "OcrUsageLog",
]
