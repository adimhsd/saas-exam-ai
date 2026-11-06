# Celery OCR-Scoring-Email Pipeline Worker

> 23 nodes · cohesion 0.14

## Key Concepts

- **tasks.py** (30 connections) — `backend/workers/tasks.py`
- **process_ocr_task()** (15 connections) — `backend/workers/tasks.py`
- **process_scoring_task()** (15 connections) — `backend/workers/tasks.py`
- **process_email_task()** (8 connections) — `backend/workers/tasks.py`
- **validate_scoring_output()** (6 connections) — `backend/services/openai_service.py`
- **_log_job()** (6 connections) — `backend/workers/tasks.py`
- **evaluate_confidence()** (5 connections) — `backend/services/datalab_service.py`
- **_get_db()** (5 connections) — `backend/workers/tasks.py`
- **_log_token_usage()** (5 connections) — `backend/workers/tasks.py`
- **build_final_result()** (4 connections) — `backend/services/openai_service.py`
- **_extract_drive_file_id()** (3 connections) — `backend/workers/tasks.py`
- **task** (3 connections)
- **Evaluasi confidence score OCR dan tentukan status. Threshold sesuai PRD: - ≥…** (1 connections) — `backend/services/datalab_service.py`
- **Validasi output scoring sebelum disimpan ke database. Cek: - Semua field wajib…** (1 connections) — `backend/services/openai_service.py`
- **Susun output JSON final dari semua hasil pipeline. Args: submission: Instance…** (1 connections) — `backend/services/openai_service.py`
- **workers/tasks.py — Celery Background Tasks AI Exam Assessment System Pipeline…** (1 connections) — `backend/workers/tasks.py`
- **Task 1: OCR lembar jawaban via Datalab API. Alur: 1. Ambil submission dari…** (1 connections) — `backend/workers/tasks.py`
- **Buat database session baru untuk digunakan dalam Celery task.** (1 connections) — `backend/workers/tasks.py`
- **Task 2: Penilaian jawaban menggunakan GPT-4.1 mini. Alur: 1. Ambil submission +…** (1 connections) — `backend/workers/tasks.py`
- **Catat entry ke tabel job_log. Args: db: SQLAlchemy session submission_id: ID…** (1 connections) — `backend/workers/tasks.py`
- **Task 3: Kirim email hasil penilaian via Resend. Alur: 1. Ambil hasil penilaian…** (1 connections) — `backend/workers/tasks.py`
- **Ekstrak Google Drive File ID dari berbagai format URL. Format yang didukung: -…** (1 connections) — `backend/workers/tasks.py`
- **Catat penggunaan token OpenAI ke tabel token_usage_log. Args: db: SQLAlchemy…** (1 connections) — `backend/workers/tasks.py`

## Relationships

- [Datalab Handwriting OCR Service](Datalab_Handwriting_OCR_Service.md) (11 shared connections)
- [OpenAI GPT-4.1 Mini Scoring Service](OpenAI_GPT-4.1_Mini_Scoring_Service.md) (10 shared connections)
- [Mahasiswa & Submission SQLAlchemy Models](Mahasiswa_&_Submission_SQLAlchemy_Models.md) (5 shared connections)
- [Resend Email Service & Hasil Penilaian Model](Resend_Email_Service_&_Hasil_Penilaian_Model.md) (4 shared connections)
- [Submission Review & Manual Approval Router](Submission_Review_&_Manual_Approval_Router.md) (4 shared connections)
- [Pydantic App Settings & Pipeline Test](Pydantic_App_Settings_&_Pipeline_Test.md) (3 shared connections)
- [Celery Queue Status & Dispatch Service](Celery_Queue_Status_&_Dispatch_Service.md) (2 shared connections)
- [Ujian & Soal Management Router](Ujian_&_Soal_Management_Router.md) (2 shared connections)
- [JobLog Pipeline Event Model](JobLog_Pipeline_Event_Model.md) (2 shared connections)
- [Token Usage & Exam Analytics Router](Token_Usage_&_Exam_Analytics_Router.md) (2 shared connections)
- [Ujian, Mahasiswa & Auth Pydantic Schemas](Ujian,_Mahasiswa_&_Auth_Pydantic_Schemas.md) (1 shared connections)

## Source Files

- `backend/services/datalab_service.py`
- `backend/services/openai_service.py`
- `backend/workers/tasks.py`

## Audit Trail

- EXTRACTED: 69 (85%)
- INFERRED: 12 (15%)
- AMBIGUOUS: 0 (0%)

---

*Part of the graphify knowledge wiki. See [index](index.md) to navigate.*