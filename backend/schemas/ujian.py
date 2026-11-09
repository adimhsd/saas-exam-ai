from datetime import datetime
from typing import Optional, List
from pydantic import BaseModel, Field


class SoalBase(BaseModel):
    nomor: int = Field(..., ge=1, le=5, description="Nomor soal 1 sampai 5")
    pertanyaan: str = Field(..., description="Pertanyaan soal essay")
    bobot: int = Field(20, ge=1, le=100, description="Bobot nilai dalam persen")
    kunci_jawaban: Optional[str] = Field(None, description="Kunci jawaban referensi")
    rubrik: Optional[str] = Field(None, description="Rubrik penilaian")
    keyword_penting: Optional[List[str]] = Field(None, description="List keyword wajib")


class SoalCreate(SoalBase):
    pass


class SoalResponse(SoalBase):
    id: int
    ujian_id: int

    model_config = {"from_attributes": True}


class SoalListSave(BaseModel):
    soal: List[SoalCreate]


class UjianBase(BaseModel):
    mata_kuliah_id: int = Field(..., description="ID mata kuliah terelasi")
    nama: str = Field(..., min_length=2, max_length=100, description="Nama Ujian")
    kelas: Optional[str] = Field(None, max_length=200, description="Kelas (bisa lebih dari satu, dipisah koma)")
    batas_upload_mulai: Optional[datetime] = None
    batas_upload_selesai: Optional[datetime] = None


class UjianCreate(UjianBase):
    batas_waktu: Optional[datetime] = None


class UjianUpdate(BaseModel):
    mata_kuliah_id: Optional[int] = None
    nama: Optional[str] = Field(None, min_length=2, max_length=100)
    kelas: Optional[str] = Field(None, max_length=200)
    batas_upload_mulai: Optional[datetime] = None
    batas_upload_selesai: Optional[datetime] = None
    batas_waktu: Optional[datetime] = None
    status: Optional[str] = None


class UjianResponse(UjianBase):
    id: int
    status: str
    upload_url_token: str
    created_at: datetime
    nama_mk: Optional[str] = None  # Helper field untuk UI list

    model_config = {"from_attributes": True}
