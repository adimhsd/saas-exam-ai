# SQLAlchemy Database Engine & Core Models

> 23 nodes · cohesion 0.14

## Key Concepts

- **database.py** (31 connections) — `backend/database.py`
- **sqlalchemy** (24 connections)
- **admin.py** (17 connections) — `backend/models/admin.py`
- **hasil_penilaian.py** (11 connections) — `backend/models/hasil_penilaian.py`
- **email_log.py** (10 connections) — `backend/models/email_log.py`
- **job_log.py** (9 connections) — `backend/models/job_log.py`
- **token_usage_log.py** (9 connections) — `backend/models/token_usage_log.py`
- **sqlalchemy_sql** (9 connections)
- **models/mata_kuliah.py** (8 connections) — `backend/models/mata_kuliah.py`
- **soal.py** (7 connections) — `backend/models/soal.py`
- **0b2a3a3cf4cd_extend_ujian_kelas_to_varchar200.py** (4 connections) — `backend/alembic/versions/0b2a3a3cf4cd_extend_ujian_kelas_to_varchar200.py`
- **downgrade()** (2 connections) — `backend/alembic/versions/0b2a3a3cf4cd_extend_ujian_kelas_to_varchar200.py`
- **upgrade()** (2 connections) — `backend/alembic/versions/0b2a3a3cf4cd_extend_ujian_kelas_to_varchar200.py`
- **database.py — Koneksi database PostgreSQL via SQLAlchemy AI Exam Assessment…** (1 connections) — `backend/database.py`
- **models/admin.py — Model data akun admin/dosen AI Exam Assessment System Tabel…** (1 connections) — `backend/models/admin.py`
- **models/email_log.py — Model log pengiriman email AI Exam Assessment System…** (1 connections) — `backend/models/email_log.py`
- **models/hasil_penilaian.py — Model data hasil penilaian AI AI Exam Assessment…** (1 connections) — `backend/models/hasil_penilaian.py`
- **models/job_log.py — Model log per tahap processing AI Exam Assessment System…** (1 connections) — `backend/models/job_log.py`
- **models/mata_kuliah.py — Model data mata kuliah AI Exam Assessment System Tabel…** (1 connections) — `backend/models/mata_kuliah.py`
- **models/soal.py — Model data soal ujian AI Exam Assessment System Tabel ini…** (1 connections) — `backend/models/soal.py`
- **models/token_usage_log.py — Model log penggunaan token OpenAI AI Exam…** (1 connections) — `backend/models/token_usage_log.py`
- **sqlalchemy_dialects_postgresql** (1 connections)
- **sqlalchemy_ext_declarative** (1 connections)

## Relationships

- [Ujian, Mahasiswa & Auth Pydantic Schemas](Ujian,_Mahasiswa_&_Auth_Pydantic_Schemas.md) (17 shared connections)
- [Alembic Schema Versions & Dashboard Stats Router](Alembic_Schema_Versions_&_Dashboard_Stats_Router.md) (12 shared connections)
- [Mahasiswa & Submission SQLAlchemy Models](Mahasiswa_&_Submission_SQLAlchemy_Models.md) (11 shared connections)
- [Submission Review & Manual Approval Router](Submission_Review_&_Manual_Approval_Router.md) (7 shared connections)
- [Alembic Migrations, Admin CLI & OAuth Utilities](Alembic_Migrations,_Admin_CLI_&_OAuth_Utilities.md) (6 shared connections)
- [Token Usage & Exam Analytics Router](Token_Usage_&_Exam_Analytics_Router.md) (6 shared connections)
- [Hasil Penilaian & Score Override Router](Hasil_Penilaian_&_Score_Override_Router.md) (4 shared connections)
- [Mata Kuliah & Admin Profile Endpoints](Mata_Kuliah_&_Admin_Profile_Endpoints.md) (4 shared connections)
- [Ujian & Soal Management Router](Ujian_&_Soal_Management_Router.md) (4 shared connections)
- [JWT Authentication & Database Dependencies](JWT_Authentication_&_Database_Dependencies.md) (3 shared connections)
- [Pydantic App Settings & Pipeline Test](Pydantic_App_Settings_&_Pipeline_Test.md) (2 shared connections)
- [Mahasiswa CRUD & CSV Import/Export Router](Mahasiswa_CRUD_&_CSV_Import-Export_Router.md) (2 shared connections)

## Source Files

- `backend/alembic/versions/0b2a3a3cf4cd_extend_ujian_kelas_to_varchar200.py`
- `backend/database.py`
- `backend/models/admin.py`
- `backend/models/email_log.py`
- `backend/models/hasil_penilaian.py`
- `backend/models/job_log.py`
- `backend/models/mata_kuliah.py`
- `backend/models/soal.py`
- `backend/models/token_usage_log.py`

## Audit Trail

- EXTRACTED: 117 (100%)
- INFERRED: 0 (0%)
- AMBIGUOUS: 0 (0%)

---

*Part of the graphify knowledge wiki. See [index](index.md) to navigate.*