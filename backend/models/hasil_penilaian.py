"""
models/hasil_penilaian.py — Model data hasil penilaian AI
AI Exam Assessment System

Tabel ini menyimpan output lengkap AI scoring per submission.
Satu submission hanya memiliki satu record hasil penilaian (1:1).

Field is_sementara = True jika status OCR adalah NEEDS_REVIEW
(dosen masih perlu konfirmasi manual sebelum nilai final).
Field is_override = True jika dosen mengedit nilai AI secara manual.
"""

from sqlalchemy import (
    Column,
    Integer,
    Boolean,
    DateTime,
    ForeignKey,
    Numeric,
)
from sqlalchemy.dialects.postgresql import JSONB
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func

from database import Base


class HasilPenilaian(Base):
    """
    Model tabel hasil_penilaian.
    Menyimpan output JSON dari GPT-4.1 mini beserta
    total skor dan status konfirmasi dosen.
    """

    __tablename__ = "hasil_penilaian"

    id = Column(Integer, primary_key=True, autoincrement=True)
    submission_id = Column(
        Integer,
        ForeignKey("submission.id", ondelete="CASCADE"),
        unique=True,
        nullable=False,
        comment="Referensi ke submission (1:1 — satu submission satu hasil)",
    )
    hasil_json = Column(
        JSONB,
        nullable=True,
        comment="Output JSON lengkap dari GPT scoring, termasuk skor per soal dan feedback",
    )
    total_skor = Column(
        Numeric(5, 2),
        nullable=True,
        comment="Total skor final mahasiswa (0.00 – 100.00)",
    )
    is_sementara = Column(
        Boolean,
        nullable=False,
        default=False,
        comment="True jika hasil bersifat sementara (NEEDS_REVIEW) dan belum dikonfirmasi dosen",
    )
    is_override = Column(
        Boolean,
        nullable=False,
        default=False,
        comment="True jika dosen telah mengedit nilai AI secara manual",
    )
    override_json = Column(
        JSONB,
        nullable=True,
        comment="JSON override nilai yang diinput dosen jika berbeda dengan hasil AI",
    )
    confirmed_at = Column(
        DateTime(timezone=True),
        nullable=True,
        comment="Timestamp saat dosen mengkonfirmasi nilai (untuk NEEDS_REVIEW)",
    )
    created_at = Column(DateTime(timezone=True), server_default=func.now(), nullable=False)

    # Relasi ke submission
    submission = relationship("Submission", back_populates="hasil_penilaian")

    def __repr__(self):
        return (
            f"<HasilPenilaian submission_id={self.submission_id} "
            f"total_skor={self.total_skor} is_sementara={self.is_sementara}>"
        )
