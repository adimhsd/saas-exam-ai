"""
models/submission.py — Model data submission upload mahasiswa
AI Exam Assessment System

Tabel ini menyimpan record setiap upload lembar jawaban oleh mahasiswa.
Satu mahasiswa hanya bisa submit sekali per ujian (unique constraint).

Status submission (pipeline):
- QUEUED       : File berhasil diupload, menunggu diproses
- PROCESSING   : Sedang diproses oleh Celery worker
- OCR_SUCCESS  : OCR berhasil, confidence ≥ 0.80
- NEEDS_REVIEW : OCR berhasil, confidence 0.60–0.79, butuh review dosen
- FAILED_OCR   : OCR gagal, confidence < 0.60, wajib review manual
- SCORED       : AI scoring selesai, menunggu email
- DONE         : Proses selesai, email terkirim
- FAILED       : Pipeline gagal setelah max retry
"""

from sqlalchemy import (
    Column,
    Integer,
    String,
    Text,
    DateTime,
    ForeignKey,
    UniqueConstraint,
    Numeric,
)
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func

from database import Base


class Submission(Base):
    """
    Model tabel submission.
    Merepresentasikan satu upload jawaban dari satu mahasiswa
    untuk satu ujian tertentu.
    """

    __tablename__ = "submission"

    id = Column(Integer, primary_key=True, autoincrement=True)
    ujian_id = Column(
        Integer,
        ForeignKey("ujian.id", ondelete="RESTRICT"),
        nullable=False,
        comment="Referensi ke tabel ujian",
    )
    mahasiswa_id = Column(
        Integer,
        ForeignKey("mahasiswa.id", ondelete="RESTRICT"),
        nullable=False,
        comment="Referensi ke tabel mahasiswa",
    )
    nama_input = Column(
        String(100),
        nullable=True,
        comment="Nama yang diinput mahasiswa saat upload (untuk verifikasi)",
    )
    file_url = Column(
        Text,
        nullable=True,
        comment="Google Drive shareable link file PDF mahasiswa",
    )
    file_id = Column(
        String(100),
        nullable=True,
        comment="Google Drive File ID untuk manajemen file",
    )
    status = Column(
        String(30),
        nullable=False,
        default="QUEUED",
        comment="Status pipeline: QUEUED|PROCESSING|OCR_SUCCESS|NEEDS_REVIEW|FAILED_OCR|SCORED|DONE|FAILED",
    )
    ocr_text = Column(
        Text,
        nullable=True,
        comment="Hasil teks ekstraksi OCR dari Datalab API",
    )
    ocr_confidence = Column(
        Numeric(5, 4),
        nullable=True,
        comment="Confidence score OCR dari Datalab API (0.0000 – 1.0000)",
    )
    created_at = Column(DateTime(timezone=True), server_default=func.now(), nullable=False)
    updated_at = Column(
        DateTime(timezone=True),
        server_default=func.now(),
        onupdate=func.now(),
        nullable=False,
    )

    # Relasi ke tabel lain
    ujian = relationship("Ujian", back_populates="submissions")
    mahasiswa = relationship("Mahasiswa", back_populates="submissions")
    hasil_penilaian = relationship(
        "HasilPenilaian", back_populates="submission", uselist=False, cascade="all, delete-orphan"
    )
    job_logs = relationship("JobLog", back_populates="submission", cascade="all, delete-orphan")
    email_log = relationship(
        "EmailLog", back_populates="submission", uselist=False, cascade="all, delete-orphan"
    )
    token_usage_logs = relationship("TokenUsageLog", back_populates="submission", cascade="all, delete-orphan")

    # Constraint: satu mahasiswa hanya bisa submit sekali per ujian
    __table_args__ = (
        UniqueConstraint("ujian_id", "mahasiswa_id", name="uq_submission_ujian_mahasiswa"),
    )

    def __repr__(self):
        return f"<Submission id={self.id} mahasiswa_id={self.mahasiswa_id} status={self.status}>"
