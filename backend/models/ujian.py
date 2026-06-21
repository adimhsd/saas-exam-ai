"""
models/ujian.py — Model data sesi ujian
AI Exam Assessment System

Tabel ini menyimpan data setiap sesi ujian yang dibuat dosen.
Setiap ujian memiliki token URL unik yang dibagikan ke mahasiswa
untuk mengakses form upload.

Status ujian:
- DRAFT   : Ujian belum siap, masih dalam proses persiapan
- ACTIVE  : Ujian aktif, form upload dapat diakses mahasiswa
- CLOSED  : Ujian ditutup, form upload tidak dapat diakses
"""

import secrets
from sqlalchemy import Column, Integer, String, DateTime, ForeignKey, UniqueConstraint
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func

from database import Base


def generate_upload_token() -> str:
    """Generate token URL unik 32 karakter untuk setiap ujian."""
    return secrets.token_urlsafe(32)


class Ujian(Base):
    """
    Model tabel ujian.
    Setiap ujian terhubung ke satu mata kuliah dan memiliki
    banyak soal, submission mahasiswa, dan soal ujian.
    """

    __tablename__ = "ujian"

    id = Column(Integer, primary_key=True, autoincrement=True)
    mata_kuliah_id = Column(
        Integer,
        ForeignKey("mata_kuliah.id", ondelete="RESTRICT"),
        nullable=False,
        comment="Referensi ke tabel mata_kuliah",
    )
    nama = Column(String(100), nullable=False, comment="Nama ujian, contoh: UTS Pemrograman Web")
    kelas = Column(String(200), nullable=True, comment="Kelas ujian, bisa lebih dari satu, contoh: A, B, C")
    status = Column(
        String(20),
        nullable=False,
        default="DRAFT",
        comment="Status: DRAFT | ACTIVE | CLOSED",
    )
    batas_upload_mulai = Column(
        DateTime(timezone=True),
        nullable=True,
        comment="Waktu form upload mulai dibuka",
    )
    batas_upload_selesai = Column(
        DateTime(timezone=True),
        nullable=True,
        comment="Waktu form upload ditutup otomatis",
    )
    upload_url_token = Column(
        String(64),
        unique=True,
        nullable=False,
        default=generate_upload_token,
        comment="Token unik untuk URL form upload mahasiswa",
    )
    created_at = Column(DateTime(timezone=True), server_default=func.now(), nullable=False)

    # Relasi ke tabel lain
    mata_kuliah = relationship("MataKuliah", back_populates="ujian_list")
    soal_list = relationship("Soal", back_populates="ujian", cascade="all, delete-orphan")
    submissions = relationship("Submission", back_populates="ujian")
    token_usage_logs = relationship("TokenUsageLog", back_populates="ujian")

    def __repr__(self):
        return f"<Ujian id={self.id} nama={self.nama} status={self.status}>"
