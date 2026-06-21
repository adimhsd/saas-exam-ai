from typing import List
import logging

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from sqlalchemy.exc import IntegrityError

from database import get_db
from models.admin import Admin
from models.mata_kuliah import MataKuliah
from schemas.mata_kuliah import MataKuliahCreate, MataKuliahUpdate, MataKuliahResponse
from services.auth_service import get_current_admin

logger = logging.getLogger(__name__)

router = APIRouter(
    prefix="/api/mata-kuliah",
    tags=["Manajemen Mata Kuliah (Admin)"],
    dependencies=[Depends(get_current_admin)],
)


@router.get(
    "",
    response_model=List[MataKuliahResponse],
    summary="Daftar Mata Kuliah",
    description="Mendapatkan seluruh daftar mata kuliah yang terdaftar di sistem.",
)
def list_mata_kuliah(
    db: Session = Depends(get_db),
    current_admin: Admin = Depends(get_current_admin),
) -> List[MataKuliahResponse]:
    return db.query(MataKuliah).order_by(MataKuliah.kode).all()


@router.post(
    "",
    response_model=MataKuliahResponse,
    summary="Buat Mata Kuliah Baru",
    description="Menambahkan mata kuliah baru ke sistem.",
)
def create_mata_kuliah(
    data: MataKuliahCreate,
    db: Session = Depends(get_db),
    current_admin: Admin = Depends(get_current_admin),
) -> MataKuliahResponse:
    mata_kuliah = MataKuliah(
        kode=data.kode.strip(),
        nama=data.nama.strip(),
        semester=data.semester.strip() if data.semester else None,
        tahun_akademik=data.tahun_akademik.strip() if data.tahun_akademik else None,
        dosen_pengampu=data.dosen_pengampu.strip() if data.dosen_pengampu else None,
    )
    db.add(mata_kuliah)
    try:
        db.commit()
        db.refresh(mata_kuliah)
        logger.info(f"Mata Kuliah berhasil dibuat: {mata_kuliah.kode} - {mata_kuliah.nama}")
        return mata_kuliah
    except IntegrityError:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Mata kuliah dengan kode '{data.kode}' sudah terdaftar.",
        )


@router.put(
    "/{id}",
    response_model=MataKuliahResponse,
    summary="Update Mata Kuliah",
    description="Memperbarui data mata kuliah berdasarkan ID.",
)
def update_mata_kuliah(
    id: int,
    data: MataKuliahUpdate,
    db: Session = Depends(get_db),
    current_admin: Admin = Depends(get_current_admin),
) -> MataKuliahResponse:
    mata_kuliah = db.query(MataKuliah).filter(MataKuliah.id == id).first()
    if not mata_kuliah:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Mata kuliah dengan ID {id} tidak ditemukan.",
        )

    update_data = data.model_dump(exclude_none=True)
    for field, value in update_data.items():
        if isinstance(value, str):
            value = value.strip()
        setattr(mata_kuliah, field, value)

    try:
        db.commit()
        db.refresh(mata_kuliah)
        logger.info(f"Mata Kuliah ID {id} berhasil diupdate.")
        return mata_kuliah
    except IntegrityError:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Kode mata kuliah baru sudah digunakan oleh mata kuliah lain.",
        )
