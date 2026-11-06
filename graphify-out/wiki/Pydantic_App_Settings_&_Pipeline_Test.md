# Pydantic App Settings & Pipeline Test

> 18 nodes · cohesion 0.13

## Key Concepts

- **config.py** (20 connections) — `backend/config.py`
- **get_settings()** (18 connections) — `backend/config.py`
- **test_pipeline.py** (16 connections) — `backend/test_pipeline.py`
- **celery_app.py** (5 connections) — `backend/workers/celery_app.py`
- **Settings** (4 connections) — `backend/config.py`
- **MockSoal** (2 connections) — `backend/test_pipeline.py`
- **test_ocr()** (2 connections) — `backend/test_pipeline.py`
- **config.py — Konfigurasi aplikasi dari environment variables AI Exam Assessment…** (1 connections) — `backend/config.py`
- **Mengembalikan instance Settings yang di-cache. Gunakan sebagai dependency di…** (1 connections) — `backend/config.py`
- **Kelas konfigurasi utama menggunakan Pydantic Settings. Nilai diambil otomatis…** (1 connections) — `backend/config.py`
- **.__init__()** (1 connections) — `backend/test_pipeline.py`
- **Script test end-to-end pipeline (OCR → Scoring) secara langsung (tanpa Celery).…** (1 connections) — `backend/test_pipeline.py`
- **workers/celery_app.py — Konfigurasi Celery Application AI Exam Assessment…** (1 connections) — `backend/workers/celery_app.py`
- **BaseSettings** (1 connections)
- **celery** (1 connections)
- **functools** (1 connections)
- **pydantic_settings** (1 connections)
- **traceback** (1 connections)

## Relationships

- [Alembic Migrations, Admin CLI & OAuth Utilities](Alembic_Migrations,_Admin_CLI_&_OAuth_Utilities.md) (9 shared connections)
- [Ujian, Mahasiswa & Auth Pydantic Schemas](Ujian,_Mahasiswa_&_Auth_Pydantic_Schemas.md) (6 shared connections)
- [Datalab Handwriting OCR Service](Datalab_Handwriting_OCR_Service.md) (5 shared connections)
- [OpenAI GPT-4.1 Mini Scoring Service](OpenAI_GPT-4.1_Mini_Scoring_Service.md) (5 shared connections)
- [Celery OCR-Scoring-Email Pipeline Worker](Celery_OCR-Scoring-Email_Pipeline_Worker.md) (3 shared connections)
- [SQLAlchemy Database Engine & Core Models](SQLAlchemy_Database_Engine_&_Core_Models.md) (2 shared connections)
- [FastAPI App Entrypoint & Architecture Docs](FastAPI_App_Entrypoint_&_Architecture_Docs.md) (2 shared connections)
- [Alembic Schema Versions & Dashboard Stats Router](Alembic_Schema_Versions_&_Dashboard_Stats_Router.md) (2 shared connections)
- [JWT Authentication & Database Dependencies](JWT_Authentication_&_Database_Dependencies.md) (2 shared connections)
- [Resend Email Service & Hasil Penilaian Model](Resend_Email_Service_&_Hasil_Penilaian_Model.md) (2 shared connections)

## Source Files

- `backend/config.py`
- `backend/test_pipeline.py`
- `backend/workers/celery_app.py`

## Audit Trail

- EXTRACTED: 58 (100%)
- INFERRED: 0 (0%)
- AMBIGUOUS: 0 (0%)

---

*Part of the graphify knowledge wiki. See [index](index.md) to navigate.*