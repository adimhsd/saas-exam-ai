"""
utils/seed_admin.py — Script untuk membuat data admin default
AI Exam Assessment System

Jalankan script ini setelah migrasi database pertama kali:
  python -m utils.seed_admin

Script ini membuat akun admin default dengan kredensial:
  Email   : admin@exam.local
  Password: admin123  ← WAJIB DIGANTI setelah login pertama!

PERINGATAN: Segera ganti password setelah login pertama!
"""

import sys
import os

# Tambahkan direktori backend ke sys.path
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

import bcrypt
from sqlalchemy.orm import Session
from database import SessionLocal, engine
from models.admin import Admin


def get_password_hash(password: str) -> str:
    """Hash password menggunakan bcrypt."""
    password_bytes = password.encode("utf-8")
    salt = bcrypt.gensalt()
    hashed = bcrypt.hashpw(password_bytes, salt)
    return hashed.decode("utf-8")


def seed_admin(db: Session) -> None:
    """
    Buat akun admin default jika belum ada.
    Tidak akan membuat duplikat jika admin sudah exist.
    """
    # Konfigurasi admin default
    default_email = os.environ.get("DEFAULT_ADMIN_EMAIL", "admin@exam.local")
    default_password = os.environ.get("DEFAULT_ADMIN_PASSWORD", "admin123")
    default_nama = os.environ.get("DEFAULT_ADMIN_NAMA", "Administrator")

    # Cek apakah admin dengan email ini sudah ada
    existing_admin = db.query(Admin).filter(Admin.email == default_email).first()

    if existing_admin:
        print(f"ℹ️  Admin dengan email '{default_email}' sudah ada — skip seeding.")
        return

    # Buat admin baru
    admin = Admin(
        nama=default_nama,
        email=default_email,
        hashed_password=get_password_hash(default_password),
    )

    db.add(admin)
    db.commit()
    db.refresh(admin)

    print("✅ Admin default berhasil dibuat!")
    print(f"   Email   : {default_email}")
    print(f"   Password: {default_password}")
    print("")
    print("⚠️  PERINGATAN: Segera ganti password setelah login pertama!")
    print("   Gunakan fitur 'Ganti Password' di dashboard admin.")


def main():
    """Entry point untuk menjalankan seed script."""
    print("=== AI Exam Assessment System — Database Seeder ===")
    print("Membuat data admin default...")
    print("")

    db = SessionLocal()
    try:
        seed_admin(db)
    except Exception as e:
        print(f"❌ Error saat seeding: {e}")
        db.rollback()
        sys.exit(1)
    finally:
        db.close()


if __name__ == "__main__":
    main()
