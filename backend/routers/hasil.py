import io
import csv
import logging
import math
from typing import List, Optional
from datetime import datetime, timezone
from decimal import Decimal

from fastapi import APIRouter, Depends, HTTPException, Query, status
from fastapi.responses import StreamingResponse
from sqlalchemy.orm import Session

from database import get_db
from models.admin import Admin
from models.submission import Submission
from models.hasil_penilaian import HasilPenilaian
from models.email_log import EmailLog
from models.ujian import Ujian
from models.mahasiswa import Mahasiswa
from schemas.hasil import (
    HasilPaginatedResponse,
    HasilListResponse,
    HasilDetailResponse,
    OverrideScoreRequest,
)
from services.auth_service import get_current_admin

logger = logging.getLogger(__name__)

router = APIRouter(
    prefix="/api/hasil",
    tags=["Manajemen Hasil Penilaian (Admin)"],
    dependencies=[Depends(get_current_admin)],
)


@router.get(
    "",
    response_model=HasilPaginatedResponse,
    summary="Daftar Hasil",
    description="Mendapatkan daftar seluruh hasil penilaian mahasiswa dengan filter dan paginasi.",
)
def list_hasil(
    page: int = Query(default=1, ge=1),
    size: int = Query(default=20, ge=1, le=100),
    ujian_id: Optional[int] = Query(default=None),
    kelas: Optional[str] = Query(default=None),
    prodi: Optional[str] = Query(default=None),
    sort_by: Optional[str] = Query(default=None),
    sort_order: Optional[str] = Query(default="asc"),
    db: Session = Depends(get_db),
    current_admin: Admin = Depends(get_current_admin),
) -> HasilPaginatedResponse:
    query = db.query(HasilPenilaian).join(HasilPenilaian.submission).join(Submission.mahasiswa).join(Submission.ujian)

    if ujian_id:
        query = query.filter(Submission.ujian_id == ujian_id)
    if kelas:
        query = query.filter(Mahasiswa.kelas == kelas)
    if prodi:
        query = query.filter(Mahasiswa.prodi == prodi)

    # Sorting
    if sort_by:
        order_col = None
        if sort_by == "nim":
            order_col = Mahasiswa.nim
        elif sort_by == "nama":
            order_col = Mahasiswa.nama
        elif sort_by == "ujian":
            order_col = Ujian.nama
        elif sort_by == "total_skor" or sort_by == "predikat":
            order_col = HasilPenilaian.total_skor

        if order_col is not None:
            if sort_order == "desc":
                query = query.order_by(order_col.desc())
            else:
                query = query.order_by(order_col.asc())
    else:
        query = query.order_by(HasilPenilaian.created_at.desc())

    total = query.count()
    offset = (page - 1) * size
    hasil_list = query.offset(offset).limit(size).all()

    items = []
    for h in hasil_list:
        sub = h.submission
        email_status = sub.email_log.status if sub.email_log else None
        items.append(
            HasilListResponse(
                id=h.id,
                submission_id=sub.id,
                nim=sub.mahasiswa.nim,
                nama_mahasiswa=sub.mahasiswa.nama,
                nama_mk=sub.ujian.mata_kuliah.nama,
                nama_ujian=sub.ujian.nama,
                total_skor=h.total_skor,
                is_sementara=h.is_sementara,
                email_status=email_status,
                created_at=h.created_at,
            )
        )

    pages = math.ceil(total / size) if total > 0 else 1

    return HasilPaginatedResponse(
        items=items,
        total=total,
        page=page,
        size=size,
        pages=pages,
    )


@router.get(
    "/export",
    summary="Export Hasil Ujian ke CSV",
    description="Download rekap hasil penilaian mahasiswa dalam format CSV.",
)
def export_hasil_csv(
    ujian_id: int,
    db: Session = Depends(get_db),
    current_admin: Admin = Depends(get_current_admin),
) -> StreamingResponse:
    ujian = db.query(Ujian).filter(Ujian.id == ujian_id).first()
    if not ujian:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Ujian dengan ID {ujian_id} tidak ditemukan.",
        )

    hasil_list = db.query(HasilPenilaian).join(HasilPenilaian.submission).filter(
        Submission.ujian_id == ujian_id
    ).all()

    output = io.StringIO()
    writer = csv.writer(output)

    # Write header
    writer.writerow(["NIM", "Nama Mahasiswa", "Email Kampus", "Nilai Akhir", "Status Nilai", "Status Email"])

    # Write rows
    for h in hasil_list:
        sub = h.submission
        email_status = sub.email_log.status if sub.email_log else "BELUM DIKIRIM"
        status_nilai = "SEMENTARA" if h.is_sementara else "FINAL"
        writer.writerow([
            sub.mahasiswa.nim,
            sub.mahasiswa.nama,
            sub.mahasiswa.email,
            float(h.total_skor) if h.total_skor is not None else 0.0,
            status_nilai,
            email_status
        ])

    output.seek(0)
    filename = f"rekap_nilai_{ujian.nama.replace(' ', '_').lower()}.csv"

    return StreamingResponse(
        io.BytesIO(output.getvalue().encode("utf-8-sig")),
        media_type="text/csv",
        headers={
            "Content-Disposition": f"attachment; filename={filename}"
        },
    )


@router.get(
    "/{submission_id}",
    response_model=HasilDetailResponse,
    summary="Detail Hasil Penilaian",
    description="Mendapatkan detail hasil penilaian per soal berdasarkan ID submission.",
)
def get_hasil_detail(
    submission_id: int,
    db: Session = Depends(get_db),
    current_admin: Admin = Depends(get_current_admin),
) -> HasilDetailResponse:
    h = db.query(HasilPenilaian).filter(HasilPenilaian.submission_id == submission_id).first()
    if not h:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Hasil penilaian tidak ditemukan.",
        )

    sub = h.submission
    email_status = sub.email_log.status if sub.email_log else None

    return HasilDetailResponse(
        id=h.id,
        submission_id=sub.id,
        nim=sub.mahasiswa.nim,
        nama_mahasiswa=sub.mahasiswa.nama,
        nama_mk=sub.ujian.mata_kuliah.nama,
        nama_ujian=sub.ujian.nama,
        file_url=sub.file_url,
        hasil_json=h.hasil_json,
        total_skor=h.total_skor,
        is_sementara=h.is_sementara,
        is_override=h.is_override,
        email_status=email_status,
        confirmed_at=h.confirmed_at,
        ocr_confidence=float(sub.ocr_confidence) if sub.ocr_confidence is not None else None,
    )


@router.patch(
    "/{submission_id}/soal/{soal_nomor}",
    response_model=HasilDetailResponse,
    summary="Override Skor Soal",
    description="Dosen melakukan override nilai manual untuk soal tertentu.",
)
def override_score(
    submission_id: int,
    soal_nomor: int,
    data: OverrideScoreRequest,
    db: Session = Depends(get_db),
    current_admin: Admin = Depends(get_current_admin),
) -> HasilDetailResponse:
    h = db.query(HasilPenilaian).filter(HasilPenilaian.submission_id == submission_id).first()
    if not h:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Hasil penilaian tidak ditemukan.",
        )

    hasil_json = h.hasil_json or {}
    soal_list = hasil_json.get("soal", [])
    
    # Cari soal yang sesuai
    target_soal = None
    for s in soal_list:
        if s.get("nomor") == soal_nomor:
            target_soal = s
            break

    if not target_soal:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Soal nomor {soal_nomor} tidak ditemukan dalam hasil penilaian.",
        )

    # Validasi limit skor maksimal
    skor_maksimal = target_soal.get("skor_maksimal", 100)
    if data.skor > skor_maksimal:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Skor override ({data.skor}) melebihi skor maksimal ({skor_maksimal}).",
        )

    # Update skor
    old_skor = target_soal.get("skor", 0)
    target_soal["skor"] = data.skor
    target_soal["is_override"] = True
    target_soal["skor_original"] = old_skor

    # Rekalkulasi total_skor
    total_skor = sum(float(s.get("skor", 0)) for s in soal_list)
    h.total_skor = Decimal(str(total_skor))
    
    # Update hasil_json
    hasil_json["total_skor"] = total_skor
    hasil_json["soal"] = soal_list
    h.hasil_json = hasil_json

    # Set flags
    h.is_override = True
    
    # Save override history
    override_history = h.override_json or {}
    override_history[str(soal_nomor)] = {
        "old_skor": old_skor,
        "new_skor": data.skor,
        "overridden_at": datetime.now(timezone.utc).isoformat(),
        "by_admin": current_admin.email
    }
    h.override_json = override_history

    db.commit()
    db.refresh(h)
    logger.info(f"Dosen meng-override skor soal {soal_nomor} untuk submission {submission_id} menjadi {data.skor}")
    return get_hasil_detail(submission_id, db, current_admin)
