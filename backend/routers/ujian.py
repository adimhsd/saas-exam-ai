import io
import json
import logging
from typing import List, Optional
from datetime import datetime, timezone

import qrcode
from fastapi import APIRouter, Depends, HTTPException, Query, Response, status
from sqlalchemy.orm import Session

from database import get_db
from models.admin import Admin
from models.ujian import Ujian, generate_upload_token
from models.soal import Soal
from models.mahasiswa import Mahasiswa
from schemas.ujian import UjianCreate, UjianUpdate, UjianResponse, SoalResponse, SoalListSave
from services.auth_service import get_current_admin

logger = logging.getLogger(__name__)

router = APIRouter(
    prefix="/api/ujian",
    tags=["Manajemen Ujian (Admin)"],
    dependencies=[Depends(get_current_admin)],
)


@router.get(
    "",
    response_model=List[UjianResponse],
    summary="Daftar Ujian",
    description="Mendapatkan daftar semua sesi ujian dengan opsional filter status dan mata kuliah.",
)
def list_ujian(
    status: Optional[str] = None,
    mata_kuliah_id: Optional[int] = None,
    db: Session = Depends(get_db),
    current_admin: Admin = Depends(get_current_admin),
) -> List[UjianResponse]:
    query = db.query(Ujian)
    if status:
        query = query.filter(Ujian.status == status)
    if mata_kuliah_id:
        query = query.filter(Ujian.mata_kuliah_id == mata_kuliah_id)
    
    ujian_list = query.order_by(Ujian.created_at.desc()).all()
    
    # Map to schema and add mata kuliah name
    result = []
    for u in ujian_list:
        res = UjianResponse.model_validate(u)
        res.nama_mk = u.mata_kuliah.nama
        result.append(res)
    return result


@router.get(
    "/{id}",
    response_model=UjianResponse,
    summary="Detail Ujian",
    description="Mendapatkan data detail satu sesi ujian.",
)
def get_ujian(
    id: int,
    db: Session = Depends(get_db),
    current_admin: Admin = Depends(get_current_admin),
) -> UjianResponse:
    ujian = db.query(Ujian).filter(Ujian.id == id).first()
    if not ujian:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Ujian dengan ID {id} tidak ditemukan.",
        )
    res = UjianResponse.model_validate(ujian)
    res.nama_mk = ujian.mata_kuliah.nama
    return res


@router.post(
    "",
    response_model=UjianResponse,
    summary="Buat Ujian Baru",
    description="Menambahkan sesi ujian baru dengan status DRAFT.",
)
def create_ujian(
    data: UjianCreate,
    db: Session = Depends(get_db),
    current_admin: Admin = Depends(get_current_admin),
) -> UjianResponse:
    ujian = Ujian(
        mata_kuliah_id=data.mata_kuliah_id,
        nama=data.nama.strip(),
        kelas=data.kelas.strip() if data.kelas else None,
        batas_upload_mulai=data.batas_upload_mulai,
        batas_upload_selesai=data.batas_upload_selesai or data.batas_waktu,
        status="DRAFT",
        upload_url_token=generate_upload_token(),
    )
    db.add(ujian)
    db.commit()
    db.refresh(ujian)
    logger.info(f"Ujian baru '{ujian.nama}' berhasil dibuat.")
    res = UjianResponse.model_validate(ujian)
    res.nama_mk = ujian.mata_kuliah.nama
    return res


@router.put(
    "/{id}",
    response_model=UjianResponse,
    summary="Update Ujian",
    description="Memperbarui info sesi ujian.",
)
def update_ujian(
    id: int,
    data: UjianUpdate,
    db: Session = Depends(get_db),
    current_admin: Admin = Depends(get_current_admin),
) -> UjianResponse:
    ujian = db.query(Ujian).filter(Ujian.id == id).first()
    if not ujian:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Ujian dengan ID {id} tidak ditemukan.",
        )

    update_data = data.model_dump(exclude_none=True)
    if "batas_waktu" in update_data and "batas_upload_selesai" not in update_data:
        update_data["batas_upload_selesai"] = update_data.pop("batas_waktu")
    else:
        update_data.pop("batas_waktu", None)

    for field, value in update_data.items():
        if isinstance(value, str):
            value = value.strip()
        setattr(ujian, field, value)

    db.commit()
    db.refresh(ujian)
    logger.info(f"Ujian ID {id} berhasil diperbarui.")
    res = UjianResponse.model_validate(ujian)
    res.nama_mk = ujian.mata_kuliah.nama
    return res


@router.post(
    "/{id}/activate",
    response_model=UjianResponse,
    summary="Aktifkan Ujian",
    description="Mengaktifkan sesi ujian agar form upload mahasiswa bisa diakses.",
)
def activate_ujian(
    id: int,
    db: Session = Depends(get_db),
    current_admin: Admin = Depends(get_current_admin),
) -> UjianResponse:
    ujian = db.query(Ujian).filter(Ujian.id == id).first()
    if not ujian:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Ujian dengan ID {id} tidak ditemukan.",
        )

    # Validasi Checklist
    # 1. Soal 1-5 sudah diinput (setidaknya minimal 1 soal dan maksimal 5 soal, total bobot = 100)
    soal_list = db.query(Soal).filter(Soal.ujian_id == id).all()
    if not soal_list:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Ujian tidak dapat diaktifkan karena belum memiliki soal.",
        )
    
    # 2. Total bobot harus 100
    total_bobot = sum(s.bobot for s in soal_list)
    if total_bobot != 100:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Total bobot soal harus tepat 100%. Total saat ini: {total_bobot}%.",
        )
    
    # 3. Semua soal harus memiliki rubrik dan kunci jawaban
    for s in soal_list:
        if not s.pertanyaan.strip():
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=f"Pertanyaan untuk Soal Nomor {s.nomor} tidak boleh kosong.",
            )
        if not s.rubrik or not s.rubrik.strip():
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=f"Rubrik penilaian untuk Soal Nomor {s.nomor} wajib diisi.",
            )
        if not s.kunci_jawaban or not s.kunci_jawaban.strip():
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=f"Kunci jawaban untuk Soal Nomor {s.nomor} wajib diisi.",
            )

    # 4. Batas waktu harus diatur
    if not ujian.batas_upload_selesai:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Batas waktu upload selesai wajib diatur sebelum mengaktifkan ujian.",
        )
    
    # 5. Daftar mahasiswa sudah diimport
    student_count = db.query(Mahasiswa).count()
    if student_count == 0:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Ujian tidak dapat diaktifkan karena daftar mahasiswa di database masih kosong.",
        )

    # Aktifkan Ujian
    ujian.status = "AKTIF"
    db.commit()
    db.refresh(ujian)
    logger.info(f"Ujian ID {id} ('{ujian.nama}') telah diaktifkan.")
    res = UjianResponse.model_validate(ujian)
    res.nama_mk = ujian.mata_kuliah.nama
    return res


@router.get(
    "/{id}/soal",
    response_model=List[SoalResponse],
    summary="Daftar Soal Ujian",
    description="Mendapatkan daftar soal yang terhubung ke satu ujian.",
)
def get_ujian_soal(
    id: int,
    db: Session = Depends(get_db),
    current_admin: Admin = Depends(get_current_admin),
) -> List[SoalResponse]:
    soal_list = db.query(Soal).filter(Soal.ujian_id == id).order_by(Soal.nomor).all()
    
    result = []
    for s in soal_list:
        kw_list = []
        if s.keyword_penting:
            try:
                kw_list = json.loads(s.keyword_penting)
            except Exception:
                kw_list = [kw.strip() for kw in s.keyword_penting.split(",")]
        
        result.append(
            SoalResponse(
                id=s.id,
                ujian_id=s.ujian_id,
                nomor=s.nomor,
                pertanyaan=s.pertanyaan,
                bobot=s.bobot,
                kunci_jawaban=s.kunci_jawaban,
                rubrik=s.rubrik,
                keyword_penting=kw_list
            )
        )
    return result


@router.put(
    "/{id}/soal",
    response_model=List[SoalResponse],
    summary="Simpan Soal Ujian",
    description="Menyimpan / menimpa daftar soal untuk sesi ujian. Total bobot harus = 100.",
)
def save_ujian_soal(
    id: int,
    data: SoalListSave,
    db: Session = Depends(get_db),
    current_admin: Admin = Depends(get_current_admin),
) -> List[SoalResponse]:
    ujian = db.query(Ujian).filter(Ujian.id == id).first()
    if not ujian:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Ujian dengan ID {id} tidak ditemukan.",
        )
    
    if len(data.soal) > 5:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Jumlah soal tidak boleh melebihi 5.",
        )
    
    total_bobot = sum(s.bobot for s in data.soal)
    if total_bobot != 100:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Total bobot soal harus tepat 100%. Total input: {total_bobot}%.",
        )

    # Hapus soal lama
    db.query(Soal).filter(Soal.ujian_id == id).delete()

    # Tambahkan soal baru
    for idx, s in enumerate(data.soal):
        kw_string = json.dumps(s.keyword_penting) if s.keyword_penting else "[]"
        db_soal = Soal(
            ujian_id=id,
            nomor=s.nomor or (idx + 1),
            pertanyaan=s.pertanyaan.strip(),
            bobot=s.bobot,
            kunci_jawaban=s.kunci_jawaban.strip() if s.kunci_jawaban else None,
            rubrik=s.rubrik.strip() if s.rubrik else None,
            keyword_penting=kw_string,
        )
        db.add(db_soal)
    
    db.commit()
    logger.info(f"Daftar soal untuk Ujian ID {id} berhasil diperbarui.")
    return get_ujian_soal(id, db, current_admin)


@router.get(
    "/{id}/qr-code",
    summary="Generate QR Code Ujian",
    description="Generate QR code PNG beresolusi tinggi untuk link upload mahasiswa dengan opsi filter kelas.",
)
def get_ujian_qr_code(
    id: int,
    url: Optional[str] = Query(default=None),
    kelas: Optional[str] = Query(default=None),
    download: bool = Query(default=False),
    db: Session = Depends(get_db),
    current_admin: Admin = Depends(get_current_admin),
) -> Response:
    ujian = db.query(Ujian).filter(Ujian.id == id).first()
    if not ujian:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Ujian dengan ID {id} tidak ditemukan.",
        )

    target_url = url or "https://exam-ai.febuniku.dpdns.org/upload"

    qr = qrcode.QRCode(
        version=None,
        error_correction=qrcode.constants.ERROR_CORRECT_M,
        box_size=12,
        border=3,
    )
    qr.add_data(target_url)
    qr.make(fit=True)

    img = qr.make_image(fill_color="#0F172A", back_color="#FFFFFF")
    buf = io.BytesIO()
    img.save(buf, format="PNG")
    buf.seek(0)

    clean_name = "".join(c if c.isalnum() or c in ("-", "_") else "_" for c in ujian.nama)
    clean_kelas = f"_{kelas.strip()}" if kelas else ""
    filename = f"qrcode_{clean_name}{clean_kelas}.png"

    headers = {}
    if download:
        headers["Content-Disposition"] = f'attachment; filename="{filename}"'

    return Response(
        content=buf.getvalue(),
        media_type="image/png",
        headers=headers,
    )


@router.delete(
    "/{id}",
    summary="Hapus Ujian",
    description="Menghapus sesi ujian. Hanya ujian berstatus DRAFT yang bisa dihapus.",
    status_code=200,
)
def delete_ujian(
    id: int,
    db: Session = Depends(get_db),
    current_admin: Admin = Depends(get_current_admin),
) -> dict:
    ujian = db.query(Ujian).filter(Ujian.id == id).first()
    if not ujian:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Ujian dengan ID {id} tidak ditemukan.",
        )
    if ujian.status != "DRAFT":
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Ujian dengan status '{ujian.status}' tidak dapat dihapus. Hanya ujian berstatus DRAFT yang bisa dihapus.",
        )
    nama = ujian.nama
    db.delete(ujian)
    db.commit()
    logger.info(f"Ujian ID {id} ('{nama}') berhasil dihapus.")
    return {"message": f"Ujian '{nama}' berhasil dihapus."}
