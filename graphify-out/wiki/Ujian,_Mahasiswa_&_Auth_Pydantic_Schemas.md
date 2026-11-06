# Ujian, Mahasiswa & Auth Pydantic Schemas

> 44 nodes · cohesion 0.08

## Key Concepts

- **routers/upload.py** (36 connections) — `backend/routers/upload.py`
- **routers/auth.py** (27 connections) — `backend/routers/auth.py`
- **validators.py** (26 connections) — `backend/utils/validators.py`
- **Ujian** (24 connections) — `backend/models/ujian.py`
- **sqlalchemy_orm** (22 connections)
- **submit_upload_public()** (19 connections) — `backend/routers/upload.py`
- **datetime** (16 connections)
- **models/ujian.py** (15 connections) — `backend/models/ujian.py`
- **models/mahasiswa.py** (14 connections) — `backend/models/mahasiswa.py`
- **FastAPI** (13 connections)
- **validate_turnstile()** (7 connections) — `backend/utils/validators.py`
- **validate_no_duplicate_submission()** (6 connections) — `backend/utils/validators.py`
- **validate_student_in_class()** (6 connections) — `backend/utils/validators.py`
- **validate_ujian_active_by_id()** (6 connections) — `backend/utils/validators.py`
- **Session** (5 connections)
- **validate_pdf_file()** (5 connections) — `backend/utils/validators.py`
- **validate_email_domain()** (4 connections) — `backend/utils/validators.py`
- **validate_email_format()** (4 connections) — `backend/utils/validators.py`
- **validate_nim_email()** (4 connections) — `backend/utils/validators.py`
- **validate_ujian_active()** (4 connections) — `backend/utils/validators.py`
- **models/mahasiswa.py — Model data mahasiswa AI Exam Assessment System Tabel ini…** (1 connections) — `backend/models/mahasiswa.py`
- **Base** (1 connections)
- **models/ujian.py — Model data sesi ujian AI Exam Assessment System Tabel ini…** (1 connections) — `backend/models/ujian.py`
- **Model tabel ujian. Setiap ujian terhubung ke satu mata kuliah dan memiliki…** (1 connections) — `backend/models/ujian.py`
- **.__repr__()** (1 connections) — `backend/models/ujian.py`
- *... and 19 more nodes in this community*

## Relationships

- [SQLAlchemy Database Engine & Core Models](SQLAlchemy_Database_Engine_&_Core_Models.md) (17 shared connections)
- [Mahasiswa & Submission SQLAlchemy Models](Mahasiswa_&_Submission_SQLAlchemy_Models.md) (16 shared connections)
- [Ujian & Soal Management Router](Ujian_&_Soal_Management_Router.md) (16 shared connections)
- [Mata Kuliah & Admin Profile Endpoints](Mata_Kuliah_&_Admin_Profile_Endpoints.md) (16 shared connections)
- [Hasil Penilaian & Score Override Router](Hasil_Penilaian_&_Score_Override_Router.md) (8 shared connections)
- [Submission Review & Manual Approval Router](Submission_Review_&_Manual_Approval_Router.md) (8 shared connections)
- [Student PDF Upload Router & Schemas](Student_PDF_Upload_Router_&_Schemas.md) (8 shared connections)
- [JWT Authentication & Database Dependencies](JWT_Authentication_&_Database_Dependencies.md) (7 shared connections)
- [Mahasiswa CRUD & CSV Import/Export Router](Mahasiswa_CRUD_&_CSV_Import-Export_Router.md) (6 shared connections)
- [Pydantic App Settings & Pipeline Test](Pydantic_App_Settings_&_Pipeline_Test.md) (6 shared connections)
- [FastAPI App Entrypoint & Architecture Docs](FastAPI_App_Entrypoint_&_Architecture_Docs.md) (6 shared connections)
- [Token Usage & Exam Analytics Router](Token_Usage_&_Exam_Analytics_Router.md) (5 shared connections)

## Source Files

- `SERVER_ARCHITECTURE_AND_PORTS.md`
- `backend/models/mahasiswa.py`
- `backend/models/ujian.py`
- `backend/routers/auth.py`
- `backend/routers/upload.py`
- `backend/utils/validators.py`

## Audit Trail

- EXTRACTED: 191 (91%)
- INFERRED: 20 (9%)
- AMBIGUOUS: 0 (0%)

---

*Part of the graphify knowledge wiki. See [index](index.md) to navigate.*