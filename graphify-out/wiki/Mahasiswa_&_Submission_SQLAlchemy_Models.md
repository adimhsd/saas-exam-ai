# Mahasiswa & Submission SQLAlchemy Models

> 14 nodes · cohesion 0.20

## Key Concepts

- **Submission** (36 connections) — `backend/models/submission.py`
- **Mahasiswa** (26 connections) — `backend/models/mahasiswa.py`
- **models/__init__.py** (22 connections) — `backend/models/__init__.py`
- **models/submission.py** (14 connections) — `backend/models/submission.py`
- **scratch_update_submission.py** (8 connections) — `backend/scratch_update_submission.py`
- **run()** (3 connections) — `backend/scratch_update_submission.py`
- **models/__init__.py — Export semua model SQLAlchemy AI Exam Assessment System…** (1 connections) — `backend/models/__init__.py`
- **.__repr__()** (1 connections) — `backend/models/mahasiswa.py`
- **Base** (1 connections)
- **Model tabel mahasiswa. Data diimport dari CSV oleh dosen sebelum ujian dimulai.** (1 connections) — `backend/models/mahasiswa.py`
- **Base** (1 connections)
- **models/submission.py — Model data submission upload mahasiswa AI Exam…** (1 connections) — `backend/models/submission.py`
- **Model tabel submission. Merepresentasikan satu upload jawaban dari satu…** (1 connections) — `backend/models/submission.py`
- **.__repr__()** (1 connections) — `backend/models/submission.py`

## Relationships

- [Ujian, Mahasiswa & Auth Pydantic Schemas](Ujian,_Mahasiswa_&_Auth_Pydantic_Schemas.md) (16 shared connections)
- [Submission Review & Manual Approval Router](Submission_Review_&_Manual_Approval_Router.md) (13 shared connections)
- [SQLAlchemy Database Engine & Core Models](SQLAlchemy_Database_Engine_&_Core_Models.md) (11 shared connections)
- [Mahasiswa CRUD & CSV Import/Export Router](Mahasiswa_CRUD_&_CSV_Import-Export_Router.md) (11 shared connections)
- [Hasil Penilaian & Score Override Router](Hasil_Penilaian_&_Score_Override_Router.md) (5 shared connections)
- [Celery OCR-Scoring-Email Pipeline Worker](Celery_OCR-Scoring-Email_Pipeline_Worker.md) (5 shared connections)
- [Resend Email Service & Hasil Penilaian Model](Resend_Email_Service_&_Hasil_Penilaian_Model.md) (4 shared connections)
- [Token Usage & Exam Analytics Router](Token_Usage_&_Exam_Analytics_Router.md) (4 shared connections)
- [Alembic Schema Versions & Dashboard Stats Router](Alembic_Schema_Versions_&_Dashboard_Stats_Router.md) (4 shared connections)
- [Alembic Migrations, Admin CLI & OAuth Utilities](Alembic_Migrations,_Admin_CLI_&_OAuth_Utilities.md) (3 shared connections)
- [Ujian & Soal Management Router](Ujian_&_Soal_Management_Router.md) (3 shared connections)
- [Mata Kuliah & Admin Profile Endpoints](Mata_Kuliah_&_Admin_Profile_Endpoints.md) (1 shared connections)

## Source Files

- `backend/models/__init__.py`
- `backend/models/mahasiswa.py`
- `backend/models/submission.py`
- `backend/scratch_update_submission.py`

## Audit Trail

- EXTRACTED: 63 (64%)
- INFERRED: 36 (36%)
- AMBIGUOUS: 0 (0%)

---

*Part of the graphify knowledge wiki. See [index](index.md) to navigate.*