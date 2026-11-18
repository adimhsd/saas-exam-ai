"""
models/mahasiswa.py — Model data mahasiswa
AI Exam Assessment System

Tabel ini menyimpan data NIM, nama, dan email mahasiswa
yang diimport dosen sebelum ujian dimulai.
Digunakan untuk autentikasi saat mahasiswa melakukan upload.
"""

from sqlalchemy import Column, Integer, String, DateTime, Index
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func

from database import Base


class Mahasiswa(Base):
    """
    Model tabel mahasiswa.
    Data diimport dari CSV oleh dosen sebelum ujian dimulai.
    """

    __tablename__ = "mahasiswa"

    id = Column(Integer, primary_key=True, autoincrement=True)
    nim = Column(String(20), unique=True, nullable=False, comment="Nomor Induk Mahasiswa")
    nama = Column(String(100), nullable=False, comment="Nama lengkap mahasiswa")
    email = Column(String(100), unique=False, nullable=False, comment="Email kampus institusional")
    kelas = Column(String(50), nullable=True, comment="Kelas mahasiswa")
    prodi = Column(String(100), nullable=True, comment="Program Studi mahasiswa")
    created_at = Column(DateTime(timezone=True), server_default=func.now(), nullable=False)
    updated_at = Column(
        DateTime(timezone=True),
        server_default=func.now(),
        onupdate=func.now(),
        nullable=False,
    )

    # Relasi ke tabel submission
    submissions = relationship("Submission", back_populates="mahasiswa")

    # Index untuk mempercepat pencarian saat autentikasi
    __table_args__ = (
        Index("idx_mahasiswa_nim", "nim"),
        Index("idx_mahasiswa_email", "email"),
    )

    def __repr__(self):
        return f"<Mahasiswa nim={self.nim} nama={self.nama}>"
