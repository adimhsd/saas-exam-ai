# HasilPenilaian

> God node · 17 connections · `backend/models/hasil_penilaian.py`

**Community:** [Resend Email Service & Hasil Penilaian Model](Resend_Email_Service_&_Hasil_Penilaian_Model.md)

## Connections by Relation

### contains
- hasil_penilaian.py `EXTRACTED`

### imports
- routers/submission.py `EXTRACTED`
- routers/hasil.py `EXTRACTED`
- routers/analytics.py `EXTRACTED`
- tasks.py `EXTRACTED`
- models/__init__.py `EXTRACTED`
- email_service.py `EXTRACTED`

### inherits
- Base `EXTRACTED`

### method
- .__repr__() `EXTRACTED`

### rationale_for
- Model tabel hasil_penilaian. Menyimpan output JSON dari GPT-4.1 mini beserta… `EXTRACTED`

### uses
- get_ujian_analytics() `INFERRED`
- process_scoring_task() `INFERRED`
- list_hasil() `INFERRED`
- send_result_email() `INFERRED`
- export_hasil_csv() `INFERRED`
- override_score() `INFERRED`
- get_hasil_detail() `INFERRED`

---

*Part of the graphify knowledge wiki. See [index](index.md) to navigate.*