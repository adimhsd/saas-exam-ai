"""
schemas/auth.py — Pydantic schemas untuk autentikasi admin
AI Exam Assessment System

Schema yang digunakan untuk validasi request/response
endpoint autentikasi JWT.
"""

from typing import Optional
from pydantic import BaseModel


class LoginRequest(BaseModel):
    """Schema request untuk login admin."""

    email: str  # Validasi format email dilakukan di router
    password: str
    turnstile_token: Optional[str] = None

    model_config = {
        "json_schema_extra": {
            "example": {
                "email": "admin@exam.local",
                "password": "admin123",
                "turnstile_token": "some-token",
            }
        }
    }


class TokenResponse(BaseModel):
    """Schema response setelah login berhasil."""

    access_token: str
    token_type: str = "bearer"
    expires_in: int  # Durasi token dalam detik


class AdminInfo(BaseModel):
    """Schema informasi admin yang sedang login."""

    id: int
    nama: str
    email: str
    foto_profil: Optional[str] = None

    model_config = {"from_attributes": True}


class AdminUpdate(BaseModel):
    """Schema request untuk update informasi admin."""

    nama: Optional[str] = None
    email: Optional[str] = None
    password: Optional[str] = None
    foto_profil: Optional[str] = None
