"""
database.py — Koneksi database PostgreSQL via SQLAlchemy
AI Exam Assessment System

File ini akan dikonfigurasi penuh di Tahap 2.
"""

from sqlalchemy import create_engine
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import sessionmaker

from config import get_settings

settings = get_settings()

# Buat engine SQLAlchemy
engine = create_engine(
    settings.database_url,
    pool_pre_ping=True,  # Cek koneksi sebelum digunakan
    pool_size=10,
    max_overflow=20,
)

# Buat session factory
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

# Base class untuk semua model SQLAlchemy
Base = declarative_base()


def get_db():
    """
    Dependency function untuk mendapatkan database session.
    Digunakan sebagai: db: Session = Depends(get_db)
    """
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
