# Token Usage & Exam Analytics Router

> 22 nodes · cohesion 0.22

## Key Concepts

- **routers/analytics.py** (35 connections) — `backend/routers/analytics.py`
- **get_ujian_analytics()** (15 connections) — `backend/routers/analytics.py`
- **TokenUsageLog** (12 connections) — `backend/models/token_usage_log.py`
- **schemas/analytics.py** (11 connections) — `backend/schemas/analytics.py`
- **get_token_usage()** (8 connections) — `backend/routers/analytics.py`
- **BaseModel** (8 connections)
- **TokenUsageSummary** (5 connections) — `backend/schemas/analytics.py`
- **math** (5 connections)
- **AnalyticsResponse** (4 connections) — `backend/schemas/analytics.py`
- **AnalyticsStatistik** (4 connections) — `backend/schemas/analytics.py`
- **DistribusiNilai** (4 connections) — `backend/schemas/analytics.py`
- **OCRStatusBreakdown** (4 connections) — `backend/schemas/analytics.py`
- **PerformaSoal** (4 connections) — `backend/schemas/analytics.py`
- **TokenUsageDetail** (4 connections) — `backend/schemas/analytics.py`
- **TokenUsageResponse** (4 connections) — `backend/schemas/analytics.py`
- **calculate_std_dev()** (3 connections) — `backend/routers/analytics.py`
- **get** (2 connections)
- **Session** (2 connections)
- **Base** (1 connections)
- **Model tabel token_usage_log. Digunakan untuk kalkulasi biaya per sesi ujian dan…** (1 connections) — `backend/models/token_usage_log.py`
- **.__repr__()** (1 connections) — `backend/models/token_usage_log.py`
- **backend/routers/analytics.py — Router untuk data analitik dan statistik AI Exam…** (1 connections) — `backend/routers/analytics.py`

## Relationships

- [SQLAlchemy Database Engine & Core Models](SQLAlchemy_Database_Engine_&_Core_Models.md) (6 shared connections)
- [Ujian, Mahasiswa & Auth Pydantic Schemas](Ujian,_Mahasiswa_&_Auth_Pydantic_Schemas.md) (5 shared connections)
- [Mahasiswa & Submission SQLAlchemy Models](Mahasiswa_&_Submission_SQLAlchemy_Models.md) (4 shared connections)
- [Alembic Schema Versions & Dashboard Stats Router](Alembic_Schema_Versions_&_Dashboard_Stats_Router.md) (4 shared connections)
- [JWT Authentication & Database Dependencies](JWT_Authentication_&_Database_Dependencies.md) (3 shared connections)
- [Submission Review & Manual Approval Router](Submission_Review_&_Manual_Approval_Router.md) (3 shared connections)
- [Hasil Penilaian & Score Override Router](Hasil_Penilaian_&_Score_Override_Router.md) (3 shared connections)
- [Celery OCR-Scoring-Email Pipeline Worker](Celery_OCR-Scoring-Email_Pipeline_Worker.md) (2 shared connections)
- [Resend Email Service & Hasil Penilaian Model](Resend_Email_Service_&_Hasil_Penilaian_Model.md) (2 shared connections)
- [Celery Queue Status & Dispatch Service](Celery_Queue_Status_&_Dispatch_Service.md) (1 shared connections)
- [FastAPI App Entrypoint & Architecture Docs](FastAPI_App_Entrypoint_&_Architecture_Docs.md) (1 shared connections)
- [Mata Kuliah & Admin Profile Endpoints](Mata_Kuliah_&_Admin_Profile_Endpoints.md) (1 shared connections)

## Source Files

- `backend/models/token_usage_log.py`
- `backend/routers/analytics.py`
- `backend/schemas/analytics.py`

## Audit Trail

- EXTRACTED: 70 (80%)
- INFERRED: 17 (20%)
- AMBIGUOUS: 0 (0%)

---

*Part of the graphify knowledge wiki. See [index](index.md) to navigate.*