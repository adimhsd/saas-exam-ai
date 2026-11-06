# Alembic Schema Versions & Dashboard Stats Router

> 24 nodes · cohesion 0.13

## Key Concepts

- **routers/dashboard.py** (29 connections) — `backend/routers/dashboard.py`
- **typing** (28 connections)
- **get_dashboard_stats()** (8 connections) — `backend/routers/dashboard.py`
- **get_recent_submissions()** (6 connections) — `backend/routers/dashboard.py`
- **get_service_health()** (6 connections) — `backend/routers/dashboard.py`
- **schemas/dashboard.py** (6 connections) — `backend/schemas/dashboard.py`
- **5342e8e4dd5d_initial_schema.py** (5 connections) — `backend/alembic/versions/5342e8e4dd5d_initial_schema.py`
- **9b727261c206_add_foto_profil_to_admin.py** (4 connections) — `backend/alembic/versions/9b727261c206_add_foto_profil_to_admin.py`
- **ce4b577e3d52_add_kelas_and_prodi_to_mahasiswa.py** (4 connections) — `backend/alembic/versions/ce4b577e3d52_add_kelas_and_prodi_to_mahasiswa.py`
- **DashboardStatsResponse** (4 connections) — `backend/schemas/dashboard.py`
- **RecentSubmissionResponse** (4 connections) — `backend/schemas/dashboard.py`
- **ServiceHealth** (4 connections) — `backend/schemas/dashboard.py`
- **get** (3 connections)
- **Session** (3 connections)
- **BaseModel** (3 connections)
- **upgrade()** (2 connections) — `backend/alembic/versions/5342e8e4dd5d_initial_schema.py`
- **upgrade()** (2 connections) — `backend/alembic/versions/9b727261c206_add_foto_profil_to_admin.py`
- **upgrade()** (2 connections) — `backend/alembic/versions/ce4b577e3d52_add_kelas_and_prodi_to_mahasiswa.py`
- **downgrade()** (1 connections) — `backend/alembic/versions/5342e8e4dd5d_initial_schema.py`
- **downgrade()** (1 connections) — `backend/alembic/versions/9b727261c206_add_foto_profil_to_admin.py`
- **downgrade()** (1 connections) — `backend/alembic/versions/ce4b577e3d52_add_kelas_and_prodi_to_mahasiswa.py`
- **check_url()** (1 connections) — `backend/routers/dashboard.py`
- **sqlalchemy_dialects** (1 connections)
- **urllib_request** (1 connections)

## Relationships

- [SQLAlchemy Database Engine & Core Models](SQLAlchemy_Database_Engine_&_Core_Models.md) (12 shared connections)
- [Submission Review & Manual Approval Router](Submission_Review_&_Manual_Approval_Router.md) (6 shared connections)
- [Ujian, Mahasiswa & Auth Pydantic Schemas](Ujian,_Mahasiswa_&_Auth_Pydantic_Schemas.md) (5 shared connections)
- [JWT Authentication & Database Dependencies](JWT_Authentication_&_Database_Dependencies.md) (4 shared connections)
- [Mahasiswa & Submission SQLAlchemy Models](Mahasiswa_&_Submission_SQLAlchemy_Models.md) (4 shared connections)
- [Token Usage & Exam Analytics Router](Token_Usage_&_Exam_Analytics_Router.md) (4 shared connections)
- [Mata Kuliah & Admin Profile Endpoints](Mata_Kuliah_&_Admin_Profile_Endpoints.md) (4 shared connections)
- [Resend Email Service & Hasil Penilaian Model](Resend_Email_Service_&_Hasil_Penilaian_Model.md) (3 shared connections)
- [Pydantic App Settings & Pipeline Test](Pydantic_App_Settings_&_Pipeline_Test.md) (2 shared connections)
- [Celery Queue Status & Dispatch Service](Celery_Queue_Status_&_Dispatch_Service.md) (2 shared connections)
- [Hasil Penilaian & Score Override Router](Hasil_Penilaian_&_Score_Override_Router.md) (2 shared connections)
- [Mahasiswa CRUD & CSV Import/Export Router](Mahasiswa_CRUD_&_CSV_Import-Export_Router.md) (2 shared connections)

## Source Files

- `backend/alembic/versions/5342e8e4dd5d_initial_schema.py`
- `backend/alembic/versions/9b727261c206_add_foto_profil_to_admin.py`
- `backend/alembic/versions/ce4b577e3d52_add_kelas_and_prodi_to_mahasiswa.py`
- `backend/routers/dashboard.py`
- `backend/schemas/dashboard.py`

## Audit Trail

- EXTRACTED: 83 (89%)
- INFERRED: 10 (11%)
- AMBIGUOUS: 0 (0%)

---

*Part of the graphify knowledge wiki. See [index](index.md) to navigate.*