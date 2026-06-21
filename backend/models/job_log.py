"""
models/job_log.py — Model log per tahap processing
AI Exam Assessment System

Tabel ini mencatat log lengkap untuk setiap tahap pemrosesan
dalam pipeline: UPLOAD → OCR → SCORING → EMAIL.

Digunakan untuk:
- Debugging jika ada job yang gagal
- Monitoring durasi setiap tahap
- Audit trail lengkap per submission

Stage values:
- UPLOAD   : Proses upload dan validasi file
- OCR      : Proses ekstraksi teks via Datalab API
- SCORING  : Proses penilaian AI via GPT-4.1 mini
- EMAIL    : Proses pengiriman email via Resend

Status values:
- SUCCESS  : Tahap berhasil
- FAILED   : Tahap gagal (akan/sudah retry)
- RETRY    : Sedang mencoba ulang
"""

from sqlalchemy import Column, Integer, String, Text, DateTime, ForeignKey
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func

from database import Base


class JobLog(Base):
    """
    Model tabel job_log.
    Setiap baris merepresentasikan satu event dalam pipeline
    processing sebuah submission.
    """

    __tablename__ = "job_log"

    id = Column(Integer, primary_key=True, autoincrement=True)
    submission_id = Column(
        Integer,
        ForeignKey("submission.id", ondelete="CASCADE"),
        nullable=False,
        comment="Referensi ke submission yang diproses",
    )
    stage = Column(
        String(50),
        nullable=False,
        comment="Tahap pipeline: UPLOAD | OCR | SCORING | EMAIL",
    )
    status = Column(
        String(20),
        nullable=False,
        comment="Hasil tahap: SUCCESS | FAILED | RETRY",
    )
    message = Column(
        Text,
        nullable=True,
        comment="Pesan detail, termasuk error message jika gagal",
    )
    duration_ms = Column(
        Integer,
        nullable=True,
        comment="Durasi eksekusi tahap dalam milidetik",
    )
    created_at = Column(DateTime(timezone=True), server_default=func.now(), nullable=False)

    # Relasi ke submission
    submission = relationship("Submission", back_populates="job_logs")

    def __repr__(self):
        return (
            f"<JobLog submission_id={self.submission_id} "
            f"stage={self.stage} status={self.status}>"
        )
