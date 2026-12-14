"""
config.py — Konfigurasi aplikasi dari environment variables
AI Exam Assessment System

Semua konfigurasi sensitif diambil dari env vars.
TIDAK ada hardcoded credential di file ini.
"""

from pydantic_settings import BaseSettings, SettingsConfigDict
from functools import lru_cache


class Settings(BaseSettings):
    """
    Kelas konfigurasi utama menggunakan Pydantic Settings.
    Nilai diambil otomatis dari environment variables atau file .env.
    """

    # ----------------------------------------------------------
    # Database
    # ----------------------------------------------------------
    database_url: str = "postgresql://user:password@postgres:5432/aiexam"
    # Field berikut digunakan docker-compose — cukup di-ignore saja di sini
    postgres_db: str = "aiexam"
    postgres_user: str = "examuser"
    postgres_password: str = "exampassword"

    # ----------------------------------------------------------
    # Redis
    # ----------------------------------------------------------
    redis_url: str = "redis://redis:6379/0"

    # ----------------------------------------------------------
    # API Keys eksternal
    # ----------------------------------------------------------
    openai_api_key: str = ""
    datalab_api_key: str = ""
    # Mode OCR Datalab: lite | fast | balanced | accurate
    datalab_ocr_mode: str = "fast"
    datalab_monthly_limit_usd: float = 10.0
    datalab_initial_credits_usd: float = 20.0
    resend_api_key: str = ""
    turnstile_secret_key: str = ""

    # ----------------------------------------------------------
    # Email Sender Identity (Resend)
    # ----------------------------------------------------------
    email_from_address: str = "onboarding@resend.dev"
    email_from_name: str = "AI Exam Assessment System"
    institution_name: str = "Universitas Kuningan"

    # ----------------------------------------------------------
    # Google Drive (opsional — aktifkan jika pakai Shared Drive / OAuth2)
    # ----------------------------------------------------------
    enable_google_drive: bool = False
    google_service_account_json: str = ""
    google_drive_folder_id: str = ""
    # Untuk OAuth2 mode (akun personal) — jalankan setup_oauth.py sekali
    google_oauth_token_file: str = ""

    # ----------------------------------------------------------
    # JWT Authentication
    # ----------------------------------------------------------
    jwt_secret_key: str = "changeme-generate-with-openssl-rand-hex-32"
    jwt_algorithm: str = "HS256"
    jwt_access_token_expire_hours: int = 8

    # ----------------------------------------------------------
    # Konfigurasi Aplikasi
    # ----------------------------------------------------------
    email_domain: str = "@uniku.ac.id"
    environment: str = "production"
    api_url: str = "http://localhost:8000"

    # ----------------------------------------------------------
    # Konfigurasi Upload File
    # ----------------------------------------------------------
    max_file_size_mb: int = 2
    allowed_mime_types: list[str] = ["application/pdf"]
    upload_dir: str = "/app/uploads"

    # ----------------------------------------------------------
    # Konfigurasi OCR Confidence Score
    # ----------------------------------------------------------
    ocr_success_threshold: float = 0.80
    ocr_review_threshold: float = 0.60

    # ----------------------------------------------------------
    # Konfigurasi Celery
    # ----------------------------------------------------------
    celery_task_soft_time_limit: int = 60
    celery_task_time_limit: int = 90
    celery_max_retries: int = 3

    model_config = SettingsConfigDict(
        # Cari .env di backend dir dulu, lalu satu level ke atas (ai-exam-system/)
        env_file=("../.env", ".env"),
        env_file_encoding="utf-8",
        case_sensitive=False,
        # Izinkan env var tambahan (untuk docker-compose vars)
        extra="ignore",
    )


@lru_cache()
def get_settings() -> Settings:
    """
    Mengembalikan instance Settings yang di-cache.
    Gunakan sebagai dependency di FastAPI: Depends(get_settings)
    """
    return Settings()
