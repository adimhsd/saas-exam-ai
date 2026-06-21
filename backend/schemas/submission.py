from datetime import datetime
from typing import Optional, List
from pydantic import BaseModel, Field
from decimal import Decimal


class SubmissionResponse(BaseModel):
    id: int
    ujian_id: int
    mahasiswa_id: int
    nama_input: Optional[str] = None
    file_url: Optional[str] = None
    file_id: Optional[str] = None
    status: str
    ocr_text: Optional[str] = None
    ocr_confidence: Optional[Decimal] = None
    created_at: datetime
    updated_at: datetime

    model_config = {"from_attributes": True}


class SubmissionListResponse(BaseModel):
    id: int
    nim: str
    nama_mahasiswa: str
    nama_mk: str
    nama_ujian: str
    status: str
    created_at: datetime
    ocr_confidence: Optional[Decimal] = None
    duration_ms: Optional[int] = None

    model_config = {"from_attributes": True}


class SubmissionPaginatedResponse(BaseModel):
    items: List[SubmissionListResponse]
    total: int
    page: int
    size: int
    pages: int


class OCRTextUpdate(BaseModel):
    ocr_text: str


class SubmissionDetailResponse(BaseModel):
    id: int
    status: str
    nama_mahasiswa: str
    nim: str
    nama_mk: str
    nama_ujian: str
    ocr_text: Optional[str] = None
    ocr_confidence: Optional[Decimal] = None
    file_url: Optional[str] = None
    hasil_json: Optional[dict] = None
    email_status: Optional[str] = None

    model_config = {"from_attributes": True}
