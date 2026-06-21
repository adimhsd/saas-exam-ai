# 🎓 AI Exam Assessment System

[![Tech Stack](https://img.shields.io/badge/Stack-Next.js%20%7C%20FastAPI%20%7C%20PostgreSQL%20%7C%20Redis-blue)](https://github.com/adimhsd/exam-ai-system)
[![License](https://img.shields.io/badge/License-Proprietary-red)](LICENSE)
[![Cloudflare Turnstile](https://img.shields.io/badge/Security-Cloudflare%20Turnstile-orange)](https://www.cloudflare.com/products/turnstile/)
[![Docker Compose](https://img.shields.io/badge/Deployment-Docker%20Compose-blueviolet)](docker-compose.yml)

Platform modern berbasis kecerdasan buatan untuk mengotomatisasi pemeriksaan dan penilaian lembar jawaban ujian essay mahasiswa dalam format PDF. Dirancang khusus untuk efisiensi dosen, objektivitas penilaian, dan integrasi digital instan.

---

## 🌟 Fitur Utama & Pembaruan Sistem

- **Form Upload PWA Pintar**: Portal pengunggahan lembar jawaban PDF untuk mahasiswa yang ramah perangkat seluler (*mobile-friendly*) dan mendukung kemampuan luring (*offline fallback*).
- **Panduan Penulisan & Pemindaian Terpadu (`/upload/panduan`)**: Halaman panduan komprehensif bagi mahasiswa agar penulisan format jawaban (Nama, NIM, penanda `Jawaban No. X`) dan proses pemindaian menggunakan aplikasi CamScanner memenuhi standar pengenalan AI secara optimal.
- **Pendeteksi Bot Terintegrasi (Cloudflare Turnstile)**: Proteksi keamanan tingkat tinggi non-interaktif pada halaman `/login` untuk menghalau serangan bot dan brute-force tanpa menurunkan kenyamanan pengguna asli.
- **Ekstraksi OCR & AI Scoring Otomatis**: Pipeline asinkron yang mengekstrak tulisan tangan menggunakan **Datalab API** dan menganalisis esensi jawaban menggunakan **OpenAI GPT-4.1 mini** berdasarkan rubrik penilaian dosen.
- **Notifikasi Hasil Penilaian Instan**: Hasil koreksi berupa nilai numerik, persentase kecocokan, dan komentar umpan balik dikirimkan langsung ke email resmi mahasiswa via **Resend API**.
- **Dashboard Admin & Kontrol Ujian Terpusat**:
  - Manajemen ujian (pembuatan, aktivasi, penutupan, dan pengubahan nama ujian secara dinamis).
  - Validasi kelas wajib dari database mahasiswa (tanpa input kelas manual).
  - Mode Tema Dinamis (*Light / Dark Mode*) dengan deteksi preferensi sistem.
  - Halaman Pengaturan Profil Admin untuk memodifikasi Nama, Email, Password secara manual, serta unggah Foto Profil berbasis enkripsi Base64 yang langsung merender avatar di header.

---

## 🛠️ Tech Stack

| Layer | Teknologi | Deskripsi |
| :--- | :--- | :--- |
| **Frontend** | Next.js (App Router) + TailwindCSS | Dashboard responsif & Web App PWA |
| **Backend** | FastAPI (Python 3.11) | RESTful API berkinerja tinggi |
| **Queue** | Celery + Redis | Manajemen antrian pemrosesan dokumen asinkron |
| **Database** | PostgreSQL | Penyimpanan data relasional |
| **OCR Service** | Datalab API | Ekstraksi tulisan tangan ke text terstruktur |
| **AI Engine** | OpenAI GPT-4.1 mini | Evaluasi esai cerdas & objektif |
| **Storage** | Google Drive API (Service Account) | Penyimpanan arsip berkas PDF lembar jawaban |
| **Email Service** | Resend API | Pengiriman email umpan balik otomatis |
| **Reverse Proxy** | Nginx | Keamanan lalu lintas data dan SSL termination |
| **Deployment** | Docker Compose | Kontainerisasi multi-service terpadu |

---

## 📁 Struktur Folder

```text
ai-exam-system/
├── docker-compose.yml       # Konfigurasi orkestrasi seluruh service Docker
├── .env.example             # Template file environment variables
├── .gitignore               # Aturan pengabaian Git (root & sub-direktori)
├── README.md                # Dokumentasi utama proyek
│
├── backend/                 # Backend Service (FastAPI + Celery Workers)
│   ├── Dockerfile
│   ├── requirements.txt     # Dependensi Python library
│   ├── main.py              # Entry point inisialisasi aplikasi FastAPI
│   ├── config.py            # Konfigurasi berbasis Pydantic Settings
│   ├── database.py          # Konfigurasi koneksi engine PostgreSQL
│   ├── models/              # Entity model database SQLAlchemy
│   ├── schemas/             # Validasi request & response schema Pydantic
│   ├── routers/             # Endpoint handlers API
│   ├── services/            # Logika integrasi API eksternal (GPT, Datalab, Drive, Resend)
│   └── workers/             # Definisi queue worker tugas asinkron Celery
│
├── frontend/                # Frontend Service (Next.js App)
│   ├── Dockerfile
│   ├── package.json         # Dependensi node packages
│   ├── next.config.js       # Konfigurasi routing & env Next.js
│   ├── tailwind.config.js   # Kustomisasi tema warna CSS
│   ├── public/
│   │   ├── manifest.json    # Konfigurasi aplikasi PWA
│   │   └── sw.js            # Service worker untuk offline caching
│   ├── app/
│   │   ├── page.tsx         # Landing Page utama
│   │   ├── login/           # Halaman login berproteksi Turnstile
│   │   ├── upload/          # Halaman portal pengumpulan berkas mahasiswa
│   │   └── dashboard/       # Area administrasi dosen & asisten
│   └── components/          # Reusable React components (Sidebar, badge, dll.)
│
└── nginx/
    └── nginx.conf           # Konfigurasi reverse proxy & routing upstream
```

---

## 🚀 Panduan Instalasi & Deployment (VPS / Lokal)

### 1. Persiapan Proyek & Kloning

```bash
# Kloning repositori
git clone https://github.com/adimhsd/exam-ai-system.git
cd exam-ai-system/ai-exam-system

# Salin template file environment variable
cp .env.example .env
```

### 2. Konfigurasi Lingkungan (`.env`)

Buka file `.env` menggunakan editor teks (seperti `nano` atau `vim`) dan isi seluruh variabel penting berikut:

```env
# Database & Cache
DATABASE_URL=postgresql://examuser:exampassword@postgres:5432/aiexam
POSTGRES_DB=aiexam
POSTGRES_USER=examuser
POSTGRES_PASSWORD=exampassword
REDIS_URL=redis://redis:6379/0

# API Keys Eksternal
OPENAI_API_KEY=sk-proj-xxx              # OpenAI API Key
DATALAB_API_KEY=xxx                     # Datalab API Key
RESEND_API_KEY=re_xxx                   # Resend API Key

# Cloudflare Turnstile (Security)
TURNSTILE_SECRET_KEY=0x4AAA...           # Secret Key dari Cloudflare
NEXT_PUBLIC_TURNSTILE_SITE_KEY=0x4AAA... # Site Key dari Cloudflare

# Google Drive Service Account
GOOGLE_SERVICE_ACCOUNT_JSON={"type":"service_account",...}
GOOGLE_DRIVE_FOLDER_ID=xxx

# JWT Config
JWT_SECRET_KEY=generate_dengan_openssl_rand_hex_32
```

### 3. Kompilasi & Menjalankan Kontainer Docker

```bash
# Bangun kontainer dan jalankan semua service di background
docker compose up --build -d

# Periksa status seluruh container
docker compose ps

# Memantau log aplikasi secara real-time
docker compose logs -f
```

### 4. Inisialisasi Skema Database & Admin Default

```bash
# Jalankan migrasi schema database PostgreSQL via Alembic
docker compose exec fastapi-backend alembic upgrade head

# Inisialisasi akun admin default
docker compose exec fastapi-backend python -m utils.seed_admin
```

---

## 🌐 Jalur Akses Aplikasi

Secara bawaan, aplikasi dipetakan ke port-port lokal berikut setelah kontainer aktif:

| Akses Layanan | URL Lokal | Deskripsi |
| :--- | :--- | :--- |
| **Landing Page & Portal Upload** | `http://localhost:3000` | Tampilan utama sistem & instruksi |
| **Halaman Login Admin** | `http://localhost:3000/login` | Akses autentikasi dosen berproteksi bot |
| **Dashboard Area** | `http://localhost:3000/dashboard` | Pengaturan ujian, review nilai & statistik |
| **Swagger API Docs** | `http://localhost:8000/docs` | Dokumentasi & pengujian endpoint interaktif |

---

## 🔄 Alur Kerja Sistem (Workflow)

```mermaid
graph TD
    A[Mahasiswa Upload PDF Jawaban] -->|FastAPI Validasi & Magic Bytes Check| B[Simpan di Google Drive]
    B -->|Buat Entri Antrian| C[Redis Message Broker]
    C -->|Trigger Task Asinkron| D[Celery Worker: Ekstraksi OCR via Datalab]
    D -->|Koreksi Cerdas & Akurasi Rubrik| E[Celery Worker: AI Scoring via GPT-4.1 mini]
    E -->|Distribusi Hasil Penilaian| F[Celery Worker: Email Umpan Balik via Resend]
    F -->|Hasil Sampai| G[Mahasiswa Terima PDF & Nilai di Email Kampus]
```

---

## 🔒 Konfigurasi Skala Validasi OCR (Confidence Score)

Sistem menggunakan filter bertingkat berdasarkan tingkat keyakinan pembacaan teks tulisan tangan oleh OCR:

| Ambang Nilai | Status Sistem | Deskripsi Tindakan |
| :--- | :--- | :--- |
| **Score ≥ 80%** | `OCR_SUCCESS` | Kategori tulisan sangat jelas. Proses berjalan otomatis hingga pengiriman email nilai. |
| **Score 60% – 79%** | `NEEDS_REVIEW` | Kategori kurang terbaca. Email verifikasi terkirim, namun dosen wajib me-review di Dashboard. |
| **Score < 60%** | `FAILED_OCR` | Kategori buram/tidak terbaca. Alur otomatis dihentikan, dosen wajib memasukkan nilai manual. |

---

## 📝 Lisensi & Hak Cipta

Proprietary — **AI Exam Assessment System © 2026**
Dikembangkan secara resmi oleh [adi-muhamad.my.id](https://adi-muhamad.my.id) untuk deployment pada subdomain [exam.adi-muhamad.my.id](https://exam.adi-muhamad.my.id). Hak cipta dilindungi undang-undang.
