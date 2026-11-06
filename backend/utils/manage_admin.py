"""
utils/manage_admin.py — CLI Manajemen Akun Admin / Dosen
AI Exam Assessment System

Contoh penggunaan:
  # Menampilkan daftar akun:
  docker compose exec fastapi-backend python -m utils.manage_admin --list

  # Membuat akun baru:
  docker compose exec fastapi-backend python -m utils.manage_admin --create --email dosen@exam.local --password dosen123 --nama "Dosen Pengampu"

  # Reset password akun:
  docker compose exec fastapi-backend python -m utils.manage_admin --reset-password --email dosen@exam.local --password password_baru
"""

import sys
import os
import argparse

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

import bcrypt
from database import SessionLocal
from models.admin import Admin


def get_password_hash(password: str) -> str:
    """Hash password menggunakan bcrypt."""
    password_bytes = password.encode("utf-8")
    salt = bcrypt.gensalt()
    return bcrypt.hashpw(password_bytes, salt).decode("utf-8")


def list_admins():
    db = SessionLocal()
    try:
        admins = db.query(Admin).order_by(Admin.id).all()
        print("\n=== DAFTAR AKUN ADMIN / DOSEN ===")
        print(f"{'ID':<5} | {'Nama':<25} | {'Email':<30} | {'Dibuat Pada'}")
        print("-" * 80)
        for a in admins:
            print(f"{a.id:<5} | {a.nama:<25} | {a.email:<30} | {a.created_at}")
        print("-" * 80 + "\n")
    finally:
        db.close()


def create_admin(email: str, password: str, nama: str):
    db = SessionLocal()
    try:
        clean_email = email.strip().lower()
        existing = db.query(Admin).filter(Admin.email == clean_email).first()
        if existing:
            print(f"❌ Gagal: Akun dengan email '{clean_email}' sudah ada!")
            return False

        admin = Admin(
            nama=nama.strip(),
            email=clean_email,
            hashed_password=get_password_hash(password),
        )
        db.add(admin)
        db.commit()
        db.refresh(admin)
        print(f"✅ Berhasil membuat akun baru!")
        print(f"   ID   : {admin.id}")
        print(f"   Nama : {admin.nama}")
        print(f"   Email: {admin.email}")
        return True
    except Exception as e:
        db.rollback()
        print(f"❌ Error saat membuat akun: {e}")
        return False
    finally:
        db.close()


def reset_password(email: str, new_password: str):
    db = SessionLocal()
    try:
        clean_email = email.strip().lower()
        admin = db.query(Admin).filter(Admin.email == clean_email).first()
        if not admin:
            print(f"❌ Akun dengan email '{clean_email}' tidak ditemukan!")
            return False

        admin.hashed_password = get_password_hash(new_password)
        db.commit()
        print(f"✅ Password untuk akun '{clean_email}' berhasil direset!")
        return True
    except Exception as e:
        db.rollback()
        print(f"❌ Error saat reset password: {e}")
        return False
    finally:
        db.close()


def main():
    parser = argparse.ArgumentParser(description="Manajemen Akun Admin/Dosen Exam AI System")
    parser.add_argument("--list", action="store_true", help="Tampilkan semua akun admin/dosen")
    parser.add_argument("--create", action="store_true", help="Buat akun baru")
    parser.add_argument("--reset-password", action="store_true", help="Reset password akun")
    parser.add_argument("--email", type=str, help="Email akun")
    parser.add_argument("--password", type=str, help="Password akun")
    parser.add_argument("--nama", type=str, default="Dosen Pengampu", help="Nama pengguna (default: Dosen Pengampu)")

    args = parser.parse_args()

    if args.list:
        list_admins()
    elif args.create:
        if not args.email or not args.password:
            print("❌ Parameter --email dan --password wajib diisi untuk membuat akun.")
            sys.exit(1)
        create_admin(args.email, args.password, args.nama)
    elif args.reset_password:
        if not args.email or not args.password:
            print("❌ Parameter --email dan --password (password baru) wajib diisi untuk reset password.")
            sys.exit(1)
        reset_password(args.email, args.password)
    else:
        parser.print_help()


if __name__ == "__main__":
    main()
