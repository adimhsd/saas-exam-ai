# Mata Kuliah & Admin Profile Endpoints

> 49 nodes · cohesion 0.06

## Key Concepts

- **routers/mata_kuliah.py** (21 connections) — `backend/routers/mata_kuliah.py`
- **login()** (10 connections) — `backend/routers/auth.py`
- **MataKuliah** (9 connections) — `backend/models/mata_kuliah.py`
- **pydantic** (9 connections)
- **update_me()** (8 connections) — `backend/routers/auth.py`
- **schemas/auth.py** (8 connections) — `backend/schemas/auth.py`
- **schemas/mata_kuliah.py** (8 connections) — `backend/schemas/mata_kuliah.py`
- **create_mata_kuliah()** (7 connections) — `backend/routers/mata_kuliah.py`
- **update_mata_kuliah()** (7 connections) — `backend/routers/mata_kuliah.py`
- **list_mata_kuliah()** (6 connections) — `backend/routers/mata_kuliah.py`
- **AdminInfo** (6 connections) — `backend/schemas/auth.py`
- **MataKuliahResponse** (6 connections) — `backend/schemas/mata_kuliah.py`
- **get_me()** (5 connections) — `backend/routers/auth.py`
- **AdminUpdate** (5 connections) — `backend/schemas/auth.py`
- **LoginRequest** (5 connections) — `backend/schemas/auth.py`
- **TokenResponse** (5 connections) — `backend/schemas/auth.py`
- **create_access_token()** (5 connections) — `backend/services/auth_service.py`
- **get_password_hash()** (5 connections) — `backend/services/auth_service.py`
- **verify_password()** (5 connections) — `backend/services/auth_service.py`
- **BaseModel** (4 connections)
- **MataKuliahBase** (4 connections) — `backend/schemas/mata_kuliah.py`
- **MataKuliahCreate** (4 connections) — `backend/schemas/mata_kuliah.py`
- **MataKuliahUpdate** (4 connections) — `backend/schemas/mata_kuliah.py`
- **refresh_token()** (3 connections) — `backend/routers/auth.py`
- **Session** (3 connections)
- *... and 24 more nodes in this community*

## Relationships

- [Ujian, Mahasiswa & Auth Pydantic Schemas](Ujian,_Mahasiswa_&_Auth_Pydantic_Schemas.md) (16 shared connections)
- [Submission Review & Manual Approval Router](Submission_Review_&_Manual_Approval_Router.md) (8 shared connections)
- [JWT Authentication & Database Dependencies](JWT_Authentication_&_Database_Dependencies.md) (6 shared connections)
- [SQLAlchemy Database Engine & Core Models](SQLAlchemy_Database_Engine_&_Core_Models.md) (4 shared connections)
- [Alembic Schema Versions & Dashboard Stats Router](Alembic_Schema_Versions_&_Dashboard_Stats_Router.md) (4 shared connections)
- [Mahasiswa CRUD & CSV Import/Export Router](Mahasiswa_CRUD_&_CSV_Import-Export_Router.md) (2 shared connections)
- [Alembic Migrations, Admin CLI & OAuth Utilities](Alembic_Migrations,_Admin_CLI_&_OAuth_Utilities.md) (2 shared connections)
- [Mahasiswa & Submission SQLAlchemy Models](Mahasiswa_&_Submission_SQLAlchemy_Models.md) (1 shared connections)
- [Celery Queue Status & Dispatch Service](Celery_Queue_Status_&_Dispatch_Service.md) (1 shared connections)
- [FastAPI App Entrypoint & Architecture Docs](FastAPI_App_Entrypoint_&_Architecture_Docs.md) (1 shared connections)
- [Token Usage & Exam Analytics Router](Token_Usage_&_Exam_Analytics_Router.md) (1 shared connections)
- [Hasil Penilaian & Score Override Router](Hasil_Penilaian_&_Score_Override_Router.md) (1 shared connections)

## Source Files

- `backend/models/mata_kuliah.py`
- `backend/routers/auth.py`
- `backend/routers/mata_kuliah.py`
- `backend/schemas/auth.py`
- `backend/schemas/mata_kuliah.py`
- `backend/services/auth_service.py`

## Audit Trail

- EXTRACTED: 100 (84%)
- INFERRED: 19 (16%)
- AMBIGUOUS: 0 (0%)

---

*Part of the graphify knowledge wiki. See [index](index.md) to navigate.*