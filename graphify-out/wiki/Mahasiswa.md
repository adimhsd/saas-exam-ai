# Mahasiswa

> God node · 26 connections · `backend/models/mahasiswa.py`

**Community:** [Mahasiswa & Submission SQLAlchemy Models](Mahasiswa_&_Submission_SQLAlchemy_Models.md)

## Connections by Relation

### contains
- models/mahasiswa.py `EXTRACTED`

### imports
- routers/submission.py `EXTRACTED`
- routers/hasil.py `EXTRACTED`
- routers/upload.py `EXTRACTED`
- routers/mahasiswa.py `EXTRACTED`
- routers/ujian.py `EXTRACTED`
- validators.py `EXTRACTED`
- models/__init__.py `EXTRACTED`
- scratch_update_submission.py `EXTRACTED`

### inherits
- Base `EXTRACTED`

### method
- .__repr__() `EXTRACTED`

### rationale_for
- Model tabel mahasiswa. Data diimport dari CSV oleh dosen sebelum ujian dimulai. `EXTRACTED`

### uses
- list_hasil() `INFERRED`
- import_csv() `INFERRED`
- activate_ujian() `INFERRED`
- create_mahasiswa() `INFERRED`
- export_csv() `INFERRED`
- list_mahasiswa() `INFERRED`
- update_mahasiswa() `INFERRED`
- validate_student_in_class() `INFERRED`
- get_mahasiswa() `INFERRED`
- delete_mahasiswa() `INFERRED`
- list_kelas() `INFERRED`
- list_prodi() `INFERRED`
- validate_nim_email() `INFERRED`
- run() `INFERRED`

---

*Part of the graphify knowledge wiki. See [index](index.md) to navigate.*