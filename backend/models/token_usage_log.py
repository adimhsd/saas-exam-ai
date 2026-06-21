"""
models/token_usage_log.py — Model log penggunaan token OpenAI
AI Exam Assessment System

Tabel ini mencatat penggunaan token OpenAI API per submission
untuk keperluan monitoring biaya dan analytics.

Stage values:
- OCR_CLEANUP : Token digunakan untuk cleanup dan strukturisasi teks OCR
- SCORING     : Token digunakan untuk penilaian jawaban per soal
"""

from sqlalchemy import Column, Integer, String, DateTime, ForeignKey, Numeric
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func

from database import Base


class TokenUsageLog(Base):
    """
    Model tabel token_usage_log.
    Digunakan untuk kalkulasi biaya per sesi ujian
    dan ditampilkan di dashboard analytics.
    """

    __tablename__ = "token_usage_log"

    id = Column(Integer, primary_key=True, autoincrement=True)
    submission_id = Column(
        Integer,
        ForeignKey("submission.id", ondelete="CASCADE"),
        nullable=False,
        comment="Referensi ke submission terkait",
    )
    ujian_id = Column(
        Integer,
        ForeignKey("ujian.id", ondelete="CASCADE"),
        nullable=False,
        comment="Referensi ke ujian — untuk agregrasi biaya per sesi",
    )
    stage = Column(
        String(20),
        nullable=False,
        comment="Tahap penggunaan token: OCR_CLEANUP | SCORING",
    )
    input_tokens = Column(
        Integer,
        nullable=False,
        default=0,
        comment="Jumlah token input yang dikirim ke OpenAI",
    )
    output_tokens = Column(
        Integer,
        nullable=False,
        default=0,
        comment="Jumlah token output yang dikembalikan OpenAI",
    )
    cost_usd = Column(
        Numeric(10, 6),
        nullable=False,
        default=0.0,
        comment="Estimasi biaya dalam USD berdasarkan pricing GPT-4.1 mini",
    )
    created_at = Column(DateTime(timezone=True), server_default=func.now(), nullable=False)

    # Relasi ke submission dan ujian
    submission = relationship("Submission", back_populates="token_usage_logs")
    ujian = relationship("Ujian", back_populates="token_usage_logs")

    def __repr__(self):
        return (
            f"<TokenUsageLog submission_id={self.submission_id} "
            f"stage={self.stage} cost_usd={self.cost_usd}>"
        )
