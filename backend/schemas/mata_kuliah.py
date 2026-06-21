from datetime import datetime
from typing import Optional
from pydantic import BaseModel, Field


class MataKuliahBase(BaseModel):
    kode: str = Field(..., min_length=2, max_length=20, description="Kode Mata Kuliah, contoh: CS101")
    nama: str = Field(..., min_length=2, max_length=100, description="Nama lengkap mata kuliah")
    semester: Optional[str] = Field(None, max_length=20, description="Contoh: Ganjil, Genap")
    tahun_akademik: Optional[str] = Field(None, max_length=20, description="Contoh: 2024-2025")
    dosen_pengampu: Optional[str] = Field(None, max_length=100, description="Nama dosen pengampu")


class MataKuliahCreate(MataKuliahBase):
    pass


class MataKuliahUpdate(BaseModel):
    kode: Optional[str] = Field(None, min_length=2, max_length=20)
    nama: Optional[str] = Field(None, min_length=2, max_length=100)
    semester: Optional[str] = Field(None, max_length=20)
    tahun_akademik: Optional[str] = Field(None, max_length=20)
    dosen_pengampu: Optional[str] = Field(None, max_length=100)


class MataKuliahResponse(MataKuliahBase):
    id: int
    created_at: datetime

    model_config = {"from_attributes": True}
