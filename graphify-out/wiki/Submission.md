# Submission

> God node · 36 connections · `backend/models/submission.py`

**Community:** [Mahasiswa & Submission SQLAlchemy Models](Mahasiswa_&_Submission_SQLAlchemy_Models.md)

## Connections by Relation

### contains
- models/submission.py `EXTRACTED`

### imports
- routers/submission.py `EXTRACTED`
- routers/hasil.py `EXTRACTED`
- routers/upload.py `EXTRACTED`
- routers/analytics.py `EXTRACTED`
- tasks.py `EXTRACTED`
- routers/dashboard.py `EXTRACTED`
- validators.py `EXTRACTED`
- models/__init__.py `EXTRACTED`
- email_service.py `EXTRACTED`
- scratch_update_submission.py `EXTRACTED`

### inherits
- Base `EXTRACTED`

### method
- .__repr__() `EXTRACTED`

### rationale_for
- Model tabel submission. Merepresentasikan satu upload jawaban dari satu… `EXTRACTED`

### uses
- [submit_upload_public()](submit_upload_public.md) `INFERRED`
- get_ujian_analytics() `INFERRED`
- process_ocr_task() `INFERRED`
- process_scoring_task() `INFERRED`
- list_hasil() `INFERRED`
- send_result_email() `INFERRED`
- export_hasil_csv() `INFERRED`
- get_dashboard_stats() `INFERRED`
- list_submissions() `INFERRED`
- update_ocr_text() `INFERRED`
- process_email_task() `INFERRED`
- get_submission() `INFERRED`
- get_recent_submissions() `INFERRED`
- reset_submission() `INFERRED`
- trigger_resend_email() `INFERRED`
- validate_no_duplicate_submission() `INFERRED`
- approve_and_score() `INFERRED`
- confirm_and_send_email() `INFERRED`
- mark_failed() `INFERRED`
- retry_ocr() `INFERRED`
- *…and 2 more `uses` connection(s) not listed (lowest-degree first to go)*

---

*Part of the graphify knowledge wiki. See [index](index.md) to navigate.*