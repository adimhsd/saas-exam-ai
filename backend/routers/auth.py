"""
routers/auth.py — Endpoint autentikasi admin
AI Exam Assessment System

Endpoint:
- POST /api/auth/login  : Login admin, mendapatkan JWT token
- POST /api/auth/refresh: Refresh token (TODO: implementasi phase 2)
- GET  /api/auth/me     : Informasi admin yang sedang login
"""

from datetime import timedelta

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from config import get_settings
from database import get_db
from models.admin import Admin
from schemas.auth import LoginRequest, TokenResponse, AdminInfo, AdminUpdate
from services.auth_service import (
    create_access_token,
    get_current_admin,
    verify_password,
    get_password_hash,
)

import httpx

settings = get_settings()

router = APIRouter(
    prefix="/api/auth",
    tags=["Autentikasi Admin"],
)


@router.post(
    "/login",
    response_model=TokenResponse,
    summary="Login Admin",
    description="Login dengan email dan password untuk mendapatkan JWT access token.",
)
def login(
    request: LoginRequest,
    db: Session = Depends(get_db),
) -> TokenResponse:
    """
    Endpoint login admin.

    Validasi email dan password terhadap tabel admin di database.
    Jika valid, kembalikan JWT access token dengan masa berlaku 8 jam.

    Error:
    - 401: Kredensial salah (email atau password tidak cocok)
    """
    # Verifikasi Cloudflare Turnstile jika secret key terkonfigurasi
    if settings.turnstile_secret_key:
        if not request.turnstile_token:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Pendeteksi bot: Token Turnstile tidak ditemukan."
            )
        
        try:
            url = "https://challenges.cloudflare.com/turnstile/v0/siteverify"
            response = httpx.post(
                url,
                data={
                    "secret": settings.turnstile_secret_key,
                    "response": request.turnstile_token,
                },
                timeout=5.0,
            )
            if response.status_code == 200:
                result = response.json()
                if not result.get("success", False):
                    raise HTTPException(
                        status_code=status.HTTP_400_BAD_REQUEST,
                        detail="Pendeteksi bot: Verifikasi bot gagal. Silakan coba lagi."
                    )
            else:
                raise HTTPException(
                    status_code=status.HTTP_502_BAD_GATEWAY,
                    detail="Gagal menghubungi layanan verifikasi bot."
                )
        except httpx.RequestError as exc:
            raise HTTPException(
                status_code=status.HTTP_502_BAD_GATEWAY,
                detail="Gagal melakukan verifikasi bot (Jaringan bermasalah)."
            )

    # Cari admin berdasarkan email
    admin = db.query(Admin).filter(Admin.email == request.email).first()

    # Validasi: admin ada dan password cocok
    # Pesan error dibuat SAMA untuk kedua kondisi — cegah enumeration
    if not admin or not verify_password(request.password, admin.hashed_password):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Email atau password salah.",
            headers={"WWW-Authenticate": "Bearer"},
        )

    # Generate JWT token
    expire_hours = settings.jwt_access_token_expire_hours
    access_token = create_access_token(
        data={"sub": admin.email},
        expires_delta=timedelta(hours=expire_hours),
    )

    return TokenResponse(
        access_token=access_token,
        token_type="bearer",
        expires_in=expire_hours * 3600,  # Konversi jam ke detik
    )


@router.get(
    "/me",
    response_model=AdminInfo,
    summary="Info Admin Login",
    description="Mendapatkan informasi akun admin yang sedang login.",
)
def get_me(
    current_admin: Admin = Depends(get_current_admin),
) -> AdminInfo:
    """
    Endpoint untuk mendapatkan informasi admin yang sedang login.
    Memerlukan JWT token yang valid di header Authorization.
    """
    return AdminInfo.model_validate(current_admin)


@router.put(
    "/me",
    response_model=AdminInfo,
    summary="Update Info Admin",
    description="Memperbarui informasi nama, email, password, dan foto profil admin yang sedang login.",
)
def update_me(
    data: AdminUpdate,
    db: Session = Depends(get_db),
    current_admin: Admin = Depends(get_current_admin),
) -> AdminInfo:
    """
    Endpoint untuk memperbarui data admin yang sedang login.
    """
    if data.nama is not None:
        current_admin.nama = data.nama.strip()
    
    if data.email is not None:
        email_clean = data.email.strip().lower()
        if email_clean != current_admin.email:
            # Pastikan email baru tidak duplikat dengan admin lain
            existing = db.query(Admin).filter(Admin.email == email_clean).first()
            if existing:
                raise HTTPException(
                    status_code=status.HTTP_400_BAD_REQUEST,
                    detail="Email sudah digunakan oleh admin lain.",
                )
            current_admin.email = email_clean

    if data.password is not None and data.password.strip():
        current_admin.hashed_password = get_password_hash(data.password)

    if data.foto_profil is not None:
        current_admin.foto_profil = data.foto_profil.strip()

    db.commit()
    db.refresh(current_admin)
    return current_admin


@router.post(
    "/refresh",
    summary="Refresh Token (Coming Soon)",
    description="Endpoint ini akan diimplementasikan di Phase 2.",
)
def refresh_token():
    """
    Placeholder untuk refresh token endpoint.
    Implementasi penuh di Phase 2.
    """
    raise HTTPException(
        status_code=status.HTTP_501_NOT_IMPLEMENTED,
        detail="Fitur refresh token akan tersedia di Phase 2.",
    )
