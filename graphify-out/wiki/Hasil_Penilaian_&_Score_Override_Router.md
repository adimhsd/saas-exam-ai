# Hasil Penilaian & Score Override Router

> 14 nodes · cohesion 0.33

## Key Concepts

- **routers/hasil.py** (36 connections) — `backend/routers/hasil.py`
- **list_hasil()** (11 connections) — `backend/routers/hasil.py`
- **schemas/hasil.py** (9 connections) — `backend/schemas/hasil.py`
- **override_score()** (8 connections) — `backend/routers/hasil.py`
- **get_hasil_detail()** (7 connections) — `backend/routers/hasil.py`
- **HasilDetailResponse** (5 connections) — `backend/schemas/hasil.py`
- **Session** (4 connections)
- **HasilListResponse** (4 connections) — `backend/schemas/hasil.py`
- **HasilPaginatedResponse** (4 connections) — `backend/schemas/hasil.py`
- **OverrideScoreRequest** (4 connections) — `backend/schemas/hasil.py`
- **BaseModel** (4 connections)
- **decimal** (4 connections)
- **get** (3 connections)
- **patch** (1 connections)

## Relationships

- [Ujian, Mahasiswa & Auth Pydantic Schemas](Ujian,_Mahasiswa_&_Auth_Pydantic_Schemas.md) (8 shared connections)
- [Mahasiswa CRUD & CSV Import/Export Router](Mahasiswa_CRUD_&_CSV_Import-Export_Router.md) (5 shared connections)
- [Submission Review & Manual Approval Router](Submission_Review_&_Manual_Approval_Router.md) (5 shared connections)
- [Mahasiswa & Submission SQLAlchemy Models](Mahasiswa_&_Submission_SQLAlchemy_Models.md) (5 shared connections)
- [Resend Email Service & Hasil Penilaian Model](Resend_Email_Service_&_Hasil_Penilaian_Model.md) (5 shared connections)
- [SQLAlchemy Database Engine & Core Models](SQLAlchemy_Database_Engine_&_Core_Models.md) (4 shared connections)
- [JWT Authentication & Database Dependencies](JWT_Authentication_&_Database_Dependencies.md) (3 shared connections)
- [Token Usage & Exam Analytics Router](Token_Usage_&_Exam_Analytics_Router.md) (3 shared connections)
- [FastAPI App Entrypoint & Architecture Docs](FastAPI_App_Entrypoint_&_Architecture_Docs.md) (2 shared connections)
- [Alembic Schema Versions & Dashboard Stats Router](Alembic_Schema_Versions_&_Dashboard_Stats_Router.md) (2 shared connections)
- [Celery Queue Status & Dispatch Service](Celery_Queue_Status_&_Dispatch_Service.md) (1 shared connections)
- [Mata Kuliah & Admin Profile Endpoints](Mata_Kuliah_&_Admin_Profile_Endpoints.md) (1 shared connections)

## Source Files

- `backend/routers/hasil.py`
- `backend/schemas/hasil.py`

## Audit Trail

- EXTRACTED: 60 (81%)
- INFERRED: 14 (19%)
- AMBIGUOUS: 0 (0%)

---

*Part of the graphify knowledge wiki. See [index](index.md) to navigate.*