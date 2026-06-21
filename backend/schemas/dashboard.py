from typing import Dict, List, Literal
from pydantic import BaseModel


class DashboardStatsResponse(BaseModel):
    total_today: int
    status_breakdown: Dict[str, int]
    total_email_sent: int
    token_cost_today: float
    failed_ocr_count: int


class ServiceHealth(BaseModel):
    name: str
    status: Literal["up", "down", "unknown"]


class RecentSubmissionResponse(BaseModel):
    id: int
    nim: str
    nama_mahasiswa: str
    nama_ujian: str
    nama_mk: str
    status: str
    ocr_confidence: float | None
    created_at: str
