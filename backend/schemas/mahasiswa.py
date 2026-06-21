"""
schemas/mahasiswa.py — Pydantic schemas untuk data mahasiswa
AI Exam Assessment System

Schema yang digunakan untuk validasi request/response
endpoint manajemen data mahasiswa (khusus admin).
"""

from datetime import datetime
from typing import Optional, List

from pydantic import BaseModel, Field


class MahasiswaBase(BaseModel):
    """Schema dasar mahasiswa yang digunakan oleh schema lain."""

    nim: str = Field(..., min_length=5, max_length=20, description="Nomor Induk Mahasiswa")
    nama: str = Field(..., min_length=2, max_length=100, description="Nama lengkap mahasiswa")
    email: str = Field(..., description="Email kampus institusional")
    kelas: Optional[str] = Field(None, max_length=50, description="Kelas mahasiswa")
    prodi: Optional[str] = Field(None, max_length=100, description="Program Studi mahasiswa")


class MahasiswaCreate(MahasiswaBase):
    """Schema untuk membuat data mahasiswa baru."""
    pass


class MahasiswaUpdate(BaseModel):
    """Schema untuk update data mahasiswa (semua field opsional)."""

    nim: Optional[str] = Field(None, min_length=5, max_length=20)
    nama: Optional[str] = Field(None, min_length=2, max_length=100)
    email: Optional[str] = None
    kelas: Optional[str] = Field(None, max_length=50)
    prodi: Optional[str] = Field(None, max_length=100)


class MahasiswaResponse(MahasiswaBase):
    """Schema response data mahasiswa."""

    id: int
    created_at: datetime
    updated_at: datetime

    model_config = {"from_attributes": True}


class MahasiswaPaginatedResponse(BaseModel):
    """Schema response daftar mahasiswa dengan paginasi."""

    items: List[MahasiswaResponse]
    total: int
    page: int
    size: int
    pages: int


class ImportCSVResult(BaseModel):
    """Schema response hasil import CSV mahasiswa."""

    total_rows: int
    berhasil: int
    diperbarui: int
    gagal: int
    errors: List[dict]  # Detail error per baris yang gagal
    message: str


class ImportCSVRow(BaseModel):
    """Schema untuk satu baris data CSV mahasiswa."""

    nim: str
    nama: str
    email: str
    kelas: Optional[str] = None
    prodi: Optional[str] = None
