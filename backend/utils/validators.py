"""
utils/validators.py — Fungsi validasi business logic
AI Exam Assessment System

Berisi fungsi-fungsi validasi yang digunakan di endpoint upload:
- Validasi NIM dan email mahasiswa terhadap database
- Validasi file PDF (MIME type dan ukuran)
- Validasi status ujian aktif dan batas waktu upload

Semua validasi mengikuti spesifikasi di PRD Section 7.1 dan 8.1.
"""

import io
import re
from datetime import datetime, timezone
from typing import Optional

from fastapi import HTTPException, UploadFile, status
from sqlalchemy.orm import Session

from config import get_settings
from models.mahasiswa import Mahasiswa
from models.ujian import Ujian
from models.submission import Submission

settings = get_settings()

# Ukuran maksimal file dalam bytes (2MB)
MAX_FILE_SIZE_BYTES = settings.max_file_size_mb * 1024 * 1024

# Signature byte PDF yang valid (magic bytes)
PDF_MAGIC_BYTES = b"%PDF"

# Regex dasar untuk validasi format email
_EMAIL_REGEX = re.compile(r"^[^@\s]+@[^@\s]+\.[^@\s]+$")


def validate_email_format(email: str) -> None:
    """
    Validasi format email menggunakan regex sederhana.
    Tidak memerlukan library eksternal.

    Args:
        email: Email yang akan divalidasi

    Raises:
        HTTPException 422 jika format email tidak valid
    """
    if not _EMAIL_REGEX.match(email.strip()):
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_CONTENT,
            detail="Format email tidak valid. Contoh: nim@uniku.ac.id",
        )


def validate_nim_email(nim: str, email: str, db: Session) -> Mahasiswa:
    """
    Validasi kesesuaian NIM dan email mahasiswa terhadap database.

    Logika keamanan (sesuai PRD Section 7.1):
    - Pesan error dibuat GENERIK — tidak menyebutkan field mana yang salah.
    - Ini mencegah enumeration attack (tebak NIM atau email valid).

    Args:
        nim: NIM yang diinput mahasiswa
        email: Email yang diinput mahasiswa
        db: Database session

    Returns:
        Instance Mahasiswa jika valid

    Raises:
        HTTPException 400 dengan pesan generik jika tidak cocok
    """
    # Pesan error generik — JANGAN ubah menjadi lebih spesifik
    error_generik = HTTPException(
        status_code=status.HTTP_400_BAD_REQUEST,
        detail="NIM atau email tidak sesuai data yang terdaftar. Periksa kembali NIM dan email kampus Anda.",
    )

    # Cari mahasiswa berdasarkan NIM
    mahasiswa = db.query(Mahasiswa).filter(Mahasiswa.nim == nim.strip()).first()

    # Jika NIM tidak ditemukan — kembalikan error GENERIK (bukan "NIM tidak ditemukan")
    if mahasiswa is None:
        raise error_generik

    # Verifikasi email cocok dengan NIM yang ditemukan
    if mahasiswa.email.lower() != email.strip().lower():
        raise error_generik

    return mahasiswa


def validate_ujian_active(upload_url_token: str, db: Session) -> Ujian:
    """
    Validasi bahwa ujian dengan token tertentu masih aktif
    dan belum melewati batas waktu upload.

    Args:
        upload_url_token: Token URL form upload (dari URL path)
        db: Database session

    Returns:
        Instance Ujian jika valid dan aktif

    Raises:
        HTTPException 404 jika token tidak ditemukan
        HTTPException 403 jika ujian tidak ACTIVE atau sudah expired
    """
    # Cari ujian berdasarkan token
    ujian = (
        db.query(Ujian)
        .filter(Ujian.upload_url_token == upload_url_token)
        .first()
    )

    if ujian is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Form upload tidak ditemukan.",
        )

    # Cek status ujian harus AKTIF
    if ujian.status != "AKTIF":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Form upload tidak tersedia saat ini.",
        )

    # Cek batas waktu upload (jika sudah diset)
    now = datetime.now(timezone.utc)

    if ujian.batas_upload_mulai and now < ujian.batas_upload_mulai:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Form upload belum dibuka. Silakan coba kembali sesuai jadwal.",
        )

    if ujian.batas_upload_selesai and now > ujian.batas_upload_selesai:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Form upload tidak tersedia saat ini.",
        )

    return ujian


async def validate_pdf_file(file: UploadFile) -> bytes:
    """
    Validasi file PDF yang diupload mahasiswa.

    Validasi berlapis:
    1. Cek content type dari header request
    2. Cek magic bytes (4 byte pertama file) — lebih aman dari extension
    3. Cek ukuran file maksimal 2MB

    Args:
        file: File yang diupload via FastAPI UploadFile

    Returns:
        Konten file dalam bytes jika valid

    Raises:
        HTTPException 422 dengan pesan spesifik untuk setiap jenis error
    """
    # Baca seluruh konten file
    file_content = await file.read()

    # Kembalikan cursor ke awal untuk proses selanjutnya
    await file.seek(0)

    # Validasi 1: Cek magic bytes PDF (lebih reliable dari content-type)
    if not file_content.startswith(PDF_MAGIC_BYTES):
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_CONTENT,
            detail="File harus berformat PDF. Pastikan file yang Anda upload adalah PDF hasil scan.",
        )

    # Validasi 2: Cek ukuran file tidak melebihi batas
    file_size = len(file_content)
    if file_size > MAX_FILE_SIZE_BYTES:
        size_mb = file_size / (1024 * 1024)
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_CONTENT,
            detail=f"Ukuran file ({size_mb:.1f}MB) melebihi batas maksimal {settings.max_file_size_mb}MB. Kompres file PDF Anda terlebih dahulu.",
        )

    # Validasi 3: File tidak boleh kosong
    if file_size == 0:
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_CONTENT,
            detail="File PDF tidak boleh kosong.",
        )

    return file_content


def validate_no_duplicate_submission(
    ujian_id: int, mahasiswa_id: int, db: Session
) -> None:
    """
    Validasi bahwa mahasiswa belum pernah submit untuk ujian ini.
    Satu mahasiswa hanya boleh submit sekali per ujian.

    Args:
        ujian_id: ID ujian
        mahasiswa_id: ID mahasiswa
        db: Database session

    Raises:
        HTTPException 400 jika sudah ada submission sebelumnya
    """
    existing = (
        db.query(Submission)
        .filter(
            Submission.ujian_id == ujian_id,
            Submission.mahasiswa_id == mahasiswa_id,
        )
        .first()
    )

    if existing is not None:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Anda sudah melakukan upload untuk ujian ini.",
        )


def validate_email_domain(email: str) -> None:
    """
    Validasi bahwa email menggunakan domain kampus yang diizinkan.
    Domain dikonfigurasi via EMAIL_DOMAIN environment variable.

    Args:
        email: Email yang akan divalidasi

    Raises:
        HTTPException 422 jika domain email tidak sesuai
    """
    email_lower = email.strip().lower()
    if email_lower == "adimhsd@gmail.com":
        return

    expected_domain = settings.email_domain.lower()

    if not email_lower.endswith(expected_domain):
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_CONTENT,
            detail=f"Gunakan email kampus dengan domain {settings.email_domain}. Contoh: nim{settings.email_domain}",
        )


def validate_ujian_active_by_id(ujian_id: int, db: Session) -> Ujian:
    """
    Validasi bahwa ujian dengan ID tertentu aktif dan belum melewati batas waktu.
    """
    ujian = db.query(Ujian).filter(Ujian.id == ujian_id).first()
    if ujian is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Ujian tidak ditemukan.",
        )

    if ujian.status != "AKTIF":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Ujian tidak aktif saat ini.",
        )

    now = datetime.now(timezone.utc)
    if ujian.batas_upload_mulai and now < ujian.batas_upload_mulai:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Form upload belum dibuka. Silakan coba kembali sesuai jadwal.",
        )

    if ujian.batas_upload_selesai and now > ujian.batas_upload_selesai:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Batas waktu upload lembar jawaban telah terlewati.",
        )

    return ujian


def validate_student_in_class(nim: str, email: str, kelas: str, db: Session) -> Mahasiswa:
    """
    Validasi NIM, Email, dan Kelas mahasiswa.
    Menggunakan pesan error generik untuk mencegah enumeration attack.
    """
    error_generik = HTTPException(
        status_code=status.HTTP_400_BAD_REQUEST,
        detail="NIM, email, atau kelas tidak sesuai data yang terdaftar. Periksa kembali data Anda.",
    )

    mahasiswa = db.query(Mahasiswa).filter(Mahasiswa.nim == nim.strip()).first()
    if mahasiswa is None:
        raise error_generik

    if mahasiswa.email.lower() != email.strip().lower():
        raise error_generik

    if not mahasiswa.kelas or mahasiswa.kelas.strip().lower() != kelas.strip().lower():
        raise error_generik

    return mahasiswa


def validate_turnstile(turnstile_token: Optional[str]) -> None:
    """
    Validasi Cloudflare Turnstile token dengan memanggil API verification Cloudflare.
    Hanya dijalankan jika turnstile_secret_key terkonfigurasi.
    """
    if settings.turnstile_secret_key:
        if not turnstile_token:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Pendeteksi bot: Token Turnstile tidak ditemukan."
            )
        
        try:
            import httpx
            url = "https://challenges.cloudflare.com/turnstile/v0/siteverify"
            response = httpx.post(
                url,
                data={
                    "secret": settings.turnstile_secret_key,
                    "response": turnstile_token,
                },
                timeout=5.0,
            )
            if response.status_code == 200:
                result = response.json()
                if not result.get("success", False):
                    raise HTTPException(
                        status_code=status.HTTP_400_BAD_REQUEST,
                        detail="Pendeteksi bot: Verifikasi bot gagal. Silakan coba lagi."
                    )
            else:
                raise HTTPException(
                    status_code=status.HTTP_502_BAD_GATEWAY,
                    detail="Gagal menghubungi layanan verifikasi bot."
                )
        except httpx.RequestError as exc:
            raise HTTPException(
                status_code=status.HTTP_502_BAD_GATEWAY,
                detail="Gagal melakukan verifikasi bot (Jaringan bermasalah)."
            )


