#!/usr/bin/env python3
"""
Script test koneksi Google Drive
Jalankan dari direktori backend/:
  python3 test_drive_connection.py
"""

import sys
import os

# Tambahkan direktori backend ke path
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

print("=" * 60)
print("  AI Exam Assessment System — Google Drive Connection Test")
print("=" * 60)
print()

# Load config
from config import get_settings
settings = get_settings()

print(f"🔧 Konfigurasi yang terdeteksi:")
print(f"   GOOGLE_DRIVE_FOLDER_ID: {settings.google_drive_folder_id or '[KOSONG]'}")

sa_json = settings.google_service_account_json
if sa_json and sa_json != "{}":
    import json
    try:
        sa_data = json.loads(sa_json)
        print(f"   SERVICE_ACCOUNT_EMAIL  : {sa_data.get('client_email', '[tidak ditemukan]')}")
        print(f"   PROJECT_ID             : {sa_data.get('project_id', '[tidak ditemukan]')}")
    except json.JSONDecodeError:
        print(f"   SERVICE_ACCOUNT_JSON   : ❌ JSON tidak valid!")
        sys.exit(1)
else:
    print(f"   SERVICE_ACCOUNT_JSON   : ❌ KOSONG — set di .env!")
    sys.exit(1)

print()
print("🔌 Mencoba koneksi ke Google Drive...")
print()

# Jalankan test
from services.google_drive_service import test_drive_connection

result = test_drive_connection()

print(f"Status   : {'✅ BERHASIL' if result['success'] else '❌ GAGAL'}")
print(f"Pesan    : {result['message']}")
print()

if result['success']:
    print(f"Detail:")
    print(f"  Service Account : {result.get('service_account_email')}")
    print(f"  Folder Root     : {result.get('root_folder_name')} (id={result.get('root_folder_id')})")
    print(f"  Folder Accessible: {'Ya' if result.get('root_folder_accessible') else 'Tidak'}")
    print()
    print("✅ Google Drive Integration siap digunakan!")
else:
    print("❌ Periksa:")
    print("   1. GOOGLE_SERVICE_ACCOUNT_JSON valid di .env")
    print("   2. GOOGLE_DRIVE_FOLDER_ID valid di .env")
    print(f"   3. Folder telah di-share ke service account:")
    print(f"      {result.get('service_account_email') or 'ai-exam-uploader@ai-exam-system-499801.iam.gserviceaccount.com'}")
    sys.exit(1)
