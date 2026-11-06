# Mahasiswa CRUD & CSV Import/Export Router

> 48 nodes · cohesion 0.07

## Key Concepts

- **routers/mahasiswa.py** (35 connections) — `backend/routers/mahasiswa.py`
- **schemas/mahasiswa.py** (12 connections) — `backend/schemas/mahasiswa.py`
- **export_hasil_csv()** (10 connections) — `backend/routers/hasil.py`
- **Session** (9 connections)
- **import_csv()** (8 connections) — `backend/routers/mahasiswa.py`
- **MahasiswaResponse** (8 connections) — `backend/schemas/mahasiswa.py`
- **create_mahasiswa()** (7 connections) — `backend/routers/mahasiswa.py`
- **export_csv()** (7 connections) — `backend/routers/mahasiswa.py`
- **list_mahasiswa()** (7 connections) — `backend/routers/mahasiswa.py`
- **update_mahasiswa()** (7 connections) — `backend/routers/mahasiswa.py`
- **get_mahasiswa()** (6 connections) — `backend/routers/mahasiswa.py`
- **delete_mahasiswa()** (5 connections) — `backend/routers/mahasiswa.py`
- **list_kelas()** (5 connections) — `backend/routers/mahasiswa.py`
- **list_prodi()** (5 connections) — `backend/routers/mahasiswa.py`
- **get** (5 connections)
- **ImportCSVResult** (5 connections) — `backend/schemas/mahasiswa.py`
- **MahasiswaBase** (5 connections) — `backend/schemas/mahasiswa.py`
- **MahasiswaCreate** (5 connections) — `backend/schemas/mahasiswa.py`
- **MahasiswaPaginatedResponse** (5 connections) — `backend/schemas/mahasiswa.py`
- **MahasiswaUpdate** (5 connections) — `backend/schemas/mahasiswa.py`
- **BaseModel** (5 connections)
- **io** (4 connections)
- **ImportCSVRow** (3 connections) — `backend/schemas/mahasiswa.py`
- **csv** (3 connections)
- **post** (2 connections)
- *... and 23 more nodes in this community*

## Relationships

- [Mahasiswa & Submission SQLAlchemy Models](Mahasiswa_&_Submission_SQLAlchemy_Models.md) (11 shared connections)
- [Ujian, Mahasiswa & Auth Pydantic Schemas](Ujian,_Mahasiswa_&_Auth_Pydantic_Schemas.md) (6 shared connections)
- [Hasil Penilaian & Score Override Router](Hasil_Penilaian_&_Score_Override_Router.md) (5 shared connections)
- [Submission Review & Manual Approval Router](Submission_Review_&_Manual_Approval_Router.md) (5 shared connections)
- [JWT Authentication & Database Dependencies](JWT_Authentication_&_Database_Dependencies.md) (3 shared connections)
- [FastAPI App Entrypoint & Architecture Docs](FastAPI_App_Entrypoint_&_Architecture_Docs.md) (2 shared connections)
- [Alembic Schema Versions & Dashboard Stats Router](Alembic_Schema_Versions_&_Dashboard_Stats_Router.md) (2 shared connections)
- [SQLAlchemy Database Engine & Core Models](SQLAlchemy_Database_Engine_&_Core_Models.md) (2 shared connections)
- [Mata Kuliah & Admin Profile Endpoints](Mata_Kuliah_&_Admin_Profile_Endpoints.md) (2 shared connections)
- [Resend Email Service & Hasil Penilaian Model](Resend_Email_Service_&_Hasil_Penilaian_Model.md) (1 shared connections)
- [Celery Queue Status & Dispatch Service](Celery_Queue_Status_&_Dispatch_Service.md) (1 shared connections)
- [Alembic Migrations, Admin CLI & OAuth Utilities](Alembic_Migrations,_Admin_CLI_&_OAuth_Utilities.md) (1 shared connections)

## Source Files

- `backend/routers/hasil.py`
- `backend/routers/mahasiswa.py`
- `backend/schemas/mahasiswa.py`

## Audit Trail

- EXTRACTED: 98 (80%)
- INFERRED: 24 (20%)
- AMBIGUOUS: 0 (0%)

---

*Part of the graphify knowledge wiki. See [index](index.md) to navigate.*