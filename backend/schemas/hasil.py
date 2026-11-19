from datetime import datetime
from typing import Optional, List
from pydantic import BaseModel, Field
from decimal import Decimal


class OverrideScoreRequest(BaseModel):
    skor: float = Field(..., ge=0.0, description="Override skor nilai")


class SoalScoreItem(BaseModel):
    nomor: int
    skor: float = Field(..., ge=0.0, description="Skor nilai per soal")


class BulkOverrideScoreRequest(BaseModel):
    soal: List[SoalScoreItem]


class HasilListResponse(BaseModel):
    id: int
    submission_id: int
    nim: str
    nama_mahasiswa: str
    nama_mk: str
    nama_ujian: str
    total_skor: Optional[Decimal] = None
    is_sementara: bool
    email_status: Optional[str] = None
    ocr_confidence: Optional[float] = None
    created_at: datetime

    model_config = {"from_attributes": True}


class HasilPaginatedResponse(BaseModel):
    items: List[HasilListResponse]
    total: int
    page: int
    size: int
    pages: int


class HasilDetailResponse(BaseModel):
    id: int
    submission_id: int
    nim: str
    nama_mahasiswa: str
    nama_mk: str
    nama_ujian: str
    file_url: Optional[str] = None
    hasil_json: Optional[dict] = None
    total_skor: Optional[Decimal] = None
    is_sementara: bool
    is_override: bool
    email_status: Optional[str] = None
    confirmed_at: Optional[datetime] = None
    ocr_confidence: Optional[float] = None

    model_config = {"from_attributes": True}
