# OpenAI GPT-4.1 Mini Scoring Service

> 16 nodes · cohesion 0.19

## Key Concepts

- **openai_service.py** (18 connections) — `backend/services/openai_service.py`
- **score_answers()** (9 connections) — `backend/services/openai_service.py`
- **OpenAIParseError** (9 connections) — `backend/utils/exceptions.py`
- **cleanup_and_structure_ocr()** (8 connections) — `backend/services/openai_service.py`
- **_get_client()** (5 connections) — `backend/services/openai_service.py`
- **_extract_json_from_text()** (4 connections) — `backend/services/openai_service.py`
- **_sanitize_scoring_result()** (3 connections) — `backend/services/openai_service.py`
- **OCR Confidence Score Threshold Policy (80%/60%)** (3 connections) — `README.md`
- **OpenAI** (2 connections)
- **services/openai_service.py — OpenAI GPT-4.1 mini Scoring Service AI Exam…** (1 connections) — `backend/services/openai_service.py`
- **Menilai setiap jawaban mahasiswa berdasarkan rubrik dan kunci jawaban dosen.…** (1 connections) — `backend/services/openai_service.py`
- **Kembalikan OpenAI client — buat jika belum ada (singleton).** (1 connections) — `backend/services/openai_service.py`
- **Coba ekstrak JSON dari teks yang mungkin mengandung penjelasan tambahan.…** (1 connections) — `backend/services/openai_service.py`
- **Sanitasi dan normalisasi satu hasil scoring. Pastikan semua field ada dengan…** (1 connections) — `backend/services/openai_service.py`
- **Membersihkan teks OCR mentah dan memisahkan jawaban per soal. Teks OCR sering…** (1 connections) — `backend/services/openai_service.py`
- **Output JSON dari OpenAI tidak sesuai struktur yang diharapkan. Celery akan…** (1 connections) — `backend/utils/exceptions.py`

## Relationships

- [Celery OCR-Scoring-Email Pipeline Worker](Celery_OCR-Scoring-Email_Pipeline_Worker.md) (10 shared connections)
- [Pydantic App Settings & Pipeline Test](Pydantic_App_Settings_&_Pipeline_Test.md) (5 shared connections)
- [Datalab Handwriting OCR Service](Datalab_Handwriting_OCR_Service.md) (4 shared connections)
- [Alembic Migrations, Admin CLI & OAuth Utilities](Alembic_Migrations,_Admin_CLI_&_OAuth_Utilities.md) (1 shared connections)
- [Celery Queue Status & Dispatch Service](Celery_Queue_Status_&_Dispatch_Service.md) (1 shared connections)
- [Alembic Schema Versions & Dashboard Stats Router](Alembic_Schema_Versions_&_Dashboard_Stats_Router.md) (1 shared connections)

## Source Files

- `README.md`
- `backend/services/openai_service.py`
- `backend/utils/exceptions.py`

## Audit Trail

- EXTRACTED: 41 (91%)
- INFERRED: 4 (9%)
- AMBIGUOUS: 0 (0%)

---

*Part of the graphify knowledge wiki. See [index](index.md) to navigate.*