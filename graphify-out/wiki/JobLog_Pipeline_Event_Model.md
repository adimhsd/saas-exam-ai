# JobLog Pipeline Event Model

> 4 nodes · cohesion 0.50

## Key Concepts

- **JobLog** (11 connections) — `backend/models/job_log.py`
- **.__repr__()** (1 connections) — `backend/models/job_log.py`
- **Base** (1 connections)
- **Model tabel job_log. Setiap baris merepresentasikan satu event dalam pipeline…** (1 connections) — `backend/models/job_log.py`

## Relationships

- [Celery OCR-Scoring-Email Pipeline Worker](Celery_OCR-Scoring-Email_Pipeline_Worker.md) (2 shared connections)
- [Submission Review & Manual Approval Router](Submission_Review_&_Manual_Approval_Router.md) (2 shared connections)
- [Ujian, Mahasiswa & Auth Pydantic Schemas](Ujian,_Mahasiswa_&_Auth_Pydantic_Schemas.md) (2 shared connections)
- [Mahasiswa & Submission SQLAlchemy Models](Mahasiswa_&_Submission_SQLAlchemy_Models.md) (1 shared connections)
- [SQLAlchemy Database Engine & Core Models](SQLAlchemy_Database_Engine_&_Core_Models.md) (1 shared connections)

## Source Files

- `backend/models/job_log.py`

## Audit Trail

- EXTRACTED: 9 (82%)
- INFERRED: 2 (18%)
- AMBIGUOUS: 0 (0%)

---

*Part of the graphify knowledge wiki. See [index](index.md) to navigate.*