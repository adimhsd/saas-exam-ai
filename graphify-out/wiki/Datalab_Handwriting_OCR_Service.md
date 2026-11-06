# Datalab Handwriting OCR Service

> 27 nodes · cohesion 0.13

## Key Concepts

- **datalab_service.py** (20 connections) — `backend/services/datalab_service.py`
- **extract_text_from_pdf()** (14 connections) — `backend/services/datalab_service.py`
- **exceptions.py** (12 connections) — `backend/utils/exceptions.py`
- **DataLabParseError** (9 connections) — `backend/utils/exceptions.py`
- **Exception** (8 connections)
- **DataLabRateLimitError** (7 connections) — `backend/utils/exceptions.py`
- **DataLabServerError** (7 connections) — `backend/utils/exceptions.py`
- **DataLabTimeoutError** (7 connections) — `backend/utils/exceptions.py`
- **parse_ocr_result()** (5 connections) — `backend/services/datalab_service.py`
- **_parse_fallback_response()** (4 connections) — `backend/services/datalab_service.py`
- **_extract_confidence()** (3 connections) — `backend/services/datalab_service.py`
- **SubmissionDuplicateError** (3 connections) — `backend/utils/exceptions.py`
- **UjianNotActiveError** (3 connections) — `backend/utils/exceptions.py`
- **_async_sleep()** (2 connections) — `backend/services/datalab_service.py`
- **httpx** (2 connections)
- **services/datalab_service.py — Datalab OCR Service AI Exam Assessment System…** (1 connections) — `backend/services/datalab_service.py`
- **Parse dan normalisasi response dari Datalab API. Mendukung berbagai format…** (1 connections) — `backend/services/datalab_service.py`
- **Ekstrak atau estimasi confidence score dari response Datalab. Mendukung field:…** (1 connections) — `backend/services/datalab_service.py`
- **Coba parse response Datalab dengan format yang tidak dikenal. Digunakan sebagai…** (1 connections) — `backend/services/datalab_service.py`
- **Mengirim file PDF ke Datalab Marker API dan menunggu hasil OCR. Datalab bekerja…** (1 connections) — `backend/services/datalab_service.py`
- **utils/exceptions.py — Custom exception classes AI Exam Assessment System…** (1 connections) — `backend/utils/exceptions.py`
- **Datalab API mengembalikan HTTP 429 (Too Many Requests). Celery akan retry…** (1 connections) — `backend/utils/exceptions.py`
- **Datalab API mengembalikan HTTP 5xx. Celery akan retry dengan countdown=10 detik.** (1 connections) — `backend/utils/exceptions.py`
- **Koneksi ke Datalab API timeout. Celery akan retry dengan countdown=15 detik.** (1 connections) — `backend/utils/exceptions.py`
- **Response Datalab tidak dapat diparsing / format tidak valid. Tidak akan di-…** (1 connections) — `backend/utils/exceptions.py`
- *... and 2 more nodes in this community*

## Relationships

- [Celery OCR-Scoring-Email Pipeline Worker](Celery_OCR-Scoring-Email_Pipeline_Worker.md) (11 shared connections)
- [Pydantic App Settings & Pipeline Test](Pydantic_App_Settings_&_Pipeline_Test.md) (5 shared connections)
- [Alembic Migrations, Admin CLI & OAuth Utilities](Alembic_Migrations,_Admin_CLI_&_OAuth_Utilities.md) (4 shared connections)
- [OpenAI GPT-4.1 Mini Scoring Service](OpenAI_GPT-4.1_Mini_Scoring_Service.md) (4 shared connections)
- [Celery Queue Status & Dispatch Service](Celery_Queue_Status_&_Dispatch_Service.md) (1 shared connections)
- [Alembic Schema Versions & Dashboard Stats Router](Alembic_Schema_Versions_&_Dashboard_Stats_Router.md) (1 shared connections)

## Source Files

- `backend/services/datalab_service.py`
- `backend/utils/exceptions.py`

## Audit Trail

- EXTRACTED: 67 (93%)
- INFERRED: 5 (7%)
- AMBIGUOUS: 0 (0%)

---

*Part of the graphify knowledge wiki. See [index](index.md) to navigate.*