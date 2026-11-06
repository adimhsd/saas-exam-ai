# Submission Review & Manual Approval Router

> 26 nodes · cohesion 0.19

## Key Concepts

- **Admin** (56 connections) — `backend/models/admin.py`
- **routers/submission.py** (48 connections) — `backend/routers/submission.py`
- **schemas/submission.py** (10 connections) — `backend/schemas/submission.py`
- **Session** (9 connections)
- **list_submissions()** (8 connections) — `backend/routers/submission.py`
- **update_ocr_text()** (8 connections) — `backend/routers/submission.py`
- **get_submission()** (7 connections) — `backend/routers/submission.py`
- **reset_submission()** (6 connections) — `backend/routers/submission.py`
- **trigger_resend_email()** (6 connections) — `backend/routers/submission.py`
- **approve_and_score()** (5 connections) — `backend/routers/submission.py`
- **confirm_and_send_email()** (5 connections) — `backend/routers/submission.py`
- **mark_failed()** (5 connections) — `backend/routers/submission.py`
- **post** (5 connections)
- **retry_ocr()** (5 connections) — `backend/routers/submission.py`
- **BaseModel** (5 connections)
- **SubmissionDetailResponse** (5 connections) — `backend/schemas/submission.py`
- **OCRTextUpdate** (4 connections) — `backend/schemas/submission.py`
- **SubmissionListResponse** (4 connections) — `backend/schemas/submission.py`
- **SubmissionPaginatedResponse** (4 connections) — `backend/schemas/submission.py`
- **get** (2 connections)
- **SubmissionResponse** (2 connections) — `backend/schemas/submission.py`
- **.__repr__()** (1 connections) — `backend/models/admin.py`
- **Base** (1 connections)
- **Model tabel admin. Dosen/admin login menggunakan email dan password untuk…** (1 connections) — `backend/models/admin.py`
- **delete** (1 connections)
- *... and 1 more nodes in this community*

## Relationships

- [Mahasiswa & Submission SQLAlchemy Models](Mahasiswa_&_Submission_SQLAlchemy_Models.md) (13 shared connections)
- [Alembic Migrations, Admin CLI & OAuth Utilities](Alembic_Migrations,_Admin_CLI_&_OAuth_Utilities.md) (9 shared connections)
- [Ujian & Soal Management Router](Ujian_&_Soal_Management_Router.md) (9 shared connections)
- [Ujian, Mahasiswa & Auth Pydantic Schemas](Ujian,_Mahasiswa_&_Auth_Pydantic_Schemas.md) (8 shared connections)
- [Mata Kuliah & Admin Profile Endpoints](Mata_Kuliah_&_Admin_Profile_Endpoints.md) (8 shared connections)
- [SQLAlchemy Database Engine & Core Models](SQLAlchemy_Database_Engine_&_Core_Models.md) (7 shared connections)
- [Alembic Schema Versions & Dashboard Stats Router](Alembic_Schema_Versions_&_Dashboard_Stats_Router.md) (6 shared connections)
- [Resend Email Service & Hasil Penilaian Model](Resend_Email_Service_&_Hasil_Penilaian_Model.md) (6 shared connections)
- [Hasil Penilaian & Score Override Router](Hasil_Penilaian_&_Score_Override_Router.md) (5 shared connections)
- [Mahasiswa CRUD & CSV Import/Export Router](Mahasiswa_CRUD_&_CSV_Import-Export_Router.md) (5 shared connections)
- [JWT Authentication & Database Dependencies](JWT_Authentication_&_Database_Dependencies.md) (5 shared connections)
- [Celery OCR-Scoring-Email Pipeline Worker](Celery_OCR-Scoring-Email_Pipeline_Worker.md) (4 shared connections)

## Source Files

- `backend/models/admin.py`
- `backend/routers/submission.py`
- `backend/schemas/submission.py`

## Audit Trail

- EXTRACTED: 100 (65%)
- INFERRED: 53 (35%)
- AMBIGUOUS: 0 (0%)

---

*Part of the graphify knowledge wiki. See [index](index.md) to navigate.*