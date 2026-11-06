# Alembic Migrations, Admin CLI & OAuth Utilities

> 70 nodes · cohesion 0.05

## Key Concepts

- **google_drive_service.py** (23 connections) — `backend/services/google_drive_service.py`
- **upload_file_to_drive()** (13 connections) — `backend/services/google_drive_service.py`
- **test_drive_upload.py** (13 connections) — `backend/test_drive_upload.py`
- **manage_admin.py** (13 connections) — `backend/utils/manage_admin.py`
- **seed_admin.py** (12 connections) — `backend/utils/seed_admin.py`
- **sys** (11 connections)
- **env.py** (10 connections) — `backend/alembic/env.py`
- **os** (10 connections)
- **test_drive_connection()** (8 connections) — `backend/services/google_drive_service.py`
- **test_drive_connection.py** (8 connections) — `backend/test_drive_connection.py`
- **GoogleDriveError** (8 connections) — `backend/utils/exceptions.py`
- **json** (8 connections)
- **delete_file_from_drive()** (7 connections) — `backend/services/google_drive_service.py`
- **_get_drive_service()** (7 connections) — `backend/services/google_drive_service.py`
- **main()** (7 connections) — `backend/setup_oauth.py`
- **bcrypt** (7 connections)
- **setup_oauth.py** (6 connections) — `backend/setup_oauth.py`
- **main()** (6 connections) — `backend/utils/manage_admin.py`
- **seed_admin()** (6 connections) — `backend/utils/seed_admin.py`
- **_get_or_create_folder()** (5 connections) — `backend/services/google_drive_service.py`
- **_sanitize_folder_name()** (5 connections) — `backend/services/google_drive_service.py`
- **main()** (5 connections) — `backend/test_drive_upload.py`
- **get_password_hash()** (5 connections) — `backend/utils/manage_admin.py`
- **time** (5 connections)
- **get_url()** (4 connections) — `backend/alembic/env.py`
- *... and 45 more nodes in this community*

## Relationships

- [Pydantic App Settings & Pipeline Test](Pydantic_App_Settings_&_Pipeline_Test.md) (9 shared connections)
- [Submission Review & Manual Approval Router](Submission_Review_&_Manual_Approval_Router.md) (9 shared connections)
- [SQLAlchemy Database Engine & Core Models](SQLAlchemy_Database_Engine_&_Core_Models.md) (6 shared connections)
- [Datalab Handwriting OCR Service](Datalab_Handwriting_OCR_Service.md) (4 shared connections)
- [Ujian, Mahasiswa & Auth Pydantic Schemas](Ujian,_Mahasiswa_&_Auth_Pydantic_Schemas.md) (4 shared connections)
- [Mahasiswa & Submission SQLAlchemy Models](Mahasiswa_&_Submission_SQLAlchemy_Models.md) (3 shared connections)
- [Mata Kuliah & Admin Profile Endpoints](Mata_Kuliah_&_Admin_Profile_Endpoints.md) (2 shared connections)
- [Celery Queue Status & Dispatch Service](Celery_Queue_Status_&_Dispatch_Service.md) (1 shared connections)
- [Alembic Schema Versions & Dashboard Stats Router](Alembic_Schema_Versions_&_Dashboard_Stats_Router.md) (1 shared connections)
- [Next.js Frontend Dashboard & API Client](Next.js_Frontend_Dashboard_&_API_Client.md) (1 shared connections)
- [JWT Authentication & Database Dependencies](JWT_Authentication_&_Database_Dependencies.md) (1 shared connections)
- [Ujian & Soal Management Router](Ujian_&_Soal_Management_Router.md) (1 shared connections)

## Source Files

- `backend/alembic/env.py`
- `backend/services/google_drive_service.py`
- `backend/setup_oauth.py`
- `backend/test_drive_connection.py`
- `backend/test_drive_upload.py`
- `backend/utils/exceptions.py`
- `backend/utils/manage_admin.py`
- `backend/utils/seed_admin.py`

## Audit Trail

- EXTRACTED: 164 (98%)
- INFERRED: 3 (2%)
- AMBIGUOUS: 0 (0%)

---

*Part of the graphify knowledge wiki. See [index](index.md) to navigate.*