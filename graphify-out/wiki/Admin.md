# Admin

> God node · 56 connections · `backend/models/admin.py`

**Community:** [Submission Review & Manual Approval Router](Submission_Review_&_Manual_Approval_Router.md)

## Connections by Relation

### calls
- seed_admin() `EXTRACTED`
- create_admin() `EXTRACTED`

### contains
- admin.py `EXTRACTED`

### imports
- routers/submission.py `EXTRACTED`
- routers/hasil.py `EXTRACTED`
- routers/analytics.py `EXTRACTED`
- routers/mahasiswa.py `EXTRACTED`
- routers/ujian.py `EXTRACTED`
- routers/dashboard.py `EXTRACTED`
- routers/auth.py `EXTRACTED`
- auth_service.py `EXTRACTED`
- models/__init__.py `EXTRACTED`
- routers/mata_kuliah.py `EXTRACTED`
- manage_admin.py `EXTRACTED`
- seed_admin.py `EXTRACTED`

### inherits
- Base `EXTRACTED`

### method
- .__repr__() `EXTRACTED`

### rationale_for
- Model tabel admin. Dosen/admin login menggunakan email dan password untuk… `EXTRACTED`

### uses
- get_ujian_analytics() `INFERRED`
- get_current_admin() `INFERRED`
- list_hasil() `INFERRED`
- export_hasil_csv() `INFERRED`
- login() `INFERRED`
- save_ujian_soal() `INFERRED`
- get_token_usage() `INFERRED`
- update_me() `INFERRED`
- get_dashboard_stats() `INFERRED`
- override_score() `INFERRED`
- import_csv() `INFERRED`
- list_submissions() `INFERRED`
- update_ocr_text() `INFERRED`
- activate_ujian() `INFERRED`
- create_ujian() `INFERRED`
- get_hasil_detail() `INFERRED`
- create_mahasiswa() `INFERRED`
- export_csv() `INFERRED`
- create_mata_kuliah() `INFERRED`
- update_mata_kuliah() `INFERRED`
- *…and 18 more `uses` connection(s) not listed (lowest-degree first to go)*

---

*Part of the graphify knowledge wiki. See [index](index.md) to navigate.*