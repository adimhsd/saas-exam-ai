import os
import sys

# Pastikan path modul terkonfigurasi untuk mengimpor dari backend
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

from database import SessionLocal
from models.mahasiswa import Mahasiswa
from models.submission import Submission

def run():
    db = SessionLocal()
    try:
        # Cari mahasiswa berdasarkan NIM
        m = db.query(Mahasiswa).filter(Mahasiswa.nim == "12345").first()
        if not m:
            print("Mahasiswa dengan NIM 12345 tidak ditemukan.")
            return
        
        print(f"Mahasiswa ditemukan: {m.nama} (NIM: {m.nim})")
        
        # Cari submission untuk mahasiswa tersebut
        sub = db.query(Submission).filter(Submission.mahasiswa_id == m.id).first()
        if not sub:
            print(f"Tidak ada submission untuk Mahasiswa ID {m.id} ({m.nama})")
            return
            
        print(f"Submission ditemukan ID: {sub.id}, Status Saat Ini: {sub.status}")
        
        # Ubah status submission ke NEEDS_REVIEW
        sub.status = "NEEDS_REVIEW"
        
        # Juga pastikan hasil penilaian bersifat sementara agar bisa direview
        if sub.hasil_penilaian:
            sub.hasil_penilaian.is_sementara = True
            print("Status HasilPenilaian diubah menjadi Sementara (is_sementara = True)")
            
        db.commit()
        print("Berhasil memperbarui status submission mahasiswa menjadi NEEDS_REVIEW!")
        
    except Exception as e:
        db.rollback()
        print(f"Terjadi kesalahan saat memproses database: {e}")
    finally:
        db.close()

if __name__ == "__main__":
    run()
