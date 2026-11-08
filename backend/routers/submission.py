import os
import logging
from typing import List, Optional
from datetime import datetime, timezone

from fastapi import APIRouter, Depends, HTTPException, Query, status
from fastapi.responses import FileResponse
from sqlalchemy.orm import Session
from sqlalchemy import func

from config import get_settings
from database import get_db
from models.admin import Admin
from models.submission import Submission
from models.mahasiswa import Mahasiswa
from models.ujian import Ujian
from models.job_log import JobLog
from models.hasil_penilaian import HasilPenilaian
from models.email_log import EmailLog
from schemas.submission import (
    SubmissionPaginatedResponse,
    SubmissionListResponse,
    SubmissionDetailResponse,
    OCRTextUpdate,
)
from services.auth_service import get_current_admin
from services.email_service import resend_email, get_email_status
from services.google_drive_service import delete_file_from_drive
from workers.tasks import process_ocr_task, process_scoring_task, process_email_task

settings = get_settings()
logger = logging.getLogger(__name__)

files_router = APIRouter(
    prefix="/api/submissions",
    tags=["Submission Files"],
)


@files_router.get(
    "/files/{filename}",
    summary="Download / Preview Berkas Submission PDF",
    description="Menyajikan berkas PDF submission dari penyimpanan lokal sistem.",
)
def get_submission_file(filename: str):
    # Sanitize nama file untuk mencegah path traversal
    safe_filename = os.path.basename(filename)
    if not safe_filename.endswith(".pdf"):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Tipe file tidak valid.",
        )

    upload_dir = getattr(settings, "upload_dir", "/app/uploads")
    file_path = os.path.join(upload_dir, safe_filename)

    if not os.path.isfile(file_path):
        logger.warning(f"Berkas lokal tidak ditemukan: {file_path}")
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Berkas lembar jawaban tidak ditemukan di penyimpanan server.",
        )

    return FileResponse(
        file_path,
        media_type="application/pdf",
        filename=safe_filename,
        headers={
            "Content-Disposition": f'inline; filename="{safe_filename}"',
            "Cache-Control": "public, max-age=3600",
        },
    )


router = APIRouter(
    prefix="/api/submissions",
    tags=["Manajemen Submission Ujian (Admin)"],
    dependencies=[Depends(get_current_admin)],
)


@router.get(
    "",
    response_model=SubmissionPaginatedResponse,
    summary="Daftar Submission",
    description="Mendapatkan daftar seluruh submission mahasiswa dengan filter dan paginasi.",
)
def list_submissions(
    page: int = Query(default=1, ge=1),
    size: int = Query(default=20, ge=1, le=100),
    status: Optional[str] = Query(default=None),
    ujian_id: Optional[int] = Query(default=None),
    db: Session = Depends(get_db),
    current_admin: Admin = Depends(get_current_admin),
) -> SubmissionPaginatedResponse:
    query = db.query(Submission).join(Submission.mahasiswa).join(Submission.ujian)

    if status:
        status_list = [s.strip() for s in status.split(",")]
        query = query.filter(Submission.status.in_(status_list))
    if ujian_id:
        query = query.filter(Submission.ujian_id == ujian_id)

    total = query.count()
    offset = (page - 1) * size
    submissions = query.order_by(Submission.created_at.desc()).offset(offset).limit(size).all()

    items = []
    for s in submissions:
        # Get duration from latest job log or sum
        duration = db.query(func.sum(JobLog.duration_ms)).filter(JobLog.submission_id == s.id).scalar() or 0
        items.append(
            SubmissionListResponse(
                id=s.id,
                nim=s.mahasiswa.nim,
                nama_mahasiswa=s.mahasiswa.nama,
                nama_mk=s.ujian.mata_kuliah.nama,
                nama_ujian=s.ujian.nama,
                status=s.status,
                created_at=s.created_at,
                ocr_confidence=s.ocr_confidence,
                duration_ms=int(duration),
            )
        )

    import math
    pages = math.ceil(total / size) if total > 0 else 1

    return SubmissionPaginatedResponse(
        items=items,
        total=total,
        page=page,
        size=size,
        pages=pages,
    )


@router.get(
    "/{id}",
    response_model=SubmissionDetailResponse,
    summary="Detail Submission",
    description="Mendapatkan data lengkap submission beserta hasil OCR dan scoring.",
)
def get_submission(
    id: int,
    db: Session = Depends(get_db),
    current_admin: Admin = Depends(get_current_admin),
) -> SubmissionDetailResponse:
    s = db.query(Submission).filter(Submission.id == id).first()
    if not s:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Submission dengan ID {id} tidak ditemukan.",
        )

    email_status_val = None
    if s.email_log:
        email_status_val = s.email_log.status

    return SubmissionDetailResponse(
        id=s.id,
        status=s.status,
        nama_mahasiswa=s.mahasiswa.nama,
        nim=s.mahasiswa.nim,
        nama_mk=s.ujian.mata_kuliah.nama,
        nama_ujian=s.ujian.nama,
        ocr_text=s.ocr_text,
        ocr_confidence=s.ocr_confidence,
        file_url=s.file_url,
        hasil_json=s.hasil_penilaian.hasil_json if s.hasil_penilaian else None,
        email_status=email_status_val,
    )


@router.post(
    "/{id}/retry-ocr",
    summary="Retry OCR",
    description="Memicu ulang task antrian OCR asinkron untuk berkas PDF.",
)
def retry_ocr(
    id: int,
    db: Session = Depends(get_db),
    current_admin: Admin = Depends(get_current_admin),
) -> dict:
    s = db.query(Submission).filter(Submission.id == id).first()
    if not s:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Submission tidak ditemukan.",
        )

    s.status = "QUEUED"
    s.updated_at = datetime.now(timezone.utc)
    db.commit()

    # Trigger Celery OCR task
    process_ocr_task.delay(id)
    logger.info(f"Manual retry OCR triggered untuk submission {id}")
    return {"message": "Task OCR berhasil diantrikan."}


@router.patch(
    "/{id}/ocr-text",
    response_model=SubmissionDetailResponse,
    summary="Update Teks OCR",
    description="Memperbarui teks hasil OCR lembar jawaban secara manual.",
)
def update_ocr_text(
    id: int,
    data: OCRTextUpdate,
    db: Session = Depends(get_db),
    current_admin: Admin = Depends(get_current_admin),
) -> SubmissionDetailResponse:
    s = db.query(Submission).filter(Submission.id == id).first()
    if not s:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Submission tidak ditemukan.",
        )

    s.ocr_text = data.ocr_text
    s.updated_at = datetime.now(timezone.utc)
    db.commit()
    logger.info(f"Teks OCR untuk submission {id} berhasil diupdate manual.")
    return get_submission(id, db, current_admin)


@router.post(
    "/{id}/approve-scoring",
    summary="Approve OCR & Kirim Ke Scoring",
    description="Dosen menyetujui teks OCR yang telah diedit/diperbaiki dan melanjutkan ke proses scoring AI.",
)
def approve_and_score(
    id: int,
    db: Session = Depends(get_db),
    current_admin: Admin = Depends(get_current_admin),
) -> dict:
    s = db.query(Submission).filter(Submission.id == id).first()
    if not s:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Submission tidak ditemukan.",
        )

    s.status = "PROCESSING"
    s.updated_at = datetime.now(timezone.utc)
    db.commit()

    # Trigger Celery scoring task
    process_scoring_task.delay(id)
    logger.info(f"Approve OCR & Scoring triggered untuk submission {id}")
    return {"message": "Teks OCR disetujui. Scoring AI sedang diproses."}


@router.post(
    "/{id}/confirm-send-email",
    summary="Konfirmasi dan Kirim Email",
    description="Dosen mengkonfirmasi nilai dan memicu pengiriman email hasil penilaian final ke mahasiswa.",
)
def confirm_and_send_email(
    id: int,
    db: Session = Depends(get_db),
    current_admin: Admin = Depends(get_current_admin),
) -> dict:
    s = db.query(Submission).filter(Submission.id == id).first()
    if not s:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Submission tidak ditemukan.",
        )

    if not s.hasil_penilaian:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Hasil penilaian belum dibuat. Lakukan scoring terlebih dahulu.",
        )

    # 1. Konfirmasi hasil penilaian
    s.hasil_penilaian.is_sementara = False
    s.hasil_penilaian.confirmed_at = datetime.now(timezone.utc)
    
    # 2. Update status submission
    s.status = "DONE"
    s.updated_at = datetime.now(timezone.utc)
    db.commit()

    # 3. Trigger email task
    process_email_task.delay(id)
    logger.info(f"Email konfirmasi dikirim ke mahasiswa untuk submission {id}")
    return {"message": "Hasil dikonfirmasi. Pengiriman email diantrikan."}


@router.post(
    "/{id}/mark-failed",
    summary="Tandai Gagal",
    description="Tolak submission dan tandai sebagai GAGAL.",
)
def mark_failed(
    id: int,
    db: Session = Depends(get_db),
    current_admin: Admin = Depends(get_current_admin),
) -> dict:
    s = db.query(Submission).filter(Submission.id == id).first()
    if not s:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Submission tidak ditemukan.",
        )

    s.status = "FAILED"
    s.updated_at = datetime.now(timezone.utc)
    db.commit()
    logger.info(f"Submission {id} ditandai GAGAL manual.")
    return {"message": "Submission ditandai sebagai gagal."}


@router.post(
    "/{id}/resend-email",
    summary="Kirim Ulang Email",
    description="Mengirim ulang laporan nilai ke mahasiswa.",
)
def trigger_resend_email(
    id: int,
    db: Session = Depends(get_db),
    current_admin: Admin = Depends(get_current_admin),
) -> dict:
    s = db.query(Submission).filter(Submission.id == id).first()
    if not s:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Submission dengan ID {id} tidak ditemukan.",
        )

    try:
        # Call service method directly
        res = resend_email(submission_id=id, db=db)
        return {"success": True, "message": "Email berhasil dikirim ulang.", "detail": res}
    except Exception as e:
        logger.error(f"Gagal mengirim ulang email submission {id}: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Gagal mengirim email: {str(e)}",
        )


@router.delete(
    "/{id}/reset",
    summary="Reset Submission",
    description="Menghapus data submission, hasil penilaian, log terkait, dan berkas di Google Drive agar mahasiswa bisa mengunggah ulang.",
)
async def reset_submission(
    id: int,
    db: Session = Depends(get_db),
    current_admin: Admin = Depends(get_current_admin),
) -> dict:
    s = db.query(Submission).filter(Submission.id == id).first()
    if not s:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Submission tidak ditemukan.",
        )

    # 1. Hapus berkas di Google Drive jika ada file_id
    if s.file_id:
        logger.info(f"Menghapus berkas Drive file_id={s.file_id} untuk reset submission id={id}")
        await delete_file_from_drive(s.file_id)

    # 2. Hapus secara eksplisit anak-anak untuk mencegah violation constraint di ORM
    try:
        if s.email_log:
            db.delete(s.email_log)
        if s.hasil_penilaian:
            db.delete(s.hasil_penilaian)
        for log in s.token_usage_logs:
            db.delete(log)
        
        db.delete(s)
        db.commit()
        logger.info(f"Submission id={id} berhasil di-reset oleh admin.")
        return {
            "success": True,
            "message": "Submission berhasil di-reset. Mahasiswa sekarang dapat mengunggah kembali lembar jawabannya.",
        }
    except Exception as e:
        db.rollback()
        logger.error(f"Gagal me-reset submission id={id}: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Gagal me-reset submission: {str(e)}",
        )
