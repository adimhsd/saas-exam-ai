"""
models/admin.py — Model data akun admin/dosen
AI Exam Assessment System

Tabel ini menyimpan akun admin yang dapat login ke dashboard.
Password disimpan dalam bentuk hash menggunakan bcrypt.
"""

from sqlalchemy import Column, Integer, String, DateTime, Text
from sqlalchemy.sql import func

from database import Base


class Admin(Base):
    """
    Model tabel admin.
    Dosen/admin login menggunakan email dan password
    untuk mendapatkan JWT token akses dashboard.
    """

    __tablename__ = "admin"

    id = Column(Integer, primary_key=True, autoincrement=True)
    nama = Column(String(100), nullable=False, comment="Nama lengkap admin/dosen")
    email = Column(
        String(100),
        unique=True,
        nullable=False,
        comment="Email login — harus unik",
    )
    hashed_password = Column(
        String(255),
        nullable=False,
        comment="Password dalam bentuk bcrypt hash — TIDAK pernah plain text",
    )
    foto_profil = Column(
        Text,
        nullable=True,
        comment="URL atau Base64 foto profil admin",
    )
    created_at = Column(DateTime(timezone=True), server_default=func.now(), nullable=False)

    def __repr__(self):
        return f"<Admin id={self.id} email={self.email} nama={self.nama}>"
