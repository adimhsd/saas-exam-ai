# 🎓 AI Exam Assessment System (`exam.adi-muhamad.my.id`)

[![Tech Stack](https://img.shields.io/badge/Stack-Next.js%20%7C%20FastAPI%20%7C%20PostgreSQL%20%7C%20Redis-E95420)](https://github.com/adimhsd/exam.adi-muhamad.my.id)
[![Theme](https://img.shields.io/badge/UI%20Theme-Ubuntu%20Yaru%20Light%20%2F%20Dark-77216F)](ubuntu-yaru-theme.md)
[![Cloudflare Turnstile](https://img.shields.io/badge/Security-Cloudflare%20Turnstile-orange)](https://www.cloudflare.com/products/turnstile/)
[![Docker Compose](https://img.shields.io/badge/Deployment-Docker%20Compose-blueviolet)](docker-compose.yml)

Platform modern berbasis kecerdasan buatan untuk mengotomatisasi pemeriksaan dan penilaian lembar jawaban ujian essay mahasiswa dalam format PDF. Dirancang khusus untuk efisiensi dosen, objektivitas penilaian, dan integrasi digital instan pada ekosistem [adi-muhamad.my.id](https://adi-muhamad.my.id).

---

## 🌟 Fitur Utama & Pembaruan Sistem

- **Desain Antarmuka Ubuntu Yaru Theme (Light & Dark Mode)**:
  - Mengadopsi pedoman [ubuntu-yaru-theme.md](ubuntu-yaru-theme.md) secara konsisten di seluruh halaman publik maupun 14 halaman Dashboard Admin.
  - Palet *Warm Neutral Grey* (`#FAFAFA` / `#FFFFFF` di Yaru Light; `#1E1E1E` / `#2C2C2C` / `#242424` di Yaru Dark), aksen identitas **Ubuntu Orange (`#E95420`)** dan **Canonical Aubergine (`#77216F` / `#2C001E`)**, serta tipografi **Ubuntu** & **Ubuntu Mono**.
  - Tombol switcher tema (`ThemeToggle`) tersedia di Navbar Landing Page, Login, Portal Upload, Panduan, dan Topbar Dashboard Admin, dengan sinkronisasi preferensi (`adi_lp_theme`) lintas subdomain `.adi-muhamad.my.id` tanpa *flash of light theme*.
- **Identitas Visual & Aset PWA Lengkap**:
  - Logo aplikasi baru (`logo-app.png`), multi-resolusi `favicon.ico` (`16x16`, `32x32`, `48x48`), `apple-touch-icon.png` (`180x180`), icon PWA `any` (`192x192`, `512x512`) & `maskable` (`icon-maskable-512.png`), serta *splash screen* PWA (`splash-portrait.png`).
  - Service Worker (`ai-exam-v2`) dengan halaman fallback luring (`/offline.html`) bertema Ubuntu Yaru.
- **Form Upload PWA Pintar**: Portal pengunggahan lembar jawaban PDF untuk mahasiswa dengan lookup NIM otomatis (auto-fill nama, kelas, dan email kampus), validasi batas waktu ujian, serta dukungan *mobile-friendly* dan luring (*offline fallback*).
- **Panduan Penulisan & Pemindaian Terpadu (`/upload/panduan`)**: Halaman panduan komprehensif bagi mahasiswa agar penulisan format jawaban (Nama, NIM, penanda `Jawaban No. X`) dan proses pemindaian menggunakan CamScanner memenuhi standar pengenalan AI secara optimal.
- **Pendeteksi Bot Terintegrasi (Cloudflare Turnstile)**: Proteksi keamanan non-interaktif pada halaman `/login` dan `/upload` untuk menghalau serangan bot dan brute-force.
- **Ekstraksi OCR & AI Scoring Otomatis**: Pipeline asinkron yang mengekstrak tulisan tangan menggunakan **Datalab API** dan menganalisis esensi jawaban menggunakan **OpenAI GPT-4.1 mini** berdasarkan rubrik penilaian dosen.
- **Notifikasi Hasil Penilaian Instan**: Hasil koreksi berupa nilai numerik, persentase kecocokan, dan komentar umpan balik dikirimkan langsung ke email resmi mahasiswa via **Resend API**.
- **Dashboard Admin & Kontrol Ujian Terpusat**:
  - Manajemen ujian (pembuatan, aktivasi, penutupan, QR Code + Mode Proyektor kelas, dan manajemen soal/rubrik).
  - Validasi kelas wajib dari database mahasiswa (tanpa input kelas manual).
  - Monitoring antrian sistem, review manual OCR, analytics grafik Recharts (distribusi nilai, performa soal, penggunaan token & estimasi biaya).
  - Halaman Pengaturan Profil Admin untuk memodifikasi Nama, Email, Password, serta unggah Foto Profil.

---

## 🛠️ Tech Stack

| Layer | Teknologi | Deskripsi |
| :--- | :--- | :--- |
| **Frontend** | Next.js 14 (App Router) + TailwindCSS | Dashboard responsif & Web App PWA (Ubuntu Yaru Theme) |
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
exam.adi-muhamad.my.id/
├── docker-compose.yml       # Konfigurasi orkestrasi seluruh service Docker
├── .env.example             # Template file environment variables
├── .gitignore               # Aturan pengabaian Git
├── ubuntu-yaru-theme.md     # Pedoman desain sistem Ubuntu Yaru (Light & Dark)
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
│   ├── tailwind.config.js   # Konfigurasi token warna & font Ubuntu Yaru
│   ├── public/
│   │   ├── favicon.ico      # Favicon multi-resolusi (16/32/48px)
│   │   ├── logo-app.png     # Logo utama aplikasi (256x256 PNG transparan)
│   │   ├── manifest.json    # Konfigurasi aplikasi PWA (Yaru Dark #1E1E1E & #E95420)
│   │   ├── offline.html     # Halaman fallback offline bertema Ubuntu Yaru
│   │   ├── sw.js            # Service worker offline caching (ai-exam-v2)
│   │   └── icons/           # Aset PWA (192, 512, maskable-512, apple-touch, splash)
│   ├── app/
│   │   ├── globals.css      # Master CSS variables Ubuntu Yaru Light & Dark
│   │   ├── layout.tsx       # Root layout, Google Fonts Ubuntu, meta PWA & anti-FOUC
│   │   ├── page.tsx         # Landing Page utama
│   │   ├── login/           # Halaman login dosen berproteksi Turnstile
│   │   ├── upload/          # Portal pengumpulan berkas mahasiswa & panduan scan
│   │   └── dashboard/       # Area administrasi dosen & asisten
│   └── components/          # Reusable React components (Sidebar, ThemeToggle, Modal, dll.)
│
└── nginx/
    └── nginx.conf           # Konfigurasi reverse proxy & routing upstream
```

---

## 🚀 Panduan Instalasi & Deployment (VPS / Lokal)

### 1. Persiapan Proyek & Kloning

```bash
# Kloning repositori
git clone https://github.com/adimhsd/exam.adi-muhamad.my.id.git
cd exam.adi-muhamad.my.id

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
