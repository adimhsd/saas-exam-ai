"""
schemas/upload.py — Pydantic schemas untuk form upload mahasiswa
AI Exam Assessment System

Schema yang digunakan untuk validasi request/response
endpoint upload lembar jawaban.
"""

from datetime import datetime
from typing import Optional

from pydantic import BaseModel, Field, field_validator


class UjianInfoResponse(BaseModel):
    """
    Schema response untuk endpoint GET /api/ujian/{token}/info.
    Digunakan halaman form upload untuk menampilkan info ujian.
    """

    nama_ujian: str
    nama_mata_kuliah: str
    kelas: Optional[str] = None
    semester: Optional[str] = None
    tahun_akademik: Optional[str] = None
    batas_upload_mulai: Optional[datetime] = None
    batas_upload_selesai: Optional[datetime] = None
    status: str


class SubmitUploadResponse(BaseModel):
    """Schema response setelah mahasiswa berhasil upload."""

    success: bool = True
    message: str
    submission_id: int
    email_tujuan: str  # Email yang akan menerima hasil penilaian


class SubmitUploadForm(BaseModel):
    """
    Schema validasi data form upload mahasiswa.
    Digunakan bersama UploadFile untuk multipart/form-data.
    """

    nama: Optional[str] = Field(None, max_length=100, description="Nama lengkap mahasiswa")
    nim: str = Field(..., min_length=5, max_length=20, description="Nomor Induk Mahasiswa")
    email: str = Field(..., description="Email kampus institusional")

    @field_validator("nama")
    @classmethod
    def nama_tidak_boleh_kosong(cls, v: Optional[str]) -> Optional[str]:
        """Hapus whitespace berlebih di nama."""
        if v is None:
            return None
        cleaned = v.strip()
        return cleaned if cleaned else None

    @field_validator("nim")
    @classmethod
    def nim_hanya_angka(cls, v: str) -> str:
        """NIM hanya boleh berisi angka setelah di-strip."""
        cleaned = v.strip()
        if not cleaned:
            raise ValueError("NIM tidak boleh kosong.")
        return cleaned


class MahasiswaLookupResponse(BaseModel):
    """Data mahasiswa untuk auto-fill form upload berdasarkan NIM."""

    nim: str
    nama: str
    email: str
    kelas: str


class ActiveUjianPublicResponse(BaseModel):
    """Schema response untuk daftar ujian aktif yang dapat dipilih mahasiswa."""

    id: int
    nama: str
    nama_mk: str
    kelas: Optional[str] = None
    batas_upload_selesai: Optional[datetime] = None

    model_config = {"from_attributes": True}

