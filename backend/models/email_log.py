"""
models/email_log.py — Model log pengiriman email
AI Exam Assessment System

Tabel ini mencatat status pengiriman email hasil penilaian
ke email kampus mahasiswa melalui Resend API.
Satu submission hanya memiliki satu record email log (1:1).

Status values:
- SENT      : Email berhasil dikirim via Resend
- DELIVERED : Email dikonfirmasi terdelivery oleh Resend webhook
- FAILED    : Pengiriman gagal setelah max retry

Template types:
- FINAL     : Hasil penilaian final (OCR_SUCCESS)
- SEMENTARA : Hasil sementara dengan catatan (NEEDS_REVIEW)
"""

from sqlalchemy import Column, Integer, String, Text, DateTime, ForeignKey
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func

from database import Base


class EmailLog(Base):
    """
    Model tabel email_log.
    Memungkinkan dosen memonitor status delivery email
    dan melakukan resend dari dashboard jika diperlukan.
    """

    __tablename__ = "email_log"

    id = Column(Integer, primary_key=True, autoincrement=True)
    submission_id = Column(
        Integer,
        ForeignKey("submission.id", ondelete="CASCADE"),
        unique=True,
        nullable=False,
        comment="Referensi ke submission (1:1 — satu submission satu email log)",
    )
    recipient = Column(
        String(100),
        nullable=False,
        comment="Email tujuan — email kampus mahasiswa",
    )
    template_type = Column(
        String(20),
        nullable=False,
        comment="Template yang digunakan: FINAL | SEMENTARA",
    )
    status = Column(
        String(20),
        nullable=False,
        default="SENT",
        comment="Status delivery: SENT | DELIVERED | FAILED",
    )
    resend_id = Column(
        String(100),
        nullable=True,
        comment="ID email dari Resend API untuk tracking dan webhook",
    )
    sent_at = Column(
        DateTime(timezone=True),
        nullable=True,
        comment="Timestamp saat email berhasil dikirim",
    )
    error_message = Column(
        Text,
        nullable=True,
        comment="Pesan error jika pengiriman gagal",
    )
    retry_count = Column(
        Integer,
        nullable=False,
        default=0,
        comment="Jumlah percobaan kirim ulang yang telah dilakukan",
    )

    # Relasi ke submission
    submission = relationship("Submission", back_populates="email_log")

    def __repr__(self):
        return (
            f"<EmailLog submission_id={self.submission_id} "
            f"recipient={self.recipient} status={self.status}>"
        )
