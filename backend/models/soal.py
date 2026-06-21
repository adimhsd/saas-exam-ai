"""
models/soal.py — Model data soal ujian
AI Exam Assessment System

Tabel ini menyimpan soal-soal essay per sesi ujian beserta
rubrik penilaian, kunci jawaban, dan keyword penting.
Maksimal 5 soal per ujian, dengan total bobot harus = 100.
"""

from sqlalchemy import Column, Integer, String, Text, ForeignKey, UniqueConstraint
from sqlalchemy.orm import relationship

from database import Base


class Soal(Base):
    """
    Model tabel soal.
    Setiap soal terhubung ke satu ujian dan memiliki rubrik
    serta kunci jawaban yang digunakan AI untuk scoring.
    """

    __tablename__ = "soal"

    id = Column(Integer, primary_key=True, autoincrement=True)
    ujian_id = Column(
        Integer,
        ForeignKey("ujian.id", ondelete="CASCADE"),
        nullable=False,
        comment="Referensi ke tabel ujian",
    )
    nomor = Column(
        Integer,
        nullable=False,
        comment="Nomor urut soal: 1 sampai 5",
    )
    pertanyaan = Column(
        Text,
        nullable=False,
        comment="Teks pertanyaan soal essay",
    )
    bobot = Column(
        Integer,
        nullable=False,
        default=20,
        comment="Bobot nilai soal dalam persen (total semua soal harus = 100)",
    )
    kunci_jawaban = Column(
        Text,
        nullable=True,
        comment="Kunci jawaban referensi untuk AI scoring",
    )
    rubrik = Column(
        Text,
        nullable=True,
        comment="Rubrik penilaian: kriteria, deskripsi skor penuh/sebagian",
    )
    keyword_penting = Column(
        Text,
        nullable=True,
        comment="JSON array string — keyword yang wajib muncul dalam jawaban",
    )

    # Relasi ke tabel ujian
    ujian = relationship("Ujian", back_populates="soal_list")

    # Constraint: setiap nomor soal hanya boleh ada satu per ujian
    __table_args__ = (
        UniqueConstraint("ujian_id", "nomor", name="uq_soal_ujian_nomor"),
    )

    def __repr__(self):
        return f"<Soal ujian_id={self.ujian_id} nomor={self.nomor} bobot={self.bobot}>"
