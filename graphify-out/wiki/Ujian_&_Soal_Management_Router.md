# Ujian & Soal Management Router

> 31 nodes · cohesion 0.15

## Key Concepts

- **routers/ujian.py** (34 connections) — `backend/routers/ujian.py`
- **schemas/ujian.py** (12 connections) — `backend/schemas/ujian.py`
- **Soal** (11 connections) — `backend/models/soal.py`
- **save_ujian_soal()** (9 connections) — `backend/routers/ujian.py`
- **activate_ujian()** (8 connections) — `backend/routers/ujian.py`
- **create_ujian()** (8 connections) — `backend/routers/ujian.py`
- **Session** (8 connections)
- **UjianResponse** (8 connections) — `backend/schemas/ujian.py`
- **get_ujian_soal()** (7 connections) — `backend/routers/ujian.py`
- **update_ujian()** (7 connections) — `backend/routers/ujian.py`
- **get_ujian()** (6 connections) — `backend/routers/ujian.py`
- **list_ujian()** (6 connections) — `backend/routers/ujian.py`
- **generate_upload_token()** (5 connections) — `backend/models/ujian.py`
- **delete_ujian()** (5 connections) — `backend/routers/ujian.py`
- **SoalResponse** (5 connections) — `backend/schemas/ujian.py`
- **BaseModel** (4 connections)
- **SoalBase** (4 connections) — `backend/schemas/ujian.py`
- **SoalListSave** (4 connections) — `backend/schemas/ujian.py`
- **UjianBase** (4 connections) — `backend/schemas/ujian.py`
- **UjianCreate** (4 connections) — `backend/schemas/ujian.py`
- **UjianUpdate** (4 connections) — `backend/schemas/ujian.py`
- **get** (3 connections)
- **post** (2 connections)
- **put** (2 connections)
- **SoalCreate** (2 connections) — `backend/schemas/ujian.py`
- *... and 6 more nodes in this community*

## Relationships

- [Ujian, Mahasiswa & Auth Pydantic Schemas](Ujian,_Mahasiswa_&_Auth_Pydantic_Schemas.md) (16 shared connections)
- [Submission Review & Manual Approval Router](Submission_Review_&_Manual_Approval_Router.md) (9 shared connections)
- [SQLAlchemy Database Engine & Core Models](SQLAlchemy_Database_Engine_&_Core_Models.md) (4 shared connections)
- [Mahasiswa & Submission SQLAlchemy Models](Mahasiswa_&_Submission_SQLAlchemy_Models.md) (3 shared connections)
- [JWT Authentication & Database Dependencies](JWT_Authentication_&_Database_Dependencies.md) (3 shared connections)
- [Celery OCR-Scoring-Email Pipeline Worker](Celery_OCR-Scoring-Email_Pipeline_Worker.md) (2 shared connections)
- [Alembic Schema Versions & Dashboard Stats Router](Alembic_Schema_Versions_&_Dashboard_Stats_Router.md) (2 shared connections)
- [Alembic Migrations, Admin CLI & OAuth Utilities](Alembic_Migrations,_Admin_CLI_&_OAuth_Utilities.md) (1 shared connections)
- [Celery Queue Status & Dispatch Service](Celery_Queue_Status_&_Dispatch_Service.md) (1 shared connections)
- [FastAPI App Entrypoint & Architecture Docs](FastAPI_App_Entrypoint_&_Architecture_Docs.md) (1 shared connections)
- [Mata Kuliah & Admin Profile Endpoints](Mata_Kuliah_&_Admin_Profile_Endpoints.md) (1 shared connections)

## Source Files

- `backend/models/soal.py`
- `backend/models/ujian.py`
- `backend/routers/ujian.py`
- `backend/schemas/ujian.py`

## Audit Trail

- EXTRACTED: 81 (73%)
- INFERRED: 30 (27%)
- AMBIGUOUS: 0 (0%)

---

*Part of the graphify knowledge wiki. See [index](index.md) to navigate.*