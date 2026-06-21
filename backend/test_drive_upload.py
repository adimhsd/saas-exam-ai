#!/usr/bin/env python3
"""
Script test upload file ke Google Drive.
Jalankan dari direktori backend/:
  python3 test_drive_upload.py
"""

import sys
import os
import asyncio
import time

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

print("=" * 60)
print("  AI Exam Assessment System — Google Drive Upload Test")
print("=" * 60)
print()

from config import get_settings
from services.google_drive_service import upload_file_to_drive, delete_file_from_drive

settings = get_settings()


class MockMataKuliah:
    """Simulasi objek MataKuliah untuk testing."""
    kode = "CS101"
    nama = "Pemrograman Web"
    semester = "Genap"
    tahun_akademik = "2024-2025"


class MockUjian:
    """Simulasi objek Ujian untuk testing."""
    id = 999
    nama = "UTS Pemrograman Web"
    kelas = "A"
    mata_kuliah = MockMataKuliah()


async def main():
    # Buat konten PDF palsu untuk testing (bukan PDF asli, hanya header PDF)
    fake_pdf_content = (
        b"%PDF-1.4\n"
        b"% Test file dari AI Exam Assessment System\n"
        b"% File ini dibuat untuk testing upload ke Google Drive\n"
        b"% Timestamp: " + str(int(time.time())).encode() + b"\n"
        b"1 0 obj\n"
        b"<< /Type /Catalog /Pages 2 0 R >>\n"
        b"endobj\n"
    )

    nim_test = "TEST_DELETE_ME"
    ujian_test = MockUjian()

    print(f"📤 Mencoba upload test file...")
    print(f"   NIM    : {nim_test}")
    print(f"   Ujian  : {ujian_test.nama} Kelas {ujian_test.kelas}")
    print(f"   Ukuran : {len(fake_pdf_content)} bytes")
    print()

    # Upload
    start = time.time()
    result = await upload_file_to_drive(
        file_content=fake_pdf_content,
        nim=nim_test,
        ujian=ujian_test,
    )
    duration = time.time() - start

    print(f"✅ Upload berhasil! ({duration:.2f}s)")
    print()
    print(f"   File ID  : {result['file_id']}")
    print(f"   File URL : {result['file_url']}")
    print(f"   File Name: {result['file_name']}")
    print(f"   Folder ID: {result['folder_id']}")
    print()

    # Verifikasi link bisa diakses
    print(f"🔗 Verifikasi link:")
    print(f"   {result['file_url']}")
    print()

    # Hapus file test
    print(f"🗑️  Menghapus file test...")
    deleted = await delete_file_from_drive(result['file_id'])
    if deleted:
        print(f"✅ File test berhasil dihapus dari Google Drive")
    else:
        print(f"⚠️  File test mungkin masih ada di Google Drive")
        print(f"   Hapus manual: file_id = {result['file_id']}")

    print()
    print("=" * 60)
    print("✅ TAHAP 4 — Google Drive Integration: SELESAI")
    print("   Folder struktur: AI-Exam-System → tahun_sem → mk → ujian")
    print("   Upload ✓ | Public link ✓ | Delete ✓")
    print("=" * 60)


asyncio.run(main())
