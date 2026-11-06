# Resend Email Service & Hasil Penilaian Model

> 27 nodes · cohesion 0.11

## Key Concepts

- **email_service.py** (19 connections) — `backend/services/email_service.py`
- **HasilPenilaian** (17 connections) — `backend/models/hasil_penilaian.py`
- **EmailLog** (13 connections) — `backend/models/email_log.py`
- **send_result_email()** (11 connections) — `backend/services/email_service.py`
- **resend_email()** (6 connections) — `backend/services/email_service.py`
- **_build_email_html()** (5 connections) — `backend/services/email_service.py`
- **generate_final_email_content()** (4 connections) — `backend/services/email_service.py`
- **generate_sementara_email_content()** (4 connections) — `backend/services/email_service.py`
- **get_email_status()** (4 connections) — `backend/services/email_service.py`
- **_send_via_resend()** (4 connections) — `backend/services/email_service.py`
- **send_test_email()** (3 connections) — `backend/services/email_service.py`
- **_format_jawaban_bersih()** (2 connections) — `backend/services/email_service.py`
- **.__repr__()** (1 connections) — `backend/models/email_log.py`
- **Base** (1 connections)
- **Model tabel email_log. Memungkinkan dosen memonitor status delivery email dan…** (1 connections) — `backend/models/email_log.py`
- **.__repr__()** (1 connections) — `backend/models/hasil_penilaian.py`
- **Base** (1 connections)
- **Model tabel hasil_penilaian. Menyimpan output JSON dari GPT-4.1 mini beserta…** (1 connections) — `backend/models/hasil_penilaian.py`
- **services/email_service.py — Email Service via Resend AI Exam Assessment System…** (1 connections) — `backend/services/email_service.py`
- **Kirim email menggunakan Resend API. Args: to_email: Alamat email tujuan…** (1 connections) — `backend/services/email_service.py`
- **Generate subject dan HTML body email untuk hasil FINAL. Args: data: dict berisi…** (1 connections) — `backend/services/email_service.py`
- **Generate subject dan HTML body email untuk hasil SEMENTARA. Sama dengan FINAL…** (1 connections) — `backend/services/email_service.py`
- **Build HTML email yang mobile-friendly, clean, dan profesional. Desain: - Header…** (1 connections) — `backend/services/email_service.py`
- **Fungsi utama pengiriman email hasil penilaian. Proses: 1. Ambil submission,…** (1 connections) — `backend/services/email_service.py`
- **Kirim ulang email dari dashboard admin. Increment retry_count pada email_log…** (1 connections) — `backend/services/email_service.py`
- *... and 2 more nodes in this community*

## Relationships

- [Submission Review & Manual Approval Router](Submission_Review_&_Manual_Approval_Router.md) (6 shared connections)
- [Hasil Penilaian & Score Override Router](Hasil_Penilaian_&_Score_Override_Router.md) (5 shared connections)
- [Mahasiswa & Submission SQLAlchemy Models](Mahasiswa_&_Submission_SQLAlchemy_Models.md) (4 shared connections)
- [Celery OCR-Scoring-Email Pipeline Worker](Celery_OCR-Scoring-Email_Pipeline_Worker.md) (4 shared connections)
- [Alembic Schema Versions & Dashboard Stats Router](Alembic_Schema_Versions_&_Dashboard_Stats_Router.md) (3 shared connections)
- [SQLAlchemy Database Engine & Core Models](SQLAlchemy_Database_Engine_&_Core_Models.md) (2 shared connections)
- [Token Usage & Exam Analytics Router](Token_Usage_&_Exam_Analytics_Router.md) (2 shared connections)
- [Pydantic App Settings & Pipeline Test](Pydantic_App_Settings_&_Pipeline_Test.md) (2 shared connections)
- [Mahasiswa CRUD & CSV Import/Export Router](Mahasiswa_CRUD_&_CSV_Import-Export_Router.md) (1 shared connections)
- [Celery Queue Status & Dispatch Service](Celery_Queue_Status_&_Dispatch_Service.md) (1 shared connections)
- [Ujian, Mahasiswa & Auth Pydantic Schemas](Ujian,_Mahasiswa_&_Auth_Pydantic_Schemas.md) (1 shared connections)

## Source Files

- `backend/models/email_log.py`
- `backend/models/hasil_penilaian.py`
- `backend/services/email_service.py`

## Audit Trail

- EXTRACTED: 58 (84%)
- INFERRED: 11 (16%)
- AMBIGUOUS: 0 (0%)

---

*Part of the graphify knowledge wiki. See [index](index.md) to navigate.*