"""
alembic/env.py — Konfigurasi Alembic untuk migrasi database
AI Exam Assessment System

File ini dikonfigurasi untuk:
1. Membaca DATABASE_URL dari environment variable
2. Mengimport semua model SQLAlchemy agar Alembic dapat
   mendeteksi perubahan schema secara otomatis (autogenerate)
3. Mendukung mode online (dengan koneksi database langsung)
"""

import os
import sys
from logging.config import fileConfig

from sqlalchemy import engine_from_config
from sqlalchemy import pool

from alembic import context

# ----------------------------------------------------------
# Tambahkan direktori backend ke sys.path agar import model
# bisa dilakukan dari folder alembic/
# ----------------------------------------------------------
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

# Import Base dan semua model agar Alembic mendeteksi schema
from database import Base
import models  # noqa: F401 — trigger semua model di models/__init__.py

# Konfigurasi dari file alembic.ini
config = context.config

# Konfigurasi logging dari alembic.ini
if config.config_file_name is not None:
    fileConfig(config.config_file_name)

# Target metadata untuk autogenerate
target_metadata = Base.metadata


def get_url() -> str:
    """
    Ambil DATABASE_URL dari environment variable.
    Prioritas: env var > nilai di alembic.ini
    """
    url = os.environ.get("DATABASE_URL")
    if url:
        return url
    # Fallback ke nilai di alembic.ini
    return config.get_main_option("sqlalchemy.url")


def run_migrations_offline() -> None:
    """
    Jalankan migrasi dalam mode offline.
    Menghasilkan SQL script tanpa koneksi database langsung.
    Berguna untuk review SQL sebelum dieksekusi.
    """
    url = get_url()
    context.configure(
        url=url,
        target_metadata=target_metadata,
        literal_binds=True,
        dialect_opts={"paramstyle": "named"},
        # Bandingkan tipe kolom dengan presisi lebih tinggi
        compare_type=True,
        compare_server_default=True,
    )

    with context.begin_transaction():
        context.run_migrations()


def run_migrations_online() -> None:
    """
    Jalankan migrasi dalam mode online.
    Terhubung langsung ke database dan eksekusi migrasi.
    Mode ini yang digunakan saat `alembic upgrade head`.
    """
    # Override sqlalchemy.url dengan nilai dari env var
    configuration = config.get_section(config.config_ini_section, {})
    configuration["sqlalchemy.url"] = get_url()

    connectable = engine_from_config(
        configuration,
        prefix="sqlalchemy.",
        poolclass=pool.NullPool,
    )

    with connectable.connect() as connection:
        context.configure(
            connection=connection,
            target_metadata=target_metadata,
            # Aktifkan perbandingan tipe kolom untuk deteksi perubahan
            compare_type=True,
            compare_server_default=True,
        )

        with context.begin_transaction():
            context.run_migrations()


# Tentukan mode berdasarkan konteks Alembic
if context.is_offline_mode():
    run_migrations_offline()
else:
    run_migrations_online()
