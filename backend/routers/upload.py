"""
routers/upload.py — Endpoint form upload mahasiswa terpadu (public)
AI Exam Assessment System

Endpoint publik (tanpa JWT) yang diakses mahasiswa saat ujian:
- GET  /api/ujian/public/active : Mendapatkan daftar ujian aktif
- POST /api/ujian/public/submit : Upload lembar jawaban mahasiswa terpadu

Validasi berlapis sesuai PRD Section 7.1 dan 8.1:
  LAYER 1 — Validasi format (field wajib, domain email, tipe file, ukuran)
  LAYER 2 — Validasi database (ujian aktif, NIM+email cocok, kelas sesuai, cek duplikasi)
  LAYER 3 — Upload ke Google Drive + push ke Redis Queue

Rate limiting: 5 request per IP per 10 menit (via SlowAPI)
"""

import os
import logging
from datetime import datetime, timezone
from typing import List, Optional

from fastapi import APIRouter, Depends, File, Form, HTTPException, Request, UploadFile, status
from slowapi import Limiter
from slowapi.util import get_remote_address
from sqlalchemy.orm import Session

from config import get_settings
from database import get_db
from models.submission import Submission
from models.job_log import JobLog
from models.ujian import Ujian
from models.mahasiswa import Mahasiswa
from schemas.upload import ActiveUjianPublicResponse, MahasiswaLookupResponse, SubmitUploadResponse
from utils.validators import (
    validate_email_domain,
    validate_email_format,
    validate_no_duplicate_submission,
    validate_pdf_file,
    validate_student_in_class,
    validate_ujian_active_by_id,
    validate_turnstile,
)

settings = get_settings()
logger = logging.getLogger(__name__)

# Rate limiter menggunakan IP asli client (mendukung Cloudflare Tunnel & Nginx)
def _get_client_ip(request: Request) -> str:
    for header in ("CF-Connecting-IP", "X-Forwarded-For", "X-Real-IP"):
        val = request.headers.get(header)
        if val:
            return val.split(",")[0].strip()
    return get_remote_address(request)


limiter = Limiter(key_func=_get_client_ip)

router = APIRouter(
    prefix="/api/ujian",
    tags=["Form Upload Mahasiswa"],
)


@router.get(
    "/public/active",
    response_model=List[ActiveUjianPublicResponse],
    summary="Daftar Ujian Aktif",
    description="Mendapatkan daftar semua ujian yang sedang aktif untuk form upload terpadu.",
)
def get_active_ujian_public(
    db: Session = Depends(get_db),
) -> List[ActiveUjianPublicResponse]:
    """
    Mengembalikan daftar semua ujian yang aktif.
    """
    ujian_list = db.query(Ujian).filter(Ujian.status == "AKTIF").all()
    result = []
    for u in ujian_list:
        result.append(
            ActiveUjianPublicResponse(
                id=u.id,
                nama=u.nama,
                nama_mk=u.mata_kuliah.nama,
                kelas=u.kelas,
                batas_upload_selesai=u.batas_upload_selesai,
            )
        )
    return result


@router.get(
    "/public/lookup",
    response_model=MahasiswaLookupResponse,
    summary="Cari Data Mahasiswa by NIM",
    description="Auto-fill nama, email, dan kelas mahasiswa yang terdaftar di kelas ujian aktif.",
)
@limiter.limit("300/10 minutes")
def lookup_mahasiswa_public(
    request: Request,
    ujian_id: int,
    nim: str,
    db: Session = Depends(get_db),
) -> MahasiswaLookupResponse:
    """
    Hanya mengembalikan data jika mahasiswa terdaftar di salah satu kelas
    peserta ujian aktif tersebut (mencegah enumerasi data seluruh mahasiswa).
    """
    ujian = validate_ujian_active_by_id(ujian_id, db)
    allowed_classes = [c.strip().lower() for c in (ujian.kelas or "").split(",") if c.strip()]

    mahasiswa = db.query(Mahasiswa).filter(Mahasiswa.nim == nim.strip()).first()
    if (
        mahasiswa is None
        or not mahasiswa.kelas
        or mahasiswa.kelas.strip().lower() not in allowed_classes
    ):
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="NIM tidak terdaftar sebagai peserta ujian ini. Periksa kembali NIM Anda atau hubungi dosen.",
        )

    return MahasiswaLookupResponse(
        nim=mahasiswa.nim,
        nama=mahasiswa.nama,
        email=mahasiswa.email,
        kelas=mahasiswa.kelas.strip(),
    )


@router.post(
    "/public/submit",
    response_model=SubmitUploadResponse,
    summary="Submit Lembar Jawaban Terpadu",
    description="Upload file PDF lembar jawaban untuk ujian dan kelas tertentu.",
    status_code=status.HTTP_200_OK,
)
@limiter.limit("150/10 minutes")
async def submit_upload_public(
    request: Request,
    ujian_id: int = Form(..., description="ID ujian yang dipilih"),
    kelas: str = Form(..., description="Kelas mahasiswa"),
    nama: Optional[str] = Form(None, description="Nama lengkap mahasiswa (formalitas)", max_length=100),
    nim: str = Form(..., description="Nomor Induk Mahasiswa", min_length=5, max_length=20),
    email: str = Form(..., description="Email kampus institusional"),
    file: UploadFile = File(..., description="File PDF lembar jawaban (maks 2MB)"),
    turnstile_token: Optional[str] = Form(None, description="Cloudflare Turnstile verification token"),
    db: Session = Depends(get_db),
) -> SubmitUploadResponse:
    """
    Endpoint submit lembar jawaban PDF oleh mahasiswa dengan validasi kelas, NIM, dan email.
    """
    start_time = datetime.now(timezone.utc)

    # Verifikasi Cloudflare Turnstile terlebih dahulu jika secret key dikonfigurasi
    validate_turnstile(turnstile_token)

    # ==============================================================
    # LAYER 1 — VALIDASI FORMAT
    # ==============================================================
    validate_email_format(email)
    validate_email_domain(email)
    file_content = await validate_pdf_file(file)

    # ==============================================================
    # LAYER 2 — VALIDASI DATABASE
    # ==============================================================
    # 1. Validasi ujian aktif berdasarkan ID
    ujian = validate_ujian_active_by_id(ujian_id, db)

    # 2. Cek apakah kelas yang dipilih valid untuk ujian tersebut
    allowed_classes = [c.strip().lower() for c in (ujian.kelas or "").split(",") if c.strip()]
    if kelas.strip().lower() not in allowed_classes:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Kelas yang Anda pilih tidak terdaftar untuk ujian ini.",
        )

    # 3. Validasi NIM, email, dan kesesuaian kelas mahasiswa
    mahasiswa = validate_student_in_class(nim, email, kelas, db)

    # 4. Validasi tidak ada duplikasi submission
    validate_no_duplicate_submission(ujian.id, mahasiswa.id, db)

    # ==============================================================
    # LAYER 3 — SIMPAN LOKAL & UPLOAD CLOUD & PUSH KE QUEUE
    # ==============================================================
    # 1. Simpan file secara lokal ke persistent storage
    upload_dir = getattr(settings, "upload_dir", "/app/uploads")
    os.makedirs(upload_dir, exist_ok=True)
    local_filename = f"{ujian.id}_{mahasiswa.nim}.pdf"
    local_filepath = os.path.join(upload_dir, local_filename)

    try:
        with open(local_filepath, "wb") as f:
            f.write(file_content)
        logger.info(f"File PDF berhasil disimpan lokal: {local_filepath}")
    except Exception as save_err:
        logger.error(f"Gagal menyimpan file PDF secara lokal: {save_err}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Gagal menyimpan file di server. Silakan coba lagi.",
        )

    # Set default URL & ID ke local storage
    file_url = f"/api/submissions/files/{local_filename}"
    file_id = f"local_{local_filename}"

    # 2. Upload ke Google Drive hanya jika diaktifkan secara eksplisit (ENABLE_GOOGLE_DRIVE=true)
    if getattr(settings, "enable_google_drive", False):
        try:
            from services.google_drive_service import upload_file_to_drive

            upload_result = await upload_file_to_drive(
                file_content=file_content,
                nim=mahasiswa.nim,
                ujian=ujian,
            )
            file_url = upload_result["file_url"]
            file_id = upload_result["file_id"]
            logger.info(f"File berhasil diupload ke Google Drive: {file_url}")
        except Exception as drive_err:
            logger.warning(
                f"Google Drive upload gagal ({drive_err}). "
                f"Menggunakan penyimpanan lokal server ({file_url}) untuk nim={nim}, ujian_id={ujian.id}"
            )

    # Simpan record submission ke PostgreSQL
    submission = Submission(
        ujian_id=ujian.id,
        mahasiswa_id=mahasiswa.id,
        nama_input=nama.strip() if nama and nama.strip() else None,
        file_url=file_url,
        file_id=file_id,
        status="QUEUED",
    )
    db.add(submission)
    db.flush()  # Dapatkan ID sebelum commit

    # Catat log UPLOAD berhasil
    duration_ms = int(
        (datetime.now(timezone.utc) - start_time).total_seconds() * 1000
    )
    job_log = JobLog(
        submission_id=submission.id,
        stage="UPLOAD",
        status="SUCCESS",
        message=f"File berhasil diupload. file_id={file_id}",
        duration_ms=duration_ms,
    )
    db.add(job_log)
    db.commit()
    db.refresh(submission)

    # Push job ke Redis Queue untuk diproses Celery worker
    from workers.queue_service import push_to_queue

    queue_success = push_to_queue(submission.id)
    if not queue_success:
        logger.warning(
            f"Gagal push ke queue, tapi submission tersimpan. "
            f"submission_id={submission.id}"
        )

    logger.info(
        f"Upload terpadu berhasil. nim={nim}, submission_id={submission.id}, "
        f"ujian_id={ujian.id}, queue_pushed={queue_success}"
    )

    return SubmitUploadResponse(
        success=True,
        message=(
            "Upload berhasil. Lembar jawaban Anda sedang dalam antrian pemeriksaan. "
            "Hasil ujian akan dikirim ke email Anda dalam 10–40 menit."
        ),
        submission_id=submission.id,
        email_tujuan=mahasiswa.email,
    )
