# submit_upload_public()

> God node · 19 connections · `backend/routers/upload.py`

**Community:** [Ujian, Mahasiswa & Auth Pydantic Schemas](Ujian,_Mahasiswa_&_Auth_Pydantic_Schemas.md)

## Connections by Relation

### calls
- upload_file_to_drive() `EXTRACTED`
- validate_turnstile() `EXTRACTED`
- validate_ujian_active_by_id() `EXTRACTED`
- validate_student_in_class() `EXTRACTED`
- validate_no_duplicate_submission() `EXTRACTED`
- validate_pdf_file() `EXTRACTED`
- push_to_queue() `EXTRACTED`
- validate_email_format() `EXTRACTED`
- validate_email_domain() `EXTRACTED`

### contains
- routers/upload.py `EXTRACTED`

### rationale_for
- Endpoint submit lembar jawaban PDF oleh mahasiswa dengan validasi kelas, NIM,… `EXTRACTED`

### references
- Session `EXTRACTED`
- post `EXTRACTED`
- limit `EXTRACTED`
- Request `EXTRACTED`
- UploadFile `EXTRACTED`

### uses
- [Submission](Submission.md) `INFERRED`
- JobLog `INFERRED`
- SubmitUploadResponse `INFERRED`

---

*Part of the graphify knowledge wiki. See [index](index.md) to navigate.*