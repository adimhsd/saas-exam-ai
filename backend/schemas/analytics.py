from typing import Optional, List, Dict, Any
from pydantic import BaseModel


class AnalyticsStatistik(BaseModel):
    rata_rata: float
    tertinggi: float
    terendah: float
    std_deviasi: float


class DistribusiNilai(BaseModel):
    range: str
    count: int


class PerformaSoal(BaseModel):
    nomor: int
    rata_rata: float


class OCRStatusBreakdown(BaseModel):
    status: str
    count: int


class TokenUsageSummary(BaseModel):
    total_prompt_tokens: int
    total_completion_tokens: int
    total_tokens: int
    total_requests: int


class AnalyticsResponse(BaseModel):
    statistik: AnalyticsStatistik
    distribusi_nilai: List[DistribusiNilai]
    performa_soal: List[PerformaSoal]
    ocr_status_breakdown: List[OCRStatusBreakdown]
    token_usage: Optional[TokenUsageSummary] = None


class TokenUsageDetail(BaseModel):
    id: int
    submission_id: Optional[int] = None
    ujian_id: Optional[int] = None
    prompt_tokens: int
    completion_tokens: int
    total_tokens: int
    cost_usd: float
    created_at: Any

    model_config = {"from_attributes": True}


class TokenUsageResponse(BaseModel):
    summary: TokenUsageSummary
    logs: List[TokenUsageDetail]
