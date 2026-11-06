# FastAPI App Entrypoint & Architecture Docs

> 28 nodes · cohesion 0.08

## Key Concepts

- **main.py** (29 connections) — `backend/main.py`
- **general_exception_handler()** (6 connections) — `backend/main.py`
- **rate_limit_handler()** (6 connections) — `backend/main.py`
- **health_check()** (3 connections) — `backend/main.py`
- **lifespan()** (3 connections) — `backend/main.py`
- **root()** (3 connections) — `backend/main.py`
- **fastapi_responses** (3 connections)
- **get** (2 connections)
- **Request** (2 connections)
- **exception_handler** (2 connections)
- **JSONResponse** (2 connections)
- **Cloudflare Tunnel Ingress (exam.adi-muhamad.my.id -> :80)** (2 connections) — `SERVER_ARCHITECTURE_AND_PORTS.md`
- **slowapi** (2 connections)
- **slowapi_util** (2 connections)
- **Exception** (1 connections)
- **main.py — Entry point FastAPI AI Exam Assessment System Mengintegrasikan semua…** (1 connections) — `backend/main.py`
- **Handler untuk rate limit exceeded — tampilkan pesan dalam Bahasa Indonesia.** (1 connections) — `backend/main.py`
- **Handler untuk exception yang tidak tertangkap.** (1 connections) — `backend/main.py`
- **Health check endpoint untuk Docker healthcheck dan monitoring. Mengembalikan…** (1 connections) — `backend/main.py`
- **Root endpoint — informasi API.** (1 connections) — `backend/main.py`
- **Lifecycle context manager — dijalankan saat startup dan shutdown.** (1 connections) — `backend/main.py`
- **Backend Python Dependencies (FastAPI, Celery, SQLAlchemy, OpenAI, Resend)** (1 connections) — `backend/requirements.txt`
- **contextlib** (1 connections)
- **fastapi_middleware_cors** (1 connections)
- **RateLimitExceeded** (1 connections)
- *... and 3 more nodes in this community*

## Relationships

- [Ujian, Mahasiswa & Auth Pydantic Schemas](Ujian,_Mahasiswa_&_Auth_Pydantic_Schemas.md) (6 shared connections)
- [Pydantic App Settings & Pipeline Test](Pydantic_App_Settings_&_Pipeline_Test.md) (2 shared connections)
- [Mahasiswa CRUD & CSV Import/Export Router](Mahasiswa_CRUD_&_CSV_Import-Export_Router.md) (2 shared connections)
- [Hasil Penilaian & Score Override Router](Hasil_Penilaian_&_Score_Override_Router.md) (2 shared connections)
- [Celery Queue Status & Dispatch Service](Celery_Queue_Status_&_Dispatch_Service.md) (1 shared connections)
- [Alembic Schema Versions & Dashboard Stats Router](Alembic_Schema_Versions_&_Dashboard_Stats_Router.md) (1 shared connections)
- [Mata Kuliah & Admin Profile Endpoints](Mata_Kuliah_&_Admin_Profile_Endpoints.md) (1 shared connections)
- [Ujian & Soal Management Router](Ujian_&_Soal_Management_Router.md) (1 shared connections)
- [Submission Review & Manual Approval Router](Submission_Review_&_Manual_Approval_Router.md) (1 shared connections)
- [Token Usage & Exam Analytics Router](Token_Usage_&_Exam_Analytics_Router.md) (1 shared connections)
- [Next.js Frontend Dashboard & API Client](Next.js_Frontend_Dashboard_&_API_Client.md) (1 shared connections)

## Source Files

- `SERVER_ARCHITECTURE_AND_PORTS.md`
- `backend/main.py`
- `backend/requirements.txt`

## Audit Trail

- EXTRACTED: 48 (96%)
- INFERRED: 2 (4%)
- AMBIGUOUS: 0 (0%)

---

*Part of the graphify knowledge wiki. See [index](index.md) to navigate.*