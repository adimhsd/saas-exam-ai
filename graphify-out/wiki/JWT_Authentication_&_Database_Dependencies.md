# JWT Authentication & Database Dependencies

> 12 nodes · cohesion 0.18

## Key Concepts

- **auth_service.py** (27 connections) — `backend/services/auth_service.py`
- **get_current_admin()** (14 connections) — `backend/services/auth_service.py`
- **get_db()** (12 connections) — `backend/database.py`
- **verify_token()** (3 connections) — `backend/services/auth_service.py`
- **Dependency function untuk mendapatkan database session. Digunakan sebagai: db:…** (1 connections) — `backend/database.py`
- **Session** (1 connections)
- **services/auth_service.py — Layanan autentikasi JWT AI Exam Assessment System…** (1 connections) — `backend/services/auth_service.py`
- **FastAPI dependency untuk memproteksi endpoint admin. Verifikasi JWT token dari…** (1 connections) — `backend/services/auth_service.py`
- **Verifikasi JWT token dan kembalikan email admin jika valid. Args: token: JWT…** (1 connections) — `backend/services/auth_service.py`
- **fastapi_security** (1 connections)
- **HTTPAuthorizationCredentials** (1 connections)
- **jose** (1 connections)

## Relationships

- [Ujian, Mahasiswa & Auth Pydantic Schemas](Ujian,_Mahasiswa_&_Auth_Pydantic_Schemas.md) (7 shared connections)
- [Mata Kuliah & Admin Profile Endpoints](Mata_Kuliah_&_Admin_Profile_Endpoints.md) (6 shared connections)
- [Submission Review & Manual Approval Router](Submission_Review_&_Manual_Approval_Router.md) (5 shared connections)
- [Alembic Schema Versions & Dashboard Stats Router](Alembic_Schema_Versions_&_Dashboard_Stats_Router.md) (4 shared connections)
- [Token Usage & Exam Analytics Router](Token_Usage_&_Exam_Analytics_Router.md) (3 shared connections)
- [Hasil Penilaian & Score Override Router](Hasil_Penilaian_&_Score_Override_Router.md) (3 shared connections)
- [Mahasiswa CRUD & CSV Import/Export Router](Mahasiswa_CRUD_&_CSV_Import-Export_Router.md) (3 shared connections)
- [Ujian & Soal Management Router](Ujian_&_Soal_Management_Router.md) (3 shared connections)
- [SQLAlchemy Database Engine & Core Models](SQLAlchemy_Database_Engine_&_Core_Models.md) (3 shared connections)
- [Pydantic App Settings & Pipeline Test](Pydantic_App_Settings_&_Pipeline_Test.md) (2 shared connections)
- [Alembic Migrations, Admin CLI & OAuth Utilities](Alembic_Migrations,_Admin_CLI_&_OAuth_Utilities.md) (1 shared connections)

## Source Files

- `backend/database.py`
- `backend/services/auth_service.py`

## Audit Trail

- EXTRACTED: 51 (98%)
- INFERRED: 1 (2%)
- AMBIGUOUS: 0 (0%)

---

*Part of the graphify knowledge wiki. See [index](index.md) to navigate.*