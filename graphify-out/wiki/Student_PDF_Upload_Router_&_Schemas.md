# Student PDF Upload Router & Schemas

> 20 nodes · cohesion 0.12

## Key Concepts

- **schemas/upload.py** (9 connections) — `backend/schemas/upload.py`
- **get_active_ujian_public()** (6 connections) — `backend/routers/upload.py`
- **ActiveUjianPublicResponse** (5 connections) — `backend/schemas/upload.py`
- **SubmitUploadForm** (5 connections) — `backend/schemas/upload.py`
- **SubmitUploadResponse** (5 connections) — `backend/schemas/upload.py`
- **BaseModel** (4 connections)
- **.nama_tidak_boleh_kosong()** (3 connections) — `backend/schemas/upload.py`
- **.nim_hanya_angka()** (3 connections) — `backend/schemas/upload.py`
- **UjianInfoResponse** (3 connections) — `backend/schemas/upload.py`
- **Session** (2 connections)
- **field_validator** (2 connections)
- **get** (1 connections)
- **Mengembalikan daftar semua ujian yang aktif.** (1 connections) — `backend/routers/upload.py`
- **schemas/upload.py — Pydantic schemas untuk form upload mahasiswa AI Exam…** (1 connections) — `backend/schemas/upload.py`
- **Schema response untuk endpoint GET /api/ujian/{token}/info. Digunakan halaman…** (1 connections) — `backend/schemas/upload.py`
- **Schema response setelah mahasiswa berhasil upload.** (1 connections) — `backend/schemas/upload.py`
- **Schema validasi data form upload mahasiswa. Digunakan bersama UploadFile untuk…** (1 connections) — `backend/schemas/upload.py`
- **Hapus whitespace berlebih di nama.** (1 connections) — `backend/schemas/upload.py`
- **NIM hanya boleh berisi angka setelah di-strip.** (1 connections) — `backend/schemas/upload.py`
- **Schema response untuk daftar ujian aktif yang dapat dipilih mahasiswa.** (1 connections) — `backend/schemas/upload.py`

## Relationships

- [Ujian, Mahasiswa & Auth Pydantic Schemas](Ujian,_Mahasiswa_&_Auth_Pydantic_Schemas.md) (8 shared connections)
- [Alembic Schema Versions & Dashboard Stats Router](Alembic_Schema_Versions_&_Dashboard_Stats_Router.md) (1 shared connections)
- [Mata Kuliah & Admin Profile Endpoints](Mata_Kuliah_&_Admin_Profile_Endpoints.md) (1 shared connections)

## Source Files

- `backend/routers/upload.py`
- `backend/schemas/upload.py`

## Audit Trail

- EXTRACTED: 30 (91%)
- INFERRED: 3 (9%)
- AMBIGUOUS: 0 (0%)

---

*Part of the graphify knowledge wiki. See [index](index.md) to navigate.*