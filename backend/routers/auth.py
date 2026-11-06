"""
routers/auth.py — Endpoint autentikasi admin
AI Exam Assessment System

Endpoint:
- POST /api/auth/login  : Login admin, mendapatkan JWT token
- POST /api/auth/refresh: Refresh token (TODO: implementasi phase 2)
- GET  /api/auth/me     : Informasi admin yang sedang login
"""

from datetime import timedelta
from typing import List

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from config import get_settings
from database import get_db
from models.admin import Admin
from schemas.auth import (
    LoginRequest,
    TokenResponse,
    AdminInfo,
    AdminUpdate,
    AdminUserItem,
    CreateUserRequest,
    UpdateUserRequest,
)
from services.auth_service import (
    create_access_token,
    get_current_admin,
    verify_password,
    get_password_hash,
)
from utils.validators import validate_turnstile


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
    validate_turnstile(request.turnstile_token)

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


# ============================================================
# Manajemen Akun Admin / Dosen (Web UI)
# ============================================================

@router.get(
    "/users",
    response_model=List[AdminUserItem],
    summary="Daftar Pengguna Admin & Dosen",
    description="Mendapatkan seluruh daftar akun admin dan dosen yang memiliki hak akses dashboard.",
)
def list_admin_users(
    db: Session = Depends(get_db),
    current_admin: Admin = Depends(get_current_admin),
) -> List[AdminUserItem]:
    users = db.query(Admin).order_by(Admin.id.asc()).all()
    return users


@router.post(
    "/users",
    response_model=AdminUserItem,
    status_code=status.HTTP_201_CREATED,
    summary="Buat Akun Admin/Dosen Baru",
    description="Menambahkan akun admin atau dosen pengampu baru ke sistem.",
)
def create_admin_user(
    data: CreateUserRequest,
    db: Session = Depends(get_db),
    current_admin: Admin = Depends(get_current_admin),
) -> AdminUserItem:
    nama = data.nama.strip()
    email = data.email.strip().lower()
    password = data.password.strip()

    if not nama:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Nama pengguna wajib diisi.",
        )
    if not email:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Email wajib diisi.",
        )
    if len(password) < 6:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Password minimal 6 karakter.",
        )

    # Cek duplikasi email
    existing = db.query(Admin).filter(Admin.email == email).first()
    if existing:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Email '{email}' sudah terdaftar dalam sistem.",
        )

    new_user = Admin(
        nama=nama,
        email=email,
        hashed_password=get_password_hash(password),
    )
    db.add(new_user)
    db.commit()
    db.refresh(new_user)
    return new_user


@router.put(
    "/users/{user_id}",
    response_model=AdminUserItem,
    summary="Update Akun Pengguna / Reset Password",
    description="Memperbarui nama, email, atau reset password akun admin/dosen.",
)
def update_admin_user(
    user_id: int,
    data: UpdateUserRequest,
    db: Session = Depends(get_db),
    current_admin: Admin = Depends(get_current_admin),
) -> AdminUserItem:
    user = db.query(Admin).filter(Admin.id == user_id).first()
    if not user:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Pengguna dengan ID {user_id} tidak ditemukan.",
        )

    if data.nama is not None:
        nama = data.nama.strip()
        if not nama:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Nama tidak boleh kosong.",
            )
        user.nama = nama

    if data.email is not None:
        email = data.email.strip().lower()
        if not email:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Email tidak boleh kosong.",
            )
        if email != user.email:
            existing = db.query(Admin).filter(Admin.email == email).first()
            if existing:
                raise HTTPException(
                    status_code=status.HTTP_400_BAD_REQUEST,
                    detail=f"Email '{email}' sudah digunakan akun lain.",
                )
            user.email = email

    if data.password is not None and data.password.strip():
        pwd = data.password.strip()
        if len(pwd) < 6:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Password baru minimal 6 karakter.",
            )
        user.hashed_password = get_password_hash(pwd)

    db.commit()
    db.refresh(user)
    return user


@router.delete(
    "/users/{user_id}",
    summary="Hapus Akun Admin/Dosen",
    description="Menghapus akun admin/dosen dari sistem. Tidak dapat menghapus akun sendiri.",
)
def delete_admin_user(
    user_id: int,
    db: Session = Depends(get_db),
    current_admin: Admin = Depends(get_current_admin),
) -> dict:
    if user_id == current_admin.id:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Anda tidak dapat menghapus akun Anda sendiri yang sedang aktif digunakan.",
        )

    user = db.query(Admin).filter(Admin.id == user_id).first()
    if not user:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Pengguna dengan ID {user_id} tidak ditemukan.",
        )

    user_nama = user.nama
    db.delete(user)
    db.commit()
    return {"message": f"Akun '{user_nama}' berhasil dihapus."}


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
