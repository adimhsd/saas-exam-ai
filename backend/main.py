"""
main.py — Entry point FastAPI
AI Exam Assessment System

Mengintegrasikan semua router, middleware, dan konfigurasi aplikasi.
"""

import logging
from contextlib import asynccontextmanager

from fastapi import FastAPI, Request, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from slowapi import Limiter, _rate_limit_exceeded_handler
from slowapi.errors import RateLimitExceeded
from slowapi.middleware import SlowAPIMiddleware
from slowapi.util import get_remote_address

from config import get_settings

settings = get_settings()

# Konfigurasi logging
logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s — %(name)s — %(levelname)s — %(message)s",
)
logger = logging.getLogger(__name__)


# ============================================================
# Lifecycle events (startup / shutdown)
# ============================================================

@asynccontextmanager
async def lifespan(app: FastAPI):
    """Lifecycle context manager — dijalankan saat startup dan shutdown."""
    logger.info("🚀 AI Exam Assessment System starting up...")
    logger.info(f"   Environment : {settings.environment}")
    logger.info(f"   Email domain: {settings.email_domain}")
    yield
    logger.info("🛑 AI Exam Assessment System shutting down...")


# ============================================================
# Inisialisasi Rate Limiter
# ============================================================

def get_client_ip(request: Request) -> str:
    """Ambil IP asli client di balik Cloudflare Tunnel / Nginx reverse proxy."""
    for header in ("CF-Connecting-IP", "X-Forwarded-For", "X-Real-IP"):
        val = request.headers.get(header)
        if val:
            return val.split(",")[0].strip()
    return get_remote_address(request)


limiter = Limiter(key_func=get_client_ip)


# ============================================================
# Inisialisasi Aplikasi FastAPI
# ============================================================

app = FastAPI(
    title="AI Exam Assessment System",
    description=(
        "API untuk sistem penilaian ujian essay berbasis AI. "
        "Platform membantu dosen melakukan koreksi otomatis "
        "lembar jawaban mahasiswa menggunakan OCR dan GPT-4.1 mini."
    ),
    version="1.0.0",
    docs_url="/docs",
    redoc_url="/redoc",
    lifespan=lifespan,
)

# Tambahkan rate limiter ke state aplikasi
app.state.limiter = limiter


# ============================================================
# Middleware
# ============================================================

# CORS — untuk komunikasi frontend Next.js dengan backend
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:3000",
        "http://localhost:8000",
        "https://exam.adi-muhamad.my.id",
        "https://exam-ai.febuniku.dpdns.org",
        "http://exam-ai.febuniku.dpdns.org",
    ],
    allow_credentials=True,
    allow_methods=["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    allow_headers=["*"],
)

# SlowAPI Rate Limiting Middleware
app.add_middleware(SlowAPIMiddleware)


# ============================================================
# Exception Handlers
# ============================================================

@app.exception_handler(RateLimitExceeded)
async def rate_limit_handler(request: Request, exc: RateLimitExceeded) -> JSONResponse:
    """Handler untuk rate limit exceeded — tampilkan pesan dalam Bahasa Indonesia."""
    return JSONResponse(
        status_code=status.HTTP_429_TOO_MANY_REQUESTS,
        content={
            "detail": "Terlalu banyak percobaan. Silakan tunggu beberapa menit dan coba lagi."
        },
    )


@app.exception_handler(Exception)
async def general_exception_handler(request: Request, exc: Exception) -> JSONResponse:
    """Handler untuk exception yang tidak tertangkap."""
    logger.error(f"Unhandled exception: {exc}", exc_info=True)
    return JSONResponse(
        status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
        content={"detail": "Terjadi kesalahan sistem. Silakan coba lagi."},
    )


# ============================================================
# Register Routers
# ============================================================

from routers.auth import router as auth_router
from routers.upload import router as upload_router
from routers.mahasiswa import router as mahasiswa_router
from routers.dashboard import router as dashboard_router
from routers.mata_kuliah import router as mata_kuliah_router
from routers.ujian import router as ujian_router
from routers.submission import router as submission_router, files_router as submission_files_router
from routers.hasil import router as hasil_router
from routers.analytics import router as analytics_router

app.include_router(auth_router)
app.include_router(upload_router)
app.include_router(mahasiswa_router)
app.include_router(dashboard_router)
app.include_router(mata_kuliah_router)
app.include_router(ujian_router)
app.include_router(submission_files_router)
app.include_router(submission_router)
app.include_router(hasil_router)
app.include_router(analytics_router)


# ============================================================
# System Endpoints
# ============================================================

@app.get("/health", tags=["System"])
async def health_check():
    """
    Health check endpoint untuk Docker healthcheck dan monitoring.
    Mengembalikan status 200 jika aplikasi berjalan normal.
    """
    return {
        "status": "ok",
        "service": "AI Exam Assessment System",
        "version": "1.0.0",
        "environment": settings.environment,
    }


@app.get("/", tags=["System"])
async def root():
    """Root endpoint — informasi API."""
    return {
        "message": "AI Exam Assessment System API",
        "version": "1.0.0",
        "docs": "/docs",
        "health": "/health",
    }
