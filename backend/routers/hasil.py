import io
import csv
import copy
import logging
import math
from typing import List, Optional
from datetime import datetime, timezone
from decimal import Decimal

import openpyxl
from openpyxl.styles import Font, Alignment, PatternFill, Border, Side
from openpyxl.utils import get_column_letter

from fastapi import APIRouter, Depends, HTTPException, Query, status
from fastapi.responses import StreamingResponse
from sqlalchemy.orm import Session
from sqlalchemy.orm.attributes import flag_modified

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
    BulkOverrideScoreRequest,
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
        elif sort_by == "ocr_confidence":
            order_col = Submission.ocr_confidence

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
                ocr_confidence=float(sub.ocr_confidence) if sub.ocr_confidence is not None else None,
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
    "/export-excel",
    summary="Export Hasil Ujian ke Excel (.xlsx)",
    description="Download rekap hasil penilaian mahasiswa dalam format Excel .xlsx lengkap dengan format akademik.",
)
def export_hasil_excel(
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

    hasil_list = (
        db.query(HasilPenilaian)
        .join(HasilPenilaian.submission)
        .join(Submission.mahasiswa)
        .filter(Submission.ujian_id == ujian_id)
        .order_by(Mahasiswa.nim.asc())
        .all()
    )

    wb = openpyxl.Workbook()
    ws = wb.active
    ws.title = "Rekap Nilai"
    ws.views.sheetView[0].showGridLines = True

    # Typography & Colors (Clean University Blue palette)
    font_title = Font(name="Calibri", size=15, bold=True, color="1E3A8A")
    font_subtitle = Font(name="Calibri", size=10, italic=True, color="4B5563")
    font_meta_label = Font(name="Calibri", size=10, bold=True, color="374151")
    font_meta_val = Font(name="Calibri", size=10, color="111827")
    font_header = Font(name="Calibri", size=10, bold=True, color="FFFFFF")
    font_row = Font(name="Calibri", size=10, color="1F2937")
    font_row_bold = Font(name="Calibri", size=10, bold=True, color="1F2937")

    fill_header = PatternFill(start_color="1E40AF", end_color="1E40AF", fill_type="solid")
    fill_alt = PatternFill(start_color="F8FAFC", end_color="F8FAFC", fill_type="solid")
    fill_white = PatternFill(start_color="FFFFFF", end_color="FFFFFF", fill_type="solid")
    fill_summary = PatternFill(start_color="EFF6FF", end_color="EFF6FF", fill_type="solid")

    thin_border_side = Side(border_style="thin", color="CBD5E1")
    border_cell = Border(
        left=thin_border_side,
        right=thin_border_side,
        top=thin_border_side,
        bottom=thin_border_side,
    )

    align_center = Alignment(horizontal="center", vertical="center")
    align_left = Alignment(horizontal="left", vertical="center")
    align_right = Alignment(horizontal="right", vertical="center")

    # Document Header
    ws["A1"] = "REKAPITULASI HASIL PENILAIAN UJIAN"
    ws["A1"].font = font_title
    ws["A2"] = "AI Exam Assessment System — Universitas Kuningan"
    ws["A2"].font = font_subtitle

    # Metadata
    mk_nama = f"{ujian.mata_kuliah.nama} ({ujian.mata_kuliah.kode})" if ujian.mata_kuliah.kode else ujian.mata_kuliah.nama
    dosen_nama = ujian.mata_kuliah.dosen_pengampu or current_admin.nama or "Dosen Pengampu"
    now_str = datetime.now().strftime("%d %B %Y, %H:%M WIB")

    ws["A4"] = "Mata Kuliah:"
    ws["A4"].font = font_meta_label
    ws["B4"] = mk_nama
    ws["B4"].font = font_meta_val

    ws["E4"] = "Tanggal Cetak:"
    ws["E4"].font = font_meta_label
    ws["F4"] = now_str
    ws["F4"].font = font_meta_val

    ws["A5"] = "Nama Ujian:"
    ws["A5"].font = font_meta_label
    ws["B5"] = ujian.nama
    ws["B5"].font = font_meta_val

    ws["E5"] = "Dosen Pengampu:"
    ws["E5"].font = font_meta_label
    ws["F5"] = dosen_nama
    ws["F5"].font = font_meta_val

    ws["A6"] = "Kelas / Semester:"
    ws["A6"].font = font_meta_label
    ws["B6"] = f"{ujian.kelas or '-'} / {ujian.mata_kuliah.semester or '-'} ({ujian.mata_kuliah.tahun_akademik or '-'})"
    ws["B6"].font = font_meta_val

    ws["E6"] = "Total Peserta:"
    ws["E6"].font = font_meta_label
    ws["F6"] = f"{len(hasil_list)} Mahasiswa"
    ws["F6"].font = font_meta_val

    # Table columns
    headers = [
        ("No", align_center, 6),
        ("NIM", align_center, 15),
        ("Nama Mahasiswa", align_left, 28),
        ("Program Studi", align_center, 20),
        ("Kelas", align_center, 10),
        ("Email Kampus", align_left, 28),
        ("Total Skor", align_right, 13),
        ("Nilai Akhir", align_right, 13),
        ("Predikat", align_center, 12),
        ("Status Nilai", align_center, 14),
        ("Status Email", align_center, 15),
    ]

    header_row = 8
    for col_idx, (h_title, h_align, col_w) in enumerate(headers, start=1):
        cell = ws.cell(row=header_row, column=col_idx, value=h_title)
        cell.font = font_header
        cell.fill = fill_header
        cell.alignment = h_align
        cell.border = border_cell
        col_letter = get_column_letter(col_idx)
        ws.column_dimensions[col_letter].width = col_w

    ws.row_dimensions[header_row].height = 25

    def calc_predikat(nilai: float) -> str:
        if nilai >= 81.0: return "A"
        if nilai >= 75.0: return "AB"
        if nilai >= 69.0: return "B"
        if nilai >= 63.0: return "BC"
        if nilai >= 57.0: return "C"
        if nilai >= 51.0: return "CD"
        if nilai >= 45.0: return "D"
        return "E"

    current_row = header_row + 1
    scores = []

    for idx, h in enumerate(hasil_list, start=1):
        sub = h.submission
        mhs = sub.mahasiswa
        skor = float(h.total_skor) if h.total_skor is not None else 0.0
        scores.append(skor)

        total_maks = 100.0
        if h.hasil_json and isinstance(h.hasil_json, dict):
            total_maks = float(h.hasil_json.get("total_skor_maksimal") or 100.0)

        nilai_akhir = round((skor / total_maks) * 100, 2) if total_maks > 0 else skor
        predikat = calc_predikat(nilai_akhir)
        status_nilai = "Sementara" if h.is_sementara else "Final"
        email_status = sub.email_log.status if sub.email_log else "Belum Dikirim"

        row_fill = fill_alt if idx % 2 == 0 else fill_white

        row_data = [
            (idx, align_center, font_row),
            (mhs.nim, align_center, font_row),
            (mhs.nama, align_left, font_row_bold),
            (mhs.prodi or "-", align_center, font_row),
            (mhs.kelas or "-", align_center, font_row),
            (mhs.email, align_left, font_row),
            (skor, align_right, font_row),
            (nilai_akhir, align_right, font_row_bold),
            (predikat, align_center, font_row_bold),
            (status_nilai, align_center, font_row),
            (email_status, align_center, font_row),
        ]

        ws.row_dimensions[current_row].height = 20
        for col_idx, (val, cell_align, cell_font) in enumerate(row_data, start=1):
            cell = ws.cell(row=current_row, column=col_idx, value=val)
            cell.font = cell_font
            cell.alignment = cell_align
            cell.fill = row_fill
            cell.border = border_cell

        current_row += 1

    # Summary Statistics
    if scores:
        current_row += 1
        ws.merge_cells(start_row=current_row, start_column=1, end_row=current_row, end_column=6)
        sum_label = ws.cell(row=current_row, column=1, value="STATISTIK KELAS:")
        sum_label.font = font_meta_label
        sum_label.alignment = align_right
        sum_label.fill = fill_summary

        avg_score = round(sum(scores) / len(scores), 2)
        max_score = round(max(scores), 2)
        min_score = round(min(scores), 2)

        avg_cell = ws.cell(row=current_row, column=7, value=f"Rata-rata: {avg_score}")
        avg_cell.font = font_row_bold
        avg_cell.fill = fill_summary
        avg_cell.border = border_cell

        stat_cell = ws.cell(row=current_row, column=8, value=f"Tertinggi: {max_score} | Terendah: {min_score}")
        stat_cell.font = font_row
        stat_cell.fill = fill_summary
        stat_cell.border = border_cell

    # Signature Block
    current_row += 3
    sig_date = datetime.now().strftime("%d %B %Y")
    ws.cell(row=current_row, column=8, value=f"Kuningan, {sig_date}").font = font_row
    current_row += 1
    ws.cell(row=current_row, column=8, value="Dosen Pengampu Mata Kuliah,").font = font_row
    current_row += 4
    ws.cell(row=current_row, column=8, value=f"( {dosen_nama} )").font = font_row_bold

    # Output to BytesIO
    output = io.BytesIO()
    wb.save(output)
    output.seek(0)

    clean_nama = "".join(c if c.isalnum() or c in ("-", "_") else "_" for c in ujian.nama)
    filename = f"rekap_nilai_{clean_nama}.xlsx"

    return StreamingResponse(
        output,
        media_type="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        headers={"Content-Disposition": f"attachment; filename={filename}"},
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
    h.hasil_json = copy.deepcopy(hasil_json)
    flag_modified(h, "hasil_json")

    # Set flags
    h.is_override = True
    
    # Save override history
    override_history = copy.deepcopy(h.override_json or {})
    override_history[str(soal_nomor)] = {
        "old_skor": old_skor,
        "new_skor": data.skor,
        "overridden_at": datetime.now(timezone.utc).isoformat(),
        "by_admin": current_admin.email
    }
    h.override_json = override_history
    flag_modified(h, "override_json")

    db.commit()
    db.refresh(h)
    logger.info(f"Dosen meng-override skor soal {soal_nomor} untuk submission {submission_id} menjadi {data.skor}")
    return get_hasil_detail(submission_id, db, current_admin)


@router.put(
    "/{submission_id}/scores",
    response_model=HasilDetailResponse,
    summary="Simpan perubahan nilai seluruh soal sekaligus",
)
def bulk_override_scores(
    submission_id: int,
    data: BulkOverrideScoreRequest,
    db: Session = Depends(get_db),
    current_admin: Admin = Depends(get_current_admin),
) -> HasilDetailResponse:
    h = db.query(HasilPenilaian).filter(HasilPenilaian.submission_id == submission_id).first()
    if not h:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Hasil penilaian tidak ditemukan.",
        )

    hasil_json = copy.deepcopy(h.hasil_json or {})
    soal_list = hasil_json.get("soal", [])
    override_history = copy.deepcopy(h.override_json or {})
    score_map = {item.nomor: item.skor for item in data.soal}

    for s in soal_list:
        nomor = s.get("nomor")
        if nomor in score_map:
            new_skor = float(score_map[nomor])
            skor_maksimal = float(s.get("skor_maksimal", 100))
            if new_skor > skor_maksimal:
                raise HTTPException(
                    status_code=status.HTTP_400_BAD_REQUEST,
                    detail=f"Skor soal nomor {nomor} ({new_skor}) melebihi skor maksimal ({skor_maksimal}).",
                )
            old_skor = float(s.get("skor", 0))
            if new_skor != old_skor:
                if "skor_original" not in s:
                    s["skor_original"] = old_skor
                s["skor"] = int(new_skor) if new_skor.is_integer() else round(new_skor, 2)
                s["is_override"] = True
                override_history[str(nomor)] = {
                    "old_skor": old_skor,
                    "new_skor": s["skor"],
                    "overridden_at": datetime.now(timezone.utc).isoformat(),
                    "by_admin": current_admin.email,
                }

    total_skor = sum(float(s.get("skor", 0)) for s in soal_list)
    total_skor_clean = int(total_skor) if total_skor.is_integer() else round(total_skor, 2)
    h.total_skor = Decimal(str(total_skor_clean))

    hasil_json["total_skor"] = total_skor_clean
    hasil_json["soal"] = soal_list
    h.hasil_json = hasil_json
    h.override_json = override_history
    h.is_override = True

    flag_modified(h, "hasil_json")
    flag_modified(h, "override_json")

    db.commit()
    db.refresh(h)
    logger.info(f"Dosen menyimpan perubahan nilai submission {submission_id} dengan total skor {total_skor_clean}")
    return get_hasil_detail(submission_id, db, current_admin)
