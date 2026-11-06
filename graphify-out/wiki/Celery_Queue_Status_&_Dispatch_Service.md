# Celery Queue Status & Dispatch Service

> 11 nodes · cohesion 0.20

## Key Concepts

- **logging** (15 connections)
- **queue_service.py** (8 connections) — `backend/workers/queue_service.py`
- **push_to_queue()** (5 connections) — `backend/workers/queue_service.py`
- **push_to_queue_safe()** (3 connections) — `backend/workers/queue_service.py`
- **get_queue_status()** (2 connections) — `backend/workers/queue_service.py`
- **get_task_status()** (2 connections) — `backend/workers/queue_service.py`
- **workers/queue_service.py — Queue Service AI Exam Assessment System Antarmuka…** (1 connections) — `backend/workers/queue_service.py`
- **Ambil status satu task berdasarkan task_id. Args: task_id: Celery task ID…** (1 connections) — `backend/workers/queue_service.py`
- **Kirim submission ke Celery queue untuk diproses pipeline OCR. Dipanggil oleh…** (1 connections) — `backend/workers/queue_service.py`
- **Versi aman dari push_to_queue — tidak raise exception. Digunakan di router jika…** (1 connections) — `backend/workers/queue_service.py`
- **Ambil status Celery queue untuk monitoring di dashboard. Returns: dict berisi…** (1 connections) — `backend/workers/queue_service.py`

## Relationships

- [Ujian, Mahasiswa & Auth Pydantic Schemas](Ujian,_Mahasiswa_&_Auth_Pydantic_Schemas.md) (3 shared connections)
- [Celery OCR-Scoring-Email Pipeline Worker](Celery_OCR-Scoring-Email_Pipeline_Worker.md) (2 shared connections)
- [Alembic Schema Versions & Dashboard Stats Router](Alembic_Schema_Versions_&_Dashboard_Stats_Router.md) (2 shared connections)
- [FastAPI App Entrypoint & Architecture Docs](FastAPI_App_Entrypoint_&_Architecture_Docs.md) (1 shared connections)
- [Token Usage & Exam Analytics Router](Token_Usage_&_Exam_Analytics_Router.md) (1 shared connections)
- [Hasil Penilaian & Score Override Router](Hasil_Penilaian_&_Score_Override_Router.md) (1 shared connections)
- [Mahasiswa CRUD & CSV Import/Export Router](Mahasiswa_CRUD_&_CSV_Import-Export_Router.md) (1 shared connections)
- [Mata Kuliah & Admin Profile Endpoints](Mata_Kuliah_&_Admin_Profile_Endpoints.md) (1 shared connections)
- [Submission Review & Manual Approval Router](Submission_Review_&_Manual_Approval_Router.md) (1 shared connections)
- [Ujian & Soal Management Router](Ujian_&_Soal_Management_Router.md) (1 shared connections)
- [Datalab Handwriting OCR Service](Datalab_Handwriting_OCR_Service.md) (1 shared connections)
- [Resend Email Service & Hasil Penilaian Model](Resend_Email_Service_&_Hasil_Penilaian_Model.md) (1 shared connections)

## Source Files

- `backend/workers/queue_service.py`

## Audit Trail

- EXTRACTED: 29 (100%)
- INFERRED: 0 (0%)
- AMBIGUOUS: 0 (0%)

---

*Part of the graphify knowledge wiki. See [index](index.md) to navigate.*