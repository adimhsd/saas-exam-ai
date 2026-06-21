from datetime import datetime, timezone, timedelta
import logging
import urllib.request
from typing import List

from fastapi import APIRouter, Depends, status
from sqlalchemy import text, func
from sqlalchemy.orm import Session

from database import get_db
from models.admin import Admin
from models.submission import Submission
from models.email_log import EmailLog
from models.token_usage_log import TokenUsageLog
from schemas.dashboard import DashboardStatsResponse, ServiceHealth, RecentSubmissionResponse
from services.auth_service import get_current_admin
from config import get_settings

logger = logging.getLogger(__name__)
settings = get_settings()

router = APIRouter(
    prefix="/api/dashboard",
    tags=["Dashboard Admin"],
    dependencies=[Depends(get_current_admin)],
)


@router.get(
    "/stats",
    response_model=DashboardStatsResponse,
    summary="Dashboard Stats",
    description="Mendapatkan statistik ringkasan dashboard untuk hari ini.",
)
def get_dashboard_stats(
    db: Session = Depends(get_db),
    current_admin: Admin = Depends(get_current_admin),
) -> DashboardStatsResponse:
    today_start = datetime.now(timezone.utc).replace(hour=0, minute=0, second=0, microsecond=0)

    # 1. Total submissions today
    total_today = db.query(Submission).filter(Submission.created_at >= today_start).count()

    # 2. Status breakdown (all-time or today? Frontend page breakdown shows count next to status tags, usually all-time is fine or today. Let's query all-time status counts)
    status_counts = db.query(
        Submission.status, func.count(Submission.id)
    ).group_by(Submission.status).all()
    
    status_breakdown = {status: count for status, count in status_counts}
    # Ensure standard statuses exist in breakdown
    for std_status in ["QUEUED", "PROCESSING", "DONE", "NEEDS_REVIEW", "FAILED_OCR", "SCORED", "FAILED"]:
        if std_status not in status_breakdown:
            status_breakdown[std_status] = 0

    # 3. Total emails sent
    total_email_sent = db.query(EmailLog).filter(EmailLog.status.in_(["SENT", "DELIVERED"])).count()

    # 4. Token cost today
    token_cost_today = db.query(func.sum(TokenUsageLog.cost_usd)).filter(
        TokenUsageLog.created_at >= today_start
    ).scalar() or 0.0

    # 5. Failed OCR count pending review
    failed_ocr_count = db.query(Submission).filter(
        Submission.status.in_(["FAILED_OCR", "NEEDS_REVIEW"])
    ).count()

    return DashboardStatsResponse(
        total_today=total_today,
        status_breakdown=status_breakdown,
        total_email_sent=total_email_sent,
        token_cost_today=float(token_cost_today),
        failed_ocr_count=failed_ocr_count,
    )


@router.get(
    "/recent",
    response_model=List[RecentSubmissionResponse],
    summary="Recent Submissions",
    description="Mendapatkan 10 submission terbaru dengan data mahasiswa dan ujian.",
)
def get_recent_submissions(
    limit: int = 10,
    db: Session = Depends(get_db),
    current_admin: Admin = Depends(get_current_admin),
) -> List[RecentSubmissionResponse]:
    submissions = db.query(Submission).order_by(Submission.created_at.desc()).limit(limit).all()

    result = []
    for s in submissions:
        result.append(
            RecentSubmissionResponse(
                id=s.id,
                nim=s.mahasiswa.nim,
                nama_mahasiswa=s.mahasiswa.nama,
                nama_ujian=s.ujian.nama,
                nama_mk=s.ujian.mata_kuliah.nama,
                status=s.status,
                ocr_confidence=float(s.ocr_confidence) if s.ocr_confidence is not None else None,
                created_at=s.created_at.isoformat(),
            )
        )
    return result


@router.get(
    "/health",
    response_model=List[ServiceHealth],
    summary="Service Health Status",
    description="Mengecek status kesehatan (online/offline) layanan eksternal.",
)
def get_service_health(
    db: Session = Depends(get_db),
    current_admin: Admin = Depends(get_current_admin),
) -> List[ServiceHealth]:
    health_results = []

    # 1. FastAPI (always up if we reach here)
    health_results.append(ServiceHealth(name="FastAPI", status="up"))

    # 2. PostgreSQL
    try:
        db.execute(text("SELECT 1"))
        health_results.append(ServiceHealth(name="PostgreSQL", status="up"))
    except Exception as e:
        logger.error(f"Healthcheck PostgreSQL gagal: {e}")
        health_results.append(ServiceHealth(name="PostgreSQL", status="down"))

    # 3. Redis
    try:
        import redis
        # Parse redis url
        r_client = redis.from_url(settings.redis_url, socket_timeout=2)
        r_client.ping()
        health_results.append(ServiceHealth(name="Redis", status="up"))
    except Exception as e:
        logger.error(f"Healthcheck Redis gagal: {e}")
        health_results.append(ServiceHealth(name="Redis", status="down"))

    # 4. Celery
    try:
        from workers.celery_app import celery_app
        # Ping celery workers
        inspector = celery_app.control.inspect(timeout=1.0)
        pings = inspector.ping()
        if pings:
            health_results.append(ServiceHealth(name="Celery", status="up"))
        else:
            health_results.append(ServiceHealth(name="Celery", status="down"))
    except Exception as e:
        logger.error(f"Healthcheck Celery gagal: {e}")
        health_results.append(ServiceHealth(name="Celery", status="down"))

    # Helper function to check URL reachability
    def check_url(url: str) -> str:
        import urllib.error
        try:
            req = urllib.request.Request(
                url, 
                method="HEAD",
                headers={"User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AI-Exam-Healthcheck"}
            )
            with urllib.request.urlopen(req, timeout=2.5) as response:
                if response.status < 500:
                    return "up"
        except urllib.error.HTTPError as he:
            if he.code < 500:
                return "up"
            logger.warning(f"HTTP Error {he.code} for URL {url}")
        except Exception as ex:
            logger.warning(f"Failed to check URL {url}: {ex}")
        return "down"

    # 5. Datalab
    health_results.append(ServiceHealth(name="Datalab API", status=check_url("https://www.datalab.to")))

    # 6. OpenAI
    health_results.append(ServiceHealth(name="OpenAI API", status=check_url("https://api.openai.com")))

    # 7. Resend
    health_results.append(ServiceHealth(name="Resend API", status=check_url("https://api.resend.com")))

    # 8. Google Drive
    health_results.append(ServiceHealth(name="Google Drive", status=check_url("https://www.googleapis.com")))

    return health_results
