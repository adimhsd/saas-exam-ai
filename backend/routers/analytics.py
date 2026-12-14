"""
backend/routers/analytics.py — Router untuk data analitik dan statistik
AI Exam Assessment System
"""

import math
import logging
from datetime import datetime, timezone
from typing import Optional, List
from decimal import Decimal

from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy import func
from sqlalchemy.orm import Session

from config import get_settings
from database import get_db
from models.admin import Admin
from models.mahasiswa import Mahasiswa
from models.ujian import Ujian
from models.submission import Submission
from models.hasil_penilaian import HasilPenilaian
from models.token_usage_log import TokenUsageLog
from models.ocr_usage_log import OcrUsageLog
from schemas.analytics import (
    AnalyticsResponse,
    AnalyticsStatistik,
    DistribusiNilai,
    PerformaSoal,
    OCRStatusBreakdown,
    TokenUsageSummary,
    TokenUsageDetail,
    TokenUsageResponse,
    OcrUsageSummary,
    OcrUsageLogItem,
    OcrUsageResponse,
)
from services.auth_service import get_current_admin

logger = logging.getLogger(__name__)

router = APIRouter(
    prefix="/api/analytics",
    tags=["Analytics (Admin)"],
    dependencies=[Depends(get_current_admin)],
)


def calculate_std_dev(values: List[float], mean: float) -> float:
    if not values or len(values) <= 1:
        return 0.0
    variance = sum((x - mean) ** 2 for x in values) / (len(values) - 1)
    return math.sqrt(variance)


@router.get(
    "/ujian/{ujian_id}",
    response_model=AnalyticsResponse,
    summary="Statistik Analitik Ujian",
    description="Mendapatkan data statistik lengkap untuk sesi ujian tertentu (distribusi, performa soal, OCR status, token cost).",
)
def get_ujian_analytics(
    ujian_id: int,
    db: Session = Depends(get_db),
    current_admin: Admin = Depends(get_current_admin),
) -> AnalyticsResponse:
    # 1. Pastikan Ujian ada
    ujian = db.query(Ujian).filter(Ujian.id == ujian_id).first()
    if not ujian:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Ujian dengan ID {ujian_id} tidak ditemukan.",
        )

    # 2. Ambil semua hasil penilaian
    hasil_list = db.query(HasilPenilaian).join(HasilPenilaian.submission).filter(
        Submission.ujian_id == ujian_id
    ).all()

    scores = [float(h.total_skor) for h in hasil_list if h.total_skor is not None]

    if scores:
        rata_rata = sum(scores) / len(scores)
        tertinggi = max(scores)
        terendah = min(scores)
        std_deviasi = calculate_std_dev(scores, rata_rata)
    else:
        rata_rata = 0.0
        tertinggi = 0.0
        terendah = 0.0
        std_deviasi = 0.0

    statistik = AnalyticsStatistik(
        rata_rata=round(rata_rata, 2),
        tertinggi=round(tertinggi, 2),
        terendah=round(terendah, 2),
        std_deviasi=round(std_deviasi, 2),
    )

    # 3. Distribusi Nilai (0-20, 21-40, 41-60, 61-80, 81-100)
    distribusi_counts = {
        "0-20": 0,
        "21-40": 0,
        "41-60": 0,
        "61-80": 0,
        "81-100": 0,
    }
    for s in scores:
        if s <= 20.0:
            distribusi_counts["0-20"] += 1
        elif s <= 40.0:
            distribusi_counts["21-40"] += 1
        elif s <= 60.0:
            distribusi_counts["41-60"] += 1
        elif s <= 80.0:
            distribusi_counts["61-80"] += 1
        else:
            distribusi_counts["81-100"] += 1

    distribusi_nilai = [
        DistribusiNilai(range=r, count=c) for r, c in distribusi_counts.items()
    ]

    # 4. Performa Soal (Rata-rata skor per nomor soal)
    soal_scores = {}
    for h in hasil_list:
        if h.hasil_json and "soal" in h.hasil_json:
            for s_item in h.hasil_json["soal"]:
                num = s_item.get("nomor")
                skor = s_item.get("skor")
                if num is not None and skor is not None:
                    try:
                        num_val = int(num)
                        skor_val = float(skor)
                        soal_scores.setdefault(num_val, []).append(skor_val)
                    except ValueError:
                        pass

    performa_soal = [
        PerformaSoal(nomor=num, rata_rata=round(sum(s_list) / len(s_list), 2))
        for num, s_list in sorted(soal_scores.items())
    ]

    # 5. OCR Status Breakdown
    status_counts = db.query(
        Submission.status, func.count(Submission.id)
    ).filter(
        Submission.ujian_id == ujian_id
    ).group_by(Submission.status).all()

    ocr_status_breakdown = [
        OCRStatusBreakdown(status=status_str, count=count)
        for status_str, count in status_counts
    ]

    # 6. Token Usage Summary
    token_summary = db.query(
        func.sum(TokenUsageLog.input_tokens),
        func.sum(TokenUsageLog.output_tokens),
        func.count(TokenUsageLog.id)
    ).filter(
        TokenUsageLog.ujian_id == ujian_id
    ).first()

    if token_summary and token_summary[2] > 0:
        total_prompt = token_summary[0] or 0
        total_completion = token_summary[1] or 0
        token_usage = TokenUsageSummary(
            total_prompt_tokens=total_prompt,
            total_completion_tokens=total_completion,
            total_tokens=total_prompt + total_completion,
            total_requests=token_summary[2]
        )
    else:
        token_usage = TokenUsageSummary(
            total_prompt_tokens=0,
            total_completion_tokens=0,
            total_tokens=0,
            total_requests=0
        )

    return AnalyticsResponse(
        statistik=statistik,
        distribusi_nilai=distribusi_nilai,
        performa_soal=performa_soal,
        ocr_status_breakdown=ocr_status_breakdown,
        token_usage=token_usage,
    )


@router.get(
    "/token-usage",
    response_model=TokenUsageResponse,
    summary="Detail Log Penggunaan Token",
    description="Mendapatkan ringkasan dan detail riwayat log penggunaan token OpenAI.",
)
def get_token_usage(
    ujian_id: Optional[int] = Query(default=None),
    db: Session = Depends(get_db),
    current_admin: Admin = Depends(get_current_admin),
) -> TokenUsageResponse:
    # 1. Hitung Summary
    query_sum = db.query(
        func.sum(TokenUsageLog.input_tokens),
        func.sum(TokenUsageLog.output_tokens),
        func.count(TokenUsageLog.id)
    )
    if ujian_id:
        query_sum = query_sum.filter(TokenUsageLog.ujian_id == ujian_id)
    summary_res = query_sum.first()

    total_prompt = summary_res[0] or 0
    total_completion = summary_res[1] or 0
    total_requests = summary_res[2] or 0

    summary = TokenUsageSummary(
        total_prompt_tokens=total_prompt,
        total_completion_tokens=total_completion,
        total_tokens=total_prompt + total_completion,
        total_requests=total_requests
    )

    # 2. Ambil List Log Detail
    query_logs = db.query(TokenUsageLog)
    if ujian_id:
        query_logs = query_logs.filter(TokenUsageLog.ujian_id == ujian_id)
    
    logs_data = query_logs.order_by(TokenUsageLog.created_at.desc()).limit(100).all()

    logs = []
    for log in logs_data:
        logs.append(
            TokenUsageDetail(
                id=log.id,
                submission_id=log.submission_id,
                ujian_id=log.ujian_id,
                prompt_tokens=log.input_tokens,
                completion_tokens=log.output_tokens,
                total_tokens=log.input_tokens + log.output_tokens,
                cost_usd=float(log.cost_usd),
                created_at=log.created_at,
            )
        )

    return TokenUsageResponse(
        summary=summary,
        logs=logs
    )


@router.get(
    "/ocr-usage",
    response_model=OcrUsageResponse,
    summary="Monitoring Penggunaan & Biaya OCR Datalab",
    description="Mendapatkan ringkasan biaya bulanan, progress spend limit, estimasi sisa kredit, dan log proses OCR Datalab.",
)
def get_ocr_usage(
    month: Optional[str] = Query(default=None, description="Format YYYY-MM (default bulan UTC saat ini)"),
    db: Session = Depends(get_db),
    current_admin: Admin = Depends(get_current_admin),
) -> OcrUsageResponse:
    settings = get_settings()
    now_utc = datetime.now(timezone.utc)

    if month:
        try:
            parsed = datetime.strptime(month.strip(), "%Y-%m")
            year, mon = parsed.year, parsed.month
        except ValueError:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Format parameter month harus YYYY-MM (contoh: 2026-12).",
            )
    else:
        year, mon = now_utc.year, now_utc.month

    month_str = f"{year:04d}-{mon:02d}"
    month_start = datetime(year, mon, 1, tzinfo=timezone.utc)
    if mon == 12:
        next_month_start = datetime(year + 1, 1, 1, tzinfo=timezone.utc)
    else:
        next_month_start = datetime(year, mon + 1, 1, tzinfo=timezone.utc)

    # Agregasi bulan terpilih
    month_agg = (
        db.query(
            func.coalesce(func.sum(OcrUsageLog.cost_usd), 0),
            func.coalesce(func.sum(OcrUsageLog.pages), 0),
            func.count(OcrUsageLog.id),
        )
        .filter(
            OcrUsageLog.created_at >= month_start,
            OcrUsageLog.created_at < next_month_start,
        )
        .first()
    )
    month_cost_usd = float(month_agg[0] or 0.0)
    month_pages = int(month_agg[1] or 0)
    month_requests = int(month_agg[2] or 0)

    month_success_count = (
        db.query(func.count(OcrUsageLog.id))
        .filter(
            OcrUsageLog.created_at >= month_start,
            OcrUsageLog.created_at < next_month_start,
            OcrUsageLog.status == "SUCCESS",
        )
        .scalar()
        or 0
    )
    month_failed_count = max(0, month_requests - int(month_success_count))

    # Agregasi keseluruhan untuk estimasi sisa kredit awal
    all_agg = db.query(
        func.coalesce(func.sum(OcrUsageLog.cost_usd), 0),
        func.coalesce(func.sum(OcrUsageLog.pages), 0),
    ).first()
    total_cost_usd = float(all_agg[0] or 0.0)
    total_pages = int(all_agg[1] or 0)

    monthly_limit = float(settings.datalab_monthly_limit_usd or 10.0)
    initial_credits = float(settings.datalab_initial_credits_usd or 20.0)
    usage_percent = round((month_cost_usd / monthly_limit) * 100.0, 2) if monthly_limit > 0 else 0.0
    estimated_remaining = round(max(0.0, initial_credits - total_cost_usd), 6)

    # Status kesehatan berdasarkan log terbaru & persentase spend limit
    latest_log = (
        db.query(OcrUsageLog)
        .order_by(OcrUsageLog.created_at.desc(), OcrUsageLog.id.desc())
        .first()
    )
    last_error_message = None
    last_error_at = None
    if latest_log and latest_log.status == "CREDITS_EXHAUSTED":
        health_status = "CREDITS_EXHAUSTED"
        last_error_message = latest_log.error_message
        last_error_at = latest_log.created_at
    elif usage_percent >= 80.0:
        health_status = "LIMIT_WARNING"
    else:
        health_status = "OK"

    summary = OcrUsageSummary(
        month=month_str,
        active_mode=settings.datalab_ocr_mode,
        monthly_limit_usd=monthly_limit,
        initial_credits_usd=initial_credits,
        month_cost_usd=round(month_cost_usd, 6),
        month_pages=month_pages,
        month_requests=month_requests,
        month_success_count=int(month_success_count),
        month_failed_count=int(month_failed_count),
        usage_percent=usage_percent,
        total_cost_usd=round(total_cost_usd, 6),
        total_pages=total_pages,
        estimated_remaining_credits_usd=estimated_remaining,
        health_status=health_status,
        last_error_message=last_error_message,
        last_error_at=last_error_at,
    )

    # 50 log terbaru
    rows = (
        db.query(
            OcrUsageLog,
            Mahasiswa.nim,
            Mahasiswa.nama,
            Ujian.nama,
        )
        .outerjoin(Submission, OcrUsageLog.submission_id == Submission.id)
        .outerjoin(Mahasiswa, Submission.mahasiswa_id == Mahasiswa.id)
        .outerjoin(Ujian, OcrUsageLog.ujian_id == Ujian.id)
        .order_by(OcrUsageLog.created_at.desc(), OcrUsageLog.id.desc())
        .limit(50)
        .all()
    )

    logs = [
        OcrUsageLogItem(
            id=log.id,
            submission_id=log.submission_id,
            nim=nim,
            nama_mahasiswa=nama_mhs,
            nama_ujian=nama_ujian,
            mode=log.mode,
            pages=log.pages,
            cost_usd=float(log.cost_usd),
            status=log.status,
            duration_ms=log.duration_ms,
            error_message=log.error_message,
            created_at=log.created_at,
        )
        for log, nim, nama_mhs, nama_ujian in rows
    ]

    return OcrUsageResponse(summary=summary, logs=logs)
