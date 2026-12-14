"""
models/ocr_usage_log.py — Model log penggunaan & biaya OCR Datalab
AI Exam Assessment System

Tabel ini mencatat penggunaan halaman dan biaya aktual OCR Datalab
per submission untuk monitoring spend limit dan estimasi sisa kredit.
"""

from sqlalchemy import Column, Integer, String, Text, DateTime, ForeignKey, Numeric
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func

from database import Base


class OcrUsageLog(Base):
    """Model tabel ocr_usage_log untuk audit biaya dan kuota OCR Datalab."""

    __tablename__ = "ocr_usage_log"

    id = Column(Integer, primary_key=True, autoincrement=True)
    submission_id = Column(
        Integer,
        ForeignKey("submission.id", ondelete="SET NULL"),
        nullable=True,
        comment="Referensi ke submission terkait (dipertahankan null jika submission di-reset)",
    )
    ujian_id = Column(
        Integer,
        ForeignKey("ujian.id", ondelete="SET NULL"),
        nullable=True,
        comment="Referensi ke ujian terkait",
    )
    mode = Column(
        String(20),
        nullable=False,
        default="fast",
        comment="Mode OCR Datalab: lite | fast | balanced | accurate",
    )
    pages = Column(
        Integer,
        nullable=False,
        default=0,
        comment="Jumlah halaman PDF yang diproses",
    )
    cost_usd = Column(
        Numeric(10, 6),
        nullable=False,
        default=0.0,
        comment="Biaya aktual dalam USD dari cost_breakdown Datalab",
    )
    status = Column(
        String(30),
        nullable=False,
        default="SUCCESS",
        comment="Status OCR: SUCCESS | CREDITS_EXHAUSTED | FAILED",
    )
    duration_ms = Column(
        Integer,
        nullable=True,
        comment="Durasi eksekusi OCR dalam milidetik",
    )
    error_message = Column(
        Text,
        nullable=True,
        comment="Pesan error jika OCR gagal atau kredit habis",
    )
    created_at = Column(DateTime(timezone=True), server_default=func.now(), nullable=False)

    submission = relationship("Submission")
    ujian = relationship("Ujian")

    def __repr__(self):
        return (
            f"<OcrUsageLog submission_id={self.submission_id} "
            f"mode={self.mode} pages={self.pages} cost_usd={self.cost_usd} status={self.status}>"
        )
