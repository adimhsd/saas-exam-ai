"""
models/mata_kuliah.py — Model data mata kuliah
AI Exam Assessment System

Tabel ini menyimpan data mata kuliah yang dikelola dosen.
Setiap mata kuliah dapat memiliki beberapa sesi ujian.
"""

from sqlalchemy import Column, Integer, String, DateTime
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func

from database import Base


class MataKuliah(Base):
    """
    Model tabel mata_kuliah.
    Dikelola oleh dosen melalui dashboard admin.
    """

    __tablename__ = "mata_kuliah"

    id = Column(Integer, primary_key=True, autoincrement=True)
    kode = Column(String(20), unique=True, nullable=True, comment="Kode mata kuliah, contoh: CS101")
    nama = Column(String(100), nullable=False, comment="Nama lengkap mata kuliah")
    semester = Column(String(20), nullable=True, comment="Contoh: Genap, Ganjil")
    tahun_akademik = Column(String(20), nullable=True, comment="Contoh: 2024-2025")
    dosen_pengampu = Column(String(100), nullable=True, comment="Nama dosen pengampu mata kuliah")
    created_at = Column(DateTime(timezone=True), server_default=func.now(), nullable=False)

    # Relasi ke tabel ujian
    ujian_list = relationship("Ujian", back_populates="mata_kuliah")

    def __repr__(self):
        return f"<MataKuliah kode={self.kode} nama={self.nama}>"
