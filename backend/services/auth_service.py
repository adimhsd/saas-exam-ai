"""
services/auth_service.py — Layanan autentikasi JWT
AI Exam Assessment System

Menyediakan fungsi-fungsi untuk:
- Hashing dan verifikasi password (bcrypt)
- Generate dan verifikasi JWT token
- Dependency FastAPI untuk proteksi endpoint admin
"""

from datetime import datetime, timedelta, timezone
from typing import Optional

import bcrypt
from fastapi import Depends, HTTPException, status
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from jose import JWTError, jwt
from sqlalchemy.orm import Session

from config import get_settings
from database import get_db
from models.admin import Admin

settings = get_settings()

# Skema Bearer token untuk dokumentasi Swagger
bearer_scheme = HTTPBearer()


# ============================================================
# Fungsi Password
# ============================================================

def get_password_hash(password: str) -> str:
    """
    Hash password menggunakan bcrypt.
    Selalu gunakan fungsi ini — JANGAN simpan plain text!
    """
    password_bytes = password.encode("utf-8")
    salt = bcrypt.gensalt()
    hashed = bcrypt.hashpw(password_bytes, salt)
    return hashed.decode("utf-8")


def verify_password(plain_password: str, hashed_password: str) -> bool:
    """
    Verifikasi password plain text terhadap hash yang tersimpan di DB.
    Return True jika cocok, False jika tidak.
    """
    try:
        return bcrypt.checkpw(
            plain_password.encode("utf-8"),
            hashed_password.encode("utf-8"),
        )
    except Exception:
        return False


# ============================================================
# Fungsi JWT Token
# ============================================================

def create_access_token(
    data: dict,
    expires_delta: Optional[timedelta] = None,
) -> str:
    """
    Generate JWT access token.

    Args:
        data: Dictionary yang akan di-encode dalam token (misal: {"sub": email})
        expires_delta: Durasi token berlaku. Default dari konfigurasi (8 jam).

    Returns:
        JWT token sebagai string
    """
    to_encode = data.copy()

    if expires_delta:
        expire = datetime.now(timezone.utc) + expires_delta
    else:
        expire = datetime.now(timezone.utc) + timedelta(
            hours=settings.jwt_access_token_expire_hours
        )

    to_encode.update({"exp": expire, "iat": datetime.now(timezone.utc)})

    encoded_jwt = jwt.encode(
        to_encode,
        settings.jwt_secret_key,
        algorithm=settings.jwt_algorithm,
    )
    return encoded_jwt


def verify_token(token: str) -> Optional[str]:
    """
    Verifikasi JWT token dan kembalikan email admin jika valid.

    Args:
        token: JWT token string

    Returns:
        Email admin dari payload token, atau None jika tidak valid

    Raises:
        HTTPException 401 jika token tidak valid atau expired
    """
    credentials_exception = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Token tidak valid atau sudah expired. Silakan login kembali.",
        headers={"WWW-Authenticate": "Bearer"},
    )

    try:
        payload = jwt.decode(
            token,
            settings.jwt_secret_key,
            algorithms=[settings.jwt_algorithm],
        )
        email: Optional[str] = payload.get("sub")
        if email is None:
            raise credentials_exception
        return email
    except JWTError:
        raise credentials_exception


# ============================================================
# FastAPI Dependency — Proteksi Endpoint Admin
# ============================================================

def get_current_admin(
    credentials: HTTPAuthorizationCredentials = Depends(bearer_scheme),
    db: Session = Depends(get_db),
) -> Admin:
    """
    FastAPI dependency untuk memproteksi endpoint admin.
    Verifikasi JWT token dari header Authorization: Bearer <token>

    Penggunaan:
        @router.get("/protected")
        def protected_route(admin: Admin = Depends(get_current_admin)):
            ...

    Returns:
        Instance Admin dari database

    Raises:
        HTTPException 401 jika token tidak valid
        HTTPException 404 jika admin tidak ditemukan di database
    """
    # Verifikasi token dan ambil email
    email = verify_token(credentials.credentials)

    # Cari admin di database
    admin = db.query(Admin).filter(Admin.email == email).first()
    if admin is None:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Akun admin tidak ditemukan.",
            headers={"WWW-Authenticate": "Bearer"},
        )

    return admin
