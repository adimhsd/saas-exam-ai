"""
routers/mahasiswa.py — Endpoint manajemen data mahasiswa (Admin only)
AI Exam Assessment System

Semua endpoint di sini memerlukan JWT authentication.
Digunakan dosen untuk mengelola daftar mahasiswa per ujian.

Endpoint:
- POST   /api/mahasiswa/import  : Import daftar mahasiswa dari CSV
- GET    /api/mahasiswa          : Daftar semua mahasiswa (dengan paginasi)
- GET    /api/mahasiswa/export   : Export daftar mahasiswa ke CSV
- GET    /api/mahasiswa/{id}     : Detail satu mahasiswa
- PUT    /api/mahasiswa/{id}     : Update data mahasiswa
- DELETE /api/mahasiswa/{id}     : Hapus data mahasiswa
"""

import csv
import io
import logging
import re
import math
from typing import Optional

from fastapi import APIRouter, Depends, File, HTTPException, Query, UploadFile, status
from fastapi.responses import StreamingResponse
from sqlalchemy.orm import Session
from sqlalchemy.exc import IntegrityError

from database import get_db
from models.admin import Admin
from models.mahasiswa import Mahasiswa
from schemas.mahasiswa import (
    ImportCSVResult,
    MahasiswaCreate,
    MahasiswaPaginatedResponse,
    MahasiswaResponse,
    MahasiswaUpdate,
)
from services.auth_service import get_current_admin

logger = logging.getLogger(__name__)

router = APIRouter(
    prefix="/api/mahasiswa",
    tags=["Manajemen Mahasiswa (Admin)"],
    dependencies=[Depends(get_current_admin)],  # Semua endpoint butuh JWT
)


@router.get(
    "/template",
    summary="Download Template Excel Import Mahasiswa",
    description="Download file template Excel (.xlsx) untuk import data mahasiswa.",
)
def download_template_excel(
    current_admin: Admin = Depends(get_current_admin),
) -> StreamingResponse:
    """
    Generate dan download file template Excel (.xlsx) dengan header
    nim, nama, email, kelas, prodi beserta contoh pengisian.
    """
    from openpyxl import Workbook
    from openpyxl.styles import Font, PatternFill, Alignment, Border, Side

    wb = Workbook()
    ws = wb.active
    ws.title = "Data Mahasiswa"

    headers = ["nim", "nama", "email", "kelas", "prodi"]
    ws.append(headers)

    # Styling header
    header_fill = PatternFill(start_color="1E40AF", end_color="1E40AF", fill_type="solid")
    header_font = Font(bold=True, color="FFFFFF", size=11)
    thin_border = Border(
        left=Side(style="thin", color="CBD5E1"),
        right=Side(style="thin", color="CBD5E1"),
        top=Side(style="thin", color="CBD5E1"),
        bottom=Side(style="thin", color="CBD5E1"),
    )

    for col_idx in range(1, len(headers) + 1):
        cell = ws.cell(row=1, column=col_idx)
        cell.fill = header_fill
        cell.font = header_font
        cell.alignment = Alignment(horizontal="center", vertical="center")
        cell.border = thin_border

    # Contoh baris data (panduan format)
    sample_rows = [
        ["20240810001", "Budi Santoso", "20240810001@uniku.ac.id", "Manaj-03", "Manajemen"],
        ["20240810002", "Siti Rahmawati", "20240810002@uniku.ac.id", "Manaj-03", "Manajemen"],
    ]
    for r_idx, row_vals in enumerate(sample_rows, start=2):
        ws.append(row_vals)
        for c_idx in range(1, len(headers) + 1):
            c = ws.cell(row=r_idx, column=c_idx)
            c.border = thin_border
            if c_idx == 1:
                c.number_format = "@"  # Format teks agar NIM tidak berubah jadi notasi ilmiah

    # Lebar kolom proporsional
    col_widths = {"A": 18, "B": 28, "C": 32, "D": 16, "E": 24}
    for col_letter, width in col_widths.items():
        ws.column_dimensions[col_letter].width = width

    buf = io.BytesIO()
    wb.save(buf)
    buf.seek(0)

    return StreamingResponse(
        buf,
        media_type="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        headers={
            "Content-Disposition": 'attachment; filename="template_import_mahasiswa.xlsx"'
        },
    )


@router.post(
    "/import",
    response_model=ImportCSVResult,
    summary="Import Mahasiswa dari Excel / CSV",
    description="Import daftar mahasiswa dari file Excel (.xlsx) atau CSV (.csv). Format kolom: nim,nama,email,kelas,prodi",
)
async def import_csv(
    file: UploadFile = File(..., description="File Excel (.xlsx) atau CSV (.csv) dengan header: nim,nama,email,kelas,prodi"),
    db: Session = Depends(get_db),
    current_admin: Admin = Depends(get_current_admin),
) -> ImportCSVResult:
    """
    Import daftar mahasiswa dari file Excel (.xlsx) atau CSV (.csv).
    """
    filename_lower = (file.filename or "").lower()
    if not (filename_lower.endswith(".csv") or filename_lower.endswith(".xlsx")):
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_CONTENT,
            detail="File harus berformat Excel (.xlsx) atau CSV (.csv).",
        )

    content = await file.read()
    required_columns = {"nim", "nama", "email"}
    rows_to_process: list[dict[str, str]] = []

    if filename_lower.endswith(".xlsx"):
        try:
            from openpyxl import load_workbook

            wb = load_workbook(io.BytesIO(content), data_only=True)
            ws = wb.active
            all_rows = list(ws.iter_rows(values_only=True))
            if not all_rows:
                raise HTTPException(
                    status_code=status.HTTP_422_UNPROCESSABLE_CONTENT,
                    detail="File Excel kosong atau tidak memiliki header.",
                )
            raw_headers = [str(h).strip().lower() if h is not None else "" for h in all_rows[0]]
            missing_columns = required_columns - set(raw_headers)
            if missing_columns:
                raise HTTPException(
                    status_code=status.HTTP_422_UNPROCESSABLE_CONTENT,
                    detail=f"Kolom wajib tidak ditemukan: {', '.join(missing_columns)}. "
                           f"Header harus memuat: nim, nama, email",
                )
            for raw_row in all_rows[1:]:
                if not raw_row or all(cell is None or str(cell).strip() == "" for cell in raw_row):
                    continue
                row_dict: dict[str, str] = {}
                for idx, key in enumerate(raw_headers):
                    if not key:
                        continue
                    val = raw_row[idx] if idx < len(raw_row) else None
                    if isinstance(val, float) and val.is_integer():
                        val_str = str(int(val))
                    else:
                        val_str = "" if val is None else str(val).strip()
                    row_dict[key] = val_str
                rows_to_process.append(row_dict)
        except HTTPException:
            raise
        except Exception as e:
            raise HTTPException(
                status_code=status.HTTP_422_UNPROCESSABLE_CONTENT,
                detail=f"Gagal membaca file Excel (.xlsx): {str(e)}",
            )
    else:
        try:
            text = content.decode("utf-8-sig")
        except UnicodeDecodeError:
            raise HTTPException(
                status_code=status.HTTP_422_UNPROCESSABLE_CONTENT,
                detail="File CSV harus berformat UTF-8. Simpan ulang file dengan encoding UTF-8 atau gunakan Template Excel (.xlsx).",
            )
        reader = csv.DictReader(io.StringIO(text))
        if not reader.fieldnames:
            raise HTTPException(
                status_code=status.HTTP_422_UNPROCESSABLE_CONTENT,
                detail="File CSV kosong atau tidak memiliki header.",
            )
        actual_columns = {col.strip().lower() for col in reader.fieldnames}
        missing_columns = required_columns - actual_columns
        if missing_columns:
            raise HTTPException(
                status_code=status.HTTP_422_UNPROCESSABLE_CONTENT,
                detail=f"Kolom wajib tidak ditemukan: {', '.join(missing_columns)}. "
                       f"Header CSV harus: nim,nama,email",
            )
        for r in reader:
            rows_to_process.append({(k or "").strip().lower(): (v or "").strip() for k, v in r.items()})

    # Proses setiap baris
    berhasil = 0
    diperbarui = 0
    gagal = 0
    errors = []

    for row_num, row in enumerate(rows_to_process, start=2):  # Mulai dari baris 2 (setelah header)
        try:
            nim = row.get("nim", "").strip()
            nama = row.get("nama", "").strip()
            email = row.get("email", "").strip().lower()
            kelas = row.get("kelas", "").strip() or None
            prodi = row.get("prodi", "").strip() or None

            # Validasi field tidak kosong
            if not nim or not nama or not email:
                raise ValueError(f"Baris {row_num}: NIM, nama, atau email tidak boleh kosong.")

            # Validasi panjang field
            if len(nim) > 20:
                raise ValueError(f"Baris {row_num}: NIM melebihi 20 karakter.")
            if len(nama) > 100:
                raise ValueError(f"Baris {row_num}: Nama melebihi 100 karakter.")
            if len(email) > 100:
                raise ValueError(f"Baris {row_num}: Email melebihi 100 karakter.")
            if kelas and len(kelas) > 50:
                raise ValueError(f"Baris {row_num}: Kelas melebihi 50 karakter.")
            if prodi and len(prodi) > 100:
                raise ValueError(f"Baris {row_num}: Prodi melebihi 100 karakter.")

            # Validasi format email (minimal)
            if "@" not in email or "." not in email:
                raise ValueError(f"Baris {row_num}: Format email tidak valid: {email}")

            # Validasi format email dasar
            _email_re = re.compile(r"^[^@\s]+@[^@\s]+\.[^@\s]+$")
            if not _email_re.match(email):
                raise ValueError(f"Baris {row_num}: Format email tidak valid: {email}")

            # Upsert: cek apakah NIM sudah ada
            existing = db.query(Mahasiswa).filter(Mahasiswa.nim == nim).first()

            if existing:
                # Update data yang sudah ada
                existing.nama = nama
                existing.email = email
                existing.kelas = kelas
                existing.prodi = prodi
                diperbarui += 1
            else:
                # Insert mahasiswa baru
                mahasiswa = Mahasiswa(nim=nim, nama=nama, email=email, kelas=kelas, prodi=prodi)
                db.add(mahasiswa)
                berhasil += 1

        except ValueError as e:
            gagal += 1
            errors.append({"baris": row_num, "error": str(e)})
        except Exception as e:
            gagal += 1
            errors.append({"baris": row_num, "error": f"Error tidak terduga: {str(e)}"})

    # Commit semua perubahan
    try:
        db.commit()
    except IntegrityError as e:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_CONTENT,
            detail=f"Terdapat data duplikat (email) dalam CSV: {str(e)}",
        )

    total_rows = berhasil + diperbarui + gagal
    logger.info(
        f"Import CSV selesai. total={total_rows}, "
        f"berhasil={berhasil}, diperbarui={diperbarui}, gagal={gagal}"
    )

    return ImportCSVResult(
        total_rows=total_rows,
        berhasil=berhasil,
        diperbarui=diperbarui,
        gagal=gagal,
        errors=errors,
        message=(
            f"Import selesai. {berhasil} mahasiswa ditambahkan, "
            f"{diperbarui} diperbarui, {gagal} gagal."
        ),
    )


@router.post(
    "",
    response_model=MahasiswaResponse,
    summary="Tambah Mahasiswa Baru",
    description="Menambahkan data satu mahasiswa baru secara manual.",
)
def create_mahasiswa(
    data: MahasiswaCreate,
    db: Session = Depends(get_db),
    current_admin: Admin = Depends(get_current_admin),
) -> MahasiswaResponse:
    # 1. Cek apakah NIM atau email sudah digunakan
    existing_nim = db.query(Mahasiswa).filter(Mahasiswa.nim == data.nim).first()
    if existing_nim:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Mahasiswa dengan NIM '{data.nim}' sudah terdaftar.",
        )
        
    existing_email = db.query(Mahasiswa).filter(Mahasiswa.email == data.email).first()
    if existing_email:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Mahasiswa dengan email '{data.email}' sudah terdaftar.",
        )

    # 2. Buat objek baru
    mahasiswa = Mahasiswa(
        nim=data.nim.strip(),
        nama=data.nama.strip(),
        email=data.email.strip().lower(),
        kelas=data.kelas.strip() if data.kelas else None,
        prodi=data.prodi.strip() if data.prodi else None,
    )
    db.add(mahasiswa)
    try:
        db.commit()
        db.refresh(mahasiswa)
        logger.info(f"Mahasiswa manual berhasil dibuat: {mahasiswa.nim} - {mahasiswa.nama}")
        return mahasiswa
    except IntegrityError:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Gagal menyimpan data mahasiswa. NIM atau email mungkin duplikat.",
        )


@router.get(
    "/kelas-list",
    response_model=list[str],
    summary="Daftar Kelas Mahasiswa",
    description="Mendapatkan daftar nilai kelas yang unik dari data mahasiswa.",
)
def list_kelas(
    db: Session = Depends(get_db),
) -> list[str]:
    """
    Mengambil semua nilai kelas yang ada di tabel mahasiswa (unik, terurut).
    Digunakan untuk mengisi opsi pilihan kelas saat membuat ujian.
    """
    rows = (
        db.query(Mahasiswa.kelas)
        .filter(Mahasiswa.kelas.isnot(None), Mahasiswa.kelas != "")
        .distinct()
        .order_by(Mahasiswa.kelas)
        .all()
    )
    return [r[0] for r in rows]


@router.get(
    "/prodi-list",
    response_model=list[str],
    summary="Daftar Program Studi Mahasiswa",
    description="Mendapatkan daftar program studi yang unik dari data mahasiswa.",
)
def list_prodi(
    db: Session = Depends(get_db),
) -> list[str]:
    """
    Mengambil semua program studi yang ada di tabel mahasiswa (unik, terurut).
    """
    rows = (
        db.query(Mahasiswa.prodi)
        .filter(Mahasiswa.prodi.isnot(None), Mahasiswa.prodi != "")
        .distinct()
        .order_by(Mahasiswa.prodi)
        .all()
    )
    return [r[0] for r in rows]


@router.get(
    "",
    response_model=MahasiswaPaginatedResponse,
    summary="Daftar Mahasiswa",
    description="Mendapatkan daftar semua mahasiswa dengan paginasi.",
)
def list_mahasiswa(
    page: int = Query(default=1, ge=1, description="Nomor halaman"),
    size: int = Query(default=20, ge=1, le=100, description="Jumlah item per halaman"),
    search: Optional[str] = Query(default=None, description="Cari berdasarkan NIM, nama, kelas, atau prodi"),
    kelas: Optional[str] = Query(default=None, description="Filter berdasarkan kelas"),
    prodi: Optional[str] = Query(default=None, description="Filter berdasarkan program studi"),
    sort_by: Optional[str] = Query(default="nim", description="Urutkan berdasarkan kolom (nim, nama, email, kelas, prodi)"),
    sort_order: Optional[str] = Query(default="asc", description="Arah pengurutan (asc, desc)"),
    db: Session = Depends(get_db),
) -> MahasiswaPaginatedResponse:
    """
    Mengambil daftar mahasiswa dengan paginasi dan opsional pencarian.
    """
    query = db.query(Mahasiswa)

    # Filter pencarian global berdasarkan NIM, nama, kelas, atau prodi
    if search:
        search_term = f"%{search}%"
        query = query.filter(
            (Mahasiswa.nim.ilike(search_term)) |
            (Mahasiswa.nama.ilike(search_term)) |
            (Mahasiswa.kelas.ilike(search_term)) |
            (Mahasiswa.prodi.ilike(search_term))
        )

    # Filter spesifik untuk kelas
    if kelas:
        query = query.filter(Mahasiswa.kelas.ilike(f"%{kelas}%"))

    # Filter spesifik untuk prodi
    if prodi:
        query = query.filter(Mahasiswa.prodi.ilike(f"%{prodi}%"))

    # Hitung total sebelum paginasi
    total = query.count()

    # Terapkan sorting
    sort_column = Mahasiswa.nim
    if sort_by == "nama":
        sort_column = Mahasiswa.nama
    elif sort_by == "email":
        sort_column = Mahasiswa.email
    elif sort_by == "kelas":
        sort_column = Mahasiswa.kelas
    elif sort_by == "prodi":
        sort_column = Mahasiswa.prodi

    if sort_order == "desc":
        query = query.order_by(sort_column.desc())
    else:
        query = query.order_by(sort_column.asc())

    # Terapkan paginasi
    offset = (page - 1) * size
    items = query.offset(offset).limit(size).all()

    pages = math.ceil(total / size) if total > 0 else 1

    return MahasiswaPaginatedResponse(
        items=[MahasiswaResponse.model_validate(m) for m in items],
        total=total,
        page=page,
        size=size,
        pages=pages,
    )


@router.get(
    "/export",
    summary="Export Mahasiswa ke CSV",
    description="Download daftar semua mahasiswa dalam format CSV.",
)
def export_csv(
    db: Session = Depends(get_db),
    current_admin: Admin = Depends(get_current_admin),
) -> StreamingResponse:
    """
    Export seluruh data mahasiswa ke file CSV.
    File langsung di-download oleh browser.
    """
    mahasiswa_list = db.query(Mahasiswa).order_by(Mahasiswa.nim).all()

    # Generate CSV content
    output = io.StringIO()
    writer = csv.writer(output)

    # Header
    writer.writerow(["nim", "nama", "email", "kelas", "prodi"])

    # Data
    for m in mahasiswa_list:
        writer.writerow([m.nim, m.nama, m.email, m.kelas or "", m.prodi or ""])

    output.seek(0)

    # Return sebagai file download
    return StreamingResponse(
        io.BytesIO(output.getvalue().encode("utf-8-sig")),  # utf-8-sig agar Excel bisa baca
        media_type="text/csv",
        headers={
            "Content-Disposition": "attachment; filename=daftar_mahasiswa.csv"
        },
    )


@router.get(
    "/{mahasiswa_id}",
    response_model=MahasiswaResponse,
    summary="Detail Mahasiswa",
    description="Mendapatkan detail satu mahasiswa berdasarkan ID.",
)
def get_mahasiswa(
    mahasiswa_id: int,
    db: Session = Depends(get_db),
) -> MahasiswaResponse:
    """Mendapatkan detail satu mahasiswa berdasarkan ID."""
    mahasiswa = db.query(Mahasiswa).filter(Mahasiswa.id == mahasiswa_id).first()
    if not mahasiswa:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Mahasiswa dengan ID {mahasiswa_id} tidak ditemukan.",
        )
    return MahasiswaResponse.model_validate(mahasiswa)


@router.put(
    "/{mahasiswa_id}",
    response_model=MahasiswaResponse,
    summary="Update Mahasiswa",
    description="Update data satu mahasiswa.",
)
def update_mahasiswa(
    mahasiswa_id: int,
    data: MahasiswaUpdate,
    db: Session = Depends(get_db),
) -> MahasiswaResponse:
    """Update data mahasiswa secara parsial (PATCH-style)."""
    mahasiswa = db.query(Mahasiswa).filter(Mahasiswa.id == mahasiswa_id).first()
    if not mahasiswa:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Mahasiswa dengan ID {mahasiswa_id} tidak ditemukan.",
        )

    # Update hanya field yang dikirim (bukan None)
    update_data = data.model_dump(exclude_none=True)
    for field, value in update_data.items():
        setattr(mahasiswa, field, value)

    try:
        db.commit()
        db.refresh(mahasiswa)
    except IntegrityError:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="NIM atau email sudah digunakan oleh mahasiswa lain.",
        )

    return MahasiswaResponse.model_validate(mahasiswa)


@router.delete(
    "/{mahasiswa_id}",
    summary="Hapus Mahasiswa",
    description="Menghapus data satu mahasiswa dari database.",
    status_code=status.HTTP_200_OK,
)
def delete_mahasiswa(
    mahasiswa_id: int,
    db: Session = Depends(get_db),
) -> dict:
    """
    Hapus data mahasiswa.
    Tidak bisa menghapus mahasiswa yang sudah punya submission.
    """
    mahasiswa = db.query(Mahasiswa).filter(Mahasiswa.id == mahasiswa_id).first()
    if not mahasiswa:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Mahasiswa dengan ID {mahasiswa_id} tidak ditemukan.",
        )

    try:
        db.delete(mahasiswa)
        db.commit()
    except IntegrityError:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Tidak dapat menghapus mahasiswa yang sudah memiliki submission ujian.",
        )

    return {"message": f"Mahasiswa {mahasiswa.nama} ({mahasiswa.nim}) berhasil dihapus."}
