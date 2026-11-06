# Ujian

> God node · 24 connections · `backend/models/ujian.py`

**Community:** [Ujian, Mahasiswa & Auth Pydantic Schemas](Ujian,_Mahasiswa_&_Auth_Pydantic_Schemas.md)

## Connections by Relation

### contains
- models/ujian.py `EXTRACTED`

### imports
- routers/submission.py `EXTRACTED`
- routers/hasil.py `EXTRACTED`
- routers/upload.py `EXTRACTED`
- routers/analytics.py `EXTRACTED`
- routers/ujian.py `EXTRACTED`
- validators.py `EXTRACTED`
- models/__init__.py `EXTRACTED`

### inherits
- Base `EXTRACTED`

### method
- .__repr__() `EXTRACTED`

### rationale_for
- Model tabel ujian. Setiap ujian terhubung ke satu mata kuliah dan memiliki… `EXTRACTED`

### uses
- get_ujian_analytics() `INFERRED`
- list_hasil() `INFERRED`
- export_hasil_csv() `INFERRED`
- save_ujian_soal() `INFERRED`
- activate_ujian() `INFERRED`
- create_ujian() `INFERRED`
- update_ujian() `INFERRED`
- validate_ujian_active_by_id() `INFERRED`
- get_ujian() `INFERRED`
- list_ujian() `INFERRED`
- get_active_ujian_public() `INFERRED`
- delete_ujian() `INFERRED`
- validate_ujian_active() `INFERRED`

---

*Part of the graphify knowledge wiki. See [index](index.md) to navigate.*