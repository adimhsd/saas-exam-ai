"""
services/email_service.py — Email Service via Resend
AI Exam Assessment System

Mengirim email otomatis hasil penilaian ujian ke email kampus mahasiswa.
Mendukung dua template:
1. FINAL — Hasil penilaian final (OCR_SUCCESS)
2. SEMENTARA — Hasil sementara (NEEDS_REVIEW, butuh verifikasi manual)

Pengirim dikonfigurasi via env vars:
  EMAIL_FROM_ADDRESS = exam-ai@adi-muhamad.my.id
  EMAIL_FROM_NAME    = Exam AI System by Adi Muhamad
  RESEND_API_KEY     = re_...

Resend API docs: https://resend.com/docs
"""

import logging
from datetime import datetime, timezone
from typing import Optional

from config import get_settings

settings = get_settings()
logger = logging.getLogger(__name__)


# ============================================================
# FUNGSI UTAMA — dipanggil dari Celery email_task
# ============================================================

def send_result_email(submission_id: int, db) -> dict:
    """
    Fungsi utama pengiriman email hasil penilaian.

    Proses:
    1. Ambil submission, hasil_penilaian, ujian, mahasiswa dari DB
    2. Tentukan template: FINAL atau SEMENTARA (berdasarkan is_sementara)
    3. Generate subject + HTML body
    4. Kirim via Resend API
    5. Catat ke email_log
    6. Update status submission → DONE

    Args:
        submission_id: ID submission
        db: SQLAlchemy Session

    Returns:
        dict berisi success, email_log_id, email_tujuan, status

    Raises:
        ValueError: Jika submission atau hasil tidak ditemukan
        Exception: Jika pengiriman email via Resend gagal
    """
    from models.submission import Submission
    from models.hasil_penilaian import HasilPenilaian
    from models.email_log import EmailLog

    # ---- 1. Ambil data dari database ----
    submission = db.query(Submission).filter(
        Submission.id == submission_id
    ).first()

    if not submission:
        raise ValueError(f"Submission ID {submission_id} tidak ditemukan")

    hasil = db.query(HasilPenilaian).filter(
        HasilPenilaian.submission_id == submission_id
    ).first()

    if not hasil:
        raise ValueError(
            f"Hasil penilaian untuk submission {submission_id} belum ada. "
            f"Pastikan scoring task sudah selesai."
        )

    # ---- 2. Susun data untuk template ----
    email_data = {
        "nama_mahasiswa": submission.mahasiswa.nama,
        "nim": submission.mahasiswa.nim,
        "email_tujuan": submission.mahasiswa.email,
        "nama_ujian": submission.ujian.nama,
        "nama_mata_kuliah": submission.ujian.mata_kuliah.nama,
        "kelas": submission.ujian.kelas or "",
        "tanggal_ujian": submission.created_at,
        "hasil_json": hasil.hasil_json or {},
        "file_url": (
            f"https://exam-ai.febuniku.dpdns.org{submission.file_url}"
            if submission.file_url and submission.file_url.startswith("/")
            else (submission.file_url or "#")
        ),
        "is_sementara": hasil.is_sementara,
    }

    # ---- 3. Generate konten email ----
    if hasil.is_sementara:
        subject, html_body = generate_sementara_email_content(email_data)
    else:
        subject, html_body = generate_final_email_content(email_data)

    # ---- 4. Buat record atau ambil email_log lama ----
    email_log = db.query(EmailLog).filter(EmailLog.submission_id == submission_id).first()
    if email_log:
        email_log.recipient = email_data["email_tujuan"]
        email_log.template_type = "SEMENTARA" if hasil.is_sementara else "FINAL"
        email_log.status = "SENDING"
        email_log.retry_count += 1
    else:
        email_log = EmailLog(
            submission_id=submission_id,
            recipient=email_data["email_tujuan"],
            template_type="SEMENTARA" if hasil.is_sementara else "FINAL",
            status="SENDING",
            retry_count=0,
        )
        db.add(email_log)
    db.flush()  # Dapatkan ID sebelum commit

    # ---- 5. Kirim via Resend ----
    try:
        resend_id = _send_via_resend(
            to_email=email_data["email_tujuan"],
            subject=subject,
            html_body=html_body,
        )

        email_log.resend_id = resend_id
        email_log.status = "SENT"
        email_log.sent_at = datetime.now(timezone.utc)

        # Update status submission → DONE
        submission.status = "DONE"
        submission.updated_at = datetime.now(timezone.utc)

        db.commit()

        logger.info(
            f"Email BERHASIL → {email_data['email_tujuan']} "
            f"(submission={submission_id}, template={'SEMENTARA' if hasil.is_sementara else 'FINAL'})"
        )

        return {
            "success": True,
            "email_log_id": email_log.id,
            "email_tujuan": email_data["email_tujuan"],
            "status": "SENT",
            "template": "SEMENTARA" if hasil.is_sementara else "FINAL",
        }

    except Exception as e:
        email_log.status = "FAILED"
        email_log.error_message = str(e)[:500]
        db.commit()

        logger.error(
            f"Email GAGAL → {email_data['email_tujuan']} "
            f"(submission={submission_id}): {e}"
        )
        raise


# ============================================================
# FUNGSI INTERNAL — Kirim via Resend API
# ============================================================

def _send_via_resend(to_email: str, subject: str, html_body: str) -> str:
    """
    Kirim email menggunakan Resend API.

    Args:
        to_email: Alamat email tujuan
        subject: Subject email
        html_body: Konten HTML email

    Returns:
        Resend message ID

    Raises:
        ValueError: Jika RESEND_API_KEY tidak dikonfigurasi
        Exception: Jika Resend API mengembalikan error
    """
    import resend

    api_key = settings.resend_api_key
    if not api_key:
        raise ValueError(
            "RESEND_API_KEY belum dikonfigurasi. "
            "Tambahkan ke file .env dan restart aplikasi."
        )

    resend.api_key = api_key

    # Format sender: "Nama <email@domain.com>"
    from_email = f"{settings.email_from_name} <{settings.email_from_address}>"

    params: resend.Emails.SendParams = {
        "from": from_email,
        "to": [to_email],
        "subject": subject,
        "html": html_body,
    }

    response = resend.Emails.send(params)

    if not response or not response.get("id"):
        raise Exception(
            f"Resend API mengembalikan response tidak valid: {response}"
        )

    logger.info(
        f"Resend API: email terkirim → id={response['id']}, "
        f"from={from_email}, to={to_email}"
    )
    return response["id"]


# ============================================================
# GENERATOR TEMPLATE — FINAL
# ============================================================

def generate_final_email_content(data: dict) -> tuple[str, str]:
    """
    Generate subject dan HTML body email untuk hasil FINAL.

    Args:
        data: dict berisi data mahasiswa, ujian, dan hasil penilaian

    Returns:
        tuple (subject, html_body)
    """
    nama_ujian = data.get("nama_ujian", "")
    nama_mk = data.get("nama_mata_kuliah", "")
    subject = f"Hasil Ujian {nama_ujian} — {nama_mk}"
    html_body = _build_email_html(data, is_sementara=False)
    return subject, html_body


# ============================================================
# GENERATOR TEMPLATE — SEMENTARA
# ============================================================

def generate_sementara_email_content(data: dict) -> tuple[str, str]:
    """
    Generate subject dan HTML body email untuk hasil SEMENTARA.
    Sama dengan FINAL tapi ada banner peringatan di bagian bawah.

    Args:
        data: dict berisi data mahasiswa, ujian, dan hasil penilaian

    Returns:
        tuple (subject, html_body)
    """
    nama_ujian = data.get("nama_ujian", "")
    nama_mk = data.get("nama_mata_kuliah", "")
    subject = f"[SEMENTARA] Hasil Ujian {nama_ujian} — {nama_mk}"
    html_body = _build_email_html(data, is_sementara=True)
    return subject, html_body


# ============================================================
# HTML BUILDER — Internal
# ============================================================

def _format_jawaban_bersih(jawaban_bersih) -> str:
    if not jawaban_bersih:
        return "Teks jawaban tidak tersedia."
    if isinstance(jawaban_bersih, str):
        return jawaban_bersih
    if isinstance(jawaban_bersih, dict):
        try:
            # Sort keys numerically if they are numbers
            sorted_keys = sorted(
                jawaban_bersih.keys(),
                key=lambda x: int(x) if str(x).isdigit() else 999
            )
            items = []
            for k in sorted_keys:
                items.append(f"Soal {k}:\n{jawaban_bersih[k]}")
            return "\n\n".join(items)
        except Exception:
            return "\n".join([f"{k}: {v}" for k, v in jawaban_bersih.items()])
    return str(jawaban_bersih)


def _build_email_html(data: dict, is_sementara: bool) -> str:
    """
    Build HTML email yang mobile-friendly, clean, dan profesional.

    Desain:
    - Header gradient biru dengan nama sistem
    - Card identitas mahasiswa
    - Info ujian
    - Total nilai besar dan berwarna
    - Tabel detail per soal dengan feedback
    - Banner peringatan (hanya untuk SEMENTARA)
    - Tombol lihat lembar jawaban (Drive link)
    - Footer institusi

    Args:
        data: Data email lengkap
        is_sementara: True jika hasil masih perlu review manual

    Returns:
        HTML string
    """
    hasil_json = data.get("hasil_json", {})
    soal_list = hasil_json.get("soal", [])
    total_skor = hasil_json.get("total_skor", 0)
    total_maks = hasil_json.get("total_skor_maksimal", 100)
    rata_rata = hasil_json.get("rata_rata_skor", 0)
    file_url = data.get("file_url", "#")

    jawaban_bersih = hasil_json.get("jawaban_bersih")
    jawaban_bersih_formatted = _format_jawaban_bersih(jawaban_bersih)

    nama = data.get("nama_mahasiswa", "-")
    nim = data.get("nim", "-")
    nama_ujian = data.get("nama_ujian", "-")
    nama_mk = data.get("nama_mata_kuliah", "-")
    kelas = data.get("kelas", "")
    tanggal = data.get("tanggal_ujian")
    tanggal_str = tanggal.strftime("%d %B %Y, %H:%M WIB") if tanggal else "-"

    institution = settings.institution_name
    system_name = settings.email_from_name

    # Tentukan warna dan predikat huruf mutu berdasarkan persentase nilai
    persen = round((total_skor / total_maks) * 100, 4) if total_maks > 0 else 0
    if persen >= 81.0:
        nilai_color = "#15803d"
        nilai_bg = "#f0fdf4"
        nilai_label = "Predikat / Huruf Mutu: A"
    elif persen >= 75.0:
        nilai_color = "#16a34a"
        nilai_bg = "#f0fdf4"
        nilai_label = "Predikat / Huruf Mutu: AB"
    elif persen >= 69.0:
        nilai_color = "#1d4ed8"
        nilai_bg = "#eff6ff"
        nilai_label = "Predikat / Huruf Mutu: B"
    elif persen >= 63.0:
        nilai_color = "#2563eb"
        nilai_bg = "#eff6ff"
        nilai_label = "Predikat / Huruf Mutu: BC"
    elif persen >= 57.0:
        nilai_color = "#ca8a04"
        nilai_bg = "#fefce8"
        nilai_label = "Predikat / Huruf Mutu: C"
    elif persen >= 51.0:
        nilai_color = "#d97706"
        nilai_bg = "#fffbeb"
        nilai_label = "Predikat / Huruf Mutu: CD"
    elif persen >= 45.0:
        nilai_color = "#ea580c"
        nilai_bg = "#fff7ed"
        nilai_label = "Predikat / Huruf Mutu: D"
    else:
        nilai_color = "#dc2626"
        nilai_bg = "#fef2f2"
        nilai_label = "Predikat / Huruf Mutu: E"

    # Build baris tabel per soal
    soal_rows = ""
    for s in soal_list:
        soal_persen = (s.get("skor", 0) / s.get("skor_maksimal", 1) * 100) if s.get("skor_maksimal") else 0
        skor_color = "#16a34a" if soal_persen >= 75 else ("#d97706" if soal_persen >= 50 else "#dc2626")

        feedback = s.get("feedback", "-")

        # Keywords ditemukan & tidak ditemukan
        kw_found = s.get("keyword_ditemukan", [])
        kw_not_found = s.get("keyword_tidak_ditemukan", [])
        kw_html = ""
        if kw_found or kw_not_found:
            kw_html += "<div style='margin-top: 8px; font-size: 11px;'>"
            if kw_found:
                for kw in kw_found:
                    kw_html += f"<span style='display: inline-block; margin-right: 4px; margin-bottom: 4px; padding: 2px 6px; background-color: #ecfdf5; color: #047857; border-radius: 9999px; font-weight: 600;'>✓ {kw}</span>"
            if kw_not_found:
                for kw in kw_not_found:
                    kw_html += f"<span style='display: inline-block; margin-right: 4px; margin-bottom: 4px; padding: 2px 6px; background-color: #fef2f2; color: #b91c1c; border-radius: 9999px; font-weight: 600;'>✗ {kw}</span>"
            kw_html += "</div>"

        soal_rows += f"""
        <tr>
            <td style="padding:12px 8px;border-bottom:1px solid #f1f5f9;
                       text-align:center;font-weight:700;color:#1e293b;
                       font-size:15px;">{s.get("nomor", "-")}</td>
            <td style="padding:12px 8px;border-bottom:1px solid #f1f5f9;
                       text-align:center;">
                <span style="font-weight:800;color:{skor_color};font-size:16px;">
                    {s.get("skor", 0)}
                </span>
                <span style="color:#9ca3af;font-size:13px;">/{s.get("skor_maksimal", 0)}</span>
            </td>
            <td style="padding:12px 8px;border-bottom:1px solid #f1f5f9;
                       font-size:13px;color:#475569;line-height:1.5;">
                {feedback}{kw_html}
            </td>
        </tr>"""

    # Banner sementara (hanya jika is_sementara=True)
    banner_sementara = ""
    if is_sementara:
        banner_sementara = """
        <div style="margin:28px 0;padding:20px 24px;
                    background:#fff7ed;border-left:4px solid #f97316;
                    border-radius:0 8px 8px 0;">
            <p style="margin:0 0 8px;font-size:15px;font-weight:700;
                      color:#c2410c;display:flex;align-items:center;gap:8px;">
                ⚠️ CATATAN PENTING
            </p>
            <p style="margin:0;font-size:13px;color:#92400e;line-height:1.7;">
                Nilai di atas bersifat <strong>SEMENTARA</strong> dan belum final.<br>
                Sistem mendeteksi bahwa kualitas scan dokumen Anda menghasilkan
                pembacaan teks yang kurang optimal sehingga akurasi penilaian
                perlu diverifikasi.<br><br>
                <strong>Dosen akan melakukan verifikasi manual</strong> dan
                nilai final akan dikonfirmasi dalam waktu dekat melalui
                sistem akademik.
            </p>
        </div>"""

    # Nomor soal info
    jumlah_soal = len(soal_list)
    soal_info = f"{jumlah_soal} soal" if jumlah_soal > 0 else "-"

    html = f"""<!DOCTYPE html>
<html lang="id">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>Hasil Ujian — {nama_ujian}</title>
</head>
<body style="margin:0;padding:0;background-color:#f1f5f9;
             font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,
             'Helvetica Neue',Arial,sans-serif;">

<div style="max-width:600px;margin:32px auto;background:#ffffff;
            border-radius:16px;overflow:hidden;
            box-shadow:0 4px 24px rgba(0,0,0,0.10);">

    <!-- ====== HEADER ====== -->
    <div style="background:linear-gradient(135deg,#1e3a8a 0%,#2563eb 50%,#3b82f6 100%);
                padding:36px 28px;text-align:center;">
        <p style="margin:0 0 6px;font-size:11px;color:#bfdbfe;
                  text-transform:uppercase;letter-spacing:2px;font-weight:600;">
            {system_name}
        </p>
        <h1 style="margin:0 0 6px;font-size:24px;font-weight:800;
                   color:#ffffff;letter-spacing:-0.5px;">
            Hasil Penilaian Ujian
        </h1>
        <p style="margin:0;font-size:13px;color:#93c5fd;">
            {institution}
        </p>
    </div>

    <!-- ====== BODY ====== -->
    <div style="padding:32px 28px;">

        <!-- Identitas Mahasiswa -->
        <div style="background:#f8fafc;border:1px solid #e2e8f0;
                    border-radius:10px;padding:18px 20px;margin-bottom:24px;">
            <p style="margin:0 0 2px;font-size:11px;color:#94a3b8;
                      text-transform:uppercase;letter-spacing:1px;font-weight:600;">
                Identitas Mahasiswa
            </p>
            <p style="margin:8px 0 4px;font-size:20px;font-weight:800;
                      color:#0f172a;letter-spacing:-0.3px;">{nama}</p>
            <p style="margin:0;font-size:14px;color:#64748b;font-weight:500;">
                NIM: <strong style="color:#1e293b;">{nim}</strong>
            </p>
        </div>

        <!-- Info Ujian -->
        <table style="width:100%;border-collapse:collapse;margin-bottom:24px;
                      background:#f8fafc;border-radius:10px;
                      border:1px solid #e2e8f0;overflow:hidden;">
            <tr>
                <td style="padding:10px 20px;font-size:12px;color:#94a3b8;
                           font-weight:600;text-transform:uppercase;
                           letter-spacing:0.5px;width:35%;
                           border-bottom:1px solid #e2e8f0;">Mata Kuliah</td>
                <td style="padding:10px 20px;font-size:14px;font-weight:600;
                           color:#1e293b;border-bottom:1px solid #e2e8f0;">{nama_mk}</td>
            </tr>
            <tr>
                <td style="padding:10px 20px;font-size:12px;color:#94a3b8;
                           font-weight:600;text-transform:uppercase;
                           letter-spacing:0.5px;border-bottom:1px solid #e2e8f0;">
                    Nama Ujian</td>
                <td style="padding:10px 20px;font-size:14px;font-weight:600;
                           color:#1e293b;border-bottom:1px solid #e2e8f0;">
                    {nama_ujian}{f" — Kelas {kelas}" if kelas else ""}
                </td>
            </tr>
            <tr>
                <td style="padding:10px 20px;font-size:12px;color:#94a3b8;
                           font-weight:600;text-transform:uppercase;
                           letter-spacing:0.5px;border-bottom:1px solid #e2e8f0;">
                    Jumlah Soal</td>
                <td style="padding:10px 20px;font-size:14px;color:#1e293b;
                           border-bottom:1px solid #e2e8f0;">{soal_info}</td>
            </tr>
            <tr>
                <td style="padding:10px 20px;font-size:12px;color:#94a3b8;
                           font-weight:600;text-transform:uppercase;
                           letter-spacing:0.5px;">Tanggal</td>
                <td style="padding:10px 20px;font-size:14px;
                           color:#1e293b;">{tanggal_str}</td>
            </tr>
        </table>

        <!-- Nilai Total (Ditampilkan Besar dan Jelas) -->
        <div style="text-align:center;padding:32px 20px;
                    background:{nilai_bg};border:2px solid {nilai_color}20;
                    border-radius:12px;margin-bottom:28px;">
            <p style="margin:0 0 4px;font-size:12px;color:#94a3b8;
                      text-transform:uppercase;letter-spacing:1.5px;font-weight:600;">
                TOTAL NILAI AKHIR
            </p>
            <div style="margin:12px 0;">
                <span style="font-size:72px;font-weight:900;color:{nilai_color};
                             line-height:1;letter-spacing:-3px;">{total_skor}</span>
                <span style="font-size:28px;color:#94a3b8;font-weight:300;">
                    /{total_maks}
                </span>
            </div>
            <p style="margin:4px 0 8px;font-size:14px;color:#64748b;">
                Rata-rata: <strong>{rata_rata}</strong> poin
            </p>
            <span style="display:inline-block;padding:6px 18px;
                         background:{nilai_color};color:#ffffff;
                         border-radius:24px;font-size:13px;font-weight:700;
                         letter-spacing:0.5px;">
                {nilai_label}
            </span>
        </div>

        <!-- Lembar Jawaban Hasil Koreksi AI -->
        <h3 style="margin:0 0 14px;font-size:15px;font-weight:700;
                   color:#0f172a;border-left:3px solid #10b981;
                   padding-left:10px;">
            Lembar Jawaban Anda (Hasil Digitasi & Koreksi AI)
        </h3>
        <div style="background-color:#f8fafc; border:1px solid #e2e8f0;
                    border-radius:10px; padding:16px; margin-bottom:28px;
                    font-size:13px; color:#334155; font-family:monospace;
                    white-space:pre-wrap; line-height:1.6;">{jawaban_bersih_formatted}</div>

        <!-- Tabel Detail Per Soal -->
        <h3 style="margin:0 0 14px;font-size:15px;font-weight:700;
                   color:#0f172a;border-left:3px solid #2563eb;
                   padding-left:10px;">
            Detail Penilaian Per Soal
        </h3>
        <table style="width:100%;border-collapse:collapse;
                      border:1px solid #e2e8f0;border-radius:10px;
                      overflow:hidden;margin-bottom:28px;">
            <thead>
                <tr style="background:#f1f5f9;">
                    <th style="padding:11px 8px;text-align:center;font-size:12px;
                               color:#64748b;font-weight:700;
                               border-bottom:2px solid #e2e8f0;width:10%;">No.</th>
                    <th style="padding:11px 8px;text-align:center;font-size:12px;
                               color:#64748b;font-weight:700;
                               border-bottom:2px solid #e2e8f0;width:18%;">Skor</th>
                    <th style="padding:11px 12px;text-align:left;font-size:12px;
                               color:#64748b;font-weight:700;
                               border-bottom:2px solid #e2e8f0;">Feedback dari AI</th>
                </tr>
            </thead>
            <tbody>
                {soal_rows if soal_rows else
                '<tr><td colspan="3" style="padding:20px;text-align:center;color:#94a3b8;">'
                'Belum ada detail penilaian per soal.</td></tr>'}
            </tbody>
        </table>

        {banner_sementara}

        <!-- Tombol Lihat Lembar Jawaban -->
        <div style="text-align:center;margin-bottom:28px;">
            <a href="{file_url}"
               style="display:inline-block;padding:14px 32px;
                      background:linear-gradient(135deg,#1e3a8a,#2563eb);
                      color:#ffffff;text-decoration:none;border-radius:8px;
                      font-size:14px;font-weight:700;letter-spacing:0.3px;
                      box-shadow:0 2px 8px rgba(37,99,235,0.3);">
                📄 &nbsp;Lihat Lembar Jawaban Anda
            </a>
            <p style="margin:10px 0 0;font-size:12px;color:#94a3b8;">
                Link menuju file PDF Anda di Google Drive
            </p>
        </div>

        <!-- Divider -->
        <hr style="border:none;border-top:1px solid #e2e8f0;margin:0 0 20px;">

        <!-- Catatan -->
        <p style="margin:0;font-size:12px;color:#94a3b8;line-height:1.6;
                  text-align:center;">
            Jika ada pertanyaan terkait hasil penilaian, silakan hubungi
            dosen pengampu mata kuliah <strong>{nama_mk}</strong>
            melalui sistem akademik kampus.
        </p>

    </div>

    <!-- ====== FOOTER ====== -->
    <div style="padding:20px 28px;border-top:1px solid #e2e8f0;
                background:#f8fafc;text-align:center;">
        <p style="margin:0 0 4px;font-size:12px;color:#94a3b8;">
            Email ini dikirim otomatis oleh <strong style="color:#475569;">
            {system_name}</strong>.<br>
            Mohon tidak membalas email ini.
        </p>
        <p style="margin:8px 0 0;font-size:11px;color:#cbd5e1;">
            © {datetime.now().year} {institution} · Powered by AI Exam Assessment System
        </p>
    </div>

</div>

<!-- Preview text hack untuk email clients -->
<div style="display:none;max-height:0;overflow:hidden;">
    Hasil ujian {nama_ujian} untuk {nama} ({nim}) — Total: {total_skor}/{total_maks}
</div>

</body>
</html>"""

    return html


# ============================================================
# FUNGSI TAMBAHAN — Dashboard Admin
# ============================================================

def resend_email(submission_id: int, db) -> dict:
    """
    Kirim ulang email dari dashboard admin.
    Increment retry_count pada email_log yang sudah ada.

    Args:
        submission_id: ID submission
        db: SQLAlchemy Session

    Returns:
        dict hasil pengiriman dari send_result_email()
    """
    from models.email_log import EmailLog

    # Update retry_count di log terakhir
    last_log = (
        db.query(EmailLog)
        .filter(EmailLog.submission_id == submission_id)
        .order_by(EmailLog.id.desc())
        .first()
    )

    if last_log:
        last_log.retry_count = (last_log.retry_count or 0) + 1
        db.commit()
        logger.info(
            f"Resend email untuk submission {submission_id} "
            f"(retry ke-{last_log.retry_count})"
        )

    return send_result_email(submission_id, db)


def get_email_status(submission_id: int, db) -> Optional[dict]:
    """
    Ambil status pengiriman email terakhir untuk submission.
    Digunakan oleh dashboard admin untuk monitoring.

    Args:
        submission_id: ID submission
        db: SQLAlchemy Session

    Returns:
        dict status atau None jika belum ada log
    """
    from models.email_log import EmailLog

    log = (
        db.query(EmailLog)
        .filter(EmailLog.submission_id == submission_id)
        .order_by(EmailLog.id.desc())
        .first()
    )

    if not log:
        return None

    return {
        "email_log_id": log.id,
        "email_tujuan": log.email_tujuan,
        "subject": log.subject,
        "status": log.status,
        "sent_at": log.sent_at.isoformat() if log.sent_at else None,
        "retry_count": log.retry_count or 0,
        "error_message": log.error_message,
    }


def send_test_email(to_email: str) -> dict:
    """
    Kirim email test untuk verifikasi konfigurasi Resend.
    Digunakan saat setup dan debugging.

    Args:
        to_email: Alamat email tujuan test

    Returns:
        dict berisi hasil pengiriman
    """
    subject = f"✅ Test Email — {settings.email_from_name}"
    html_body = f"""<!DOCTYPE html>
<html lang="id">
<head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1.0"></head>
<body style="font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;
             background:#f1f5f9;margin:0;padding:32px;">
<div style="max-width:480px;margin:0 auto;background:#fff;border-radius:16px;
            overflow:hidden;box-shadow:0 4px 24px rgba(0,0,0,0.1);">
    <div style="background:linear-gradient(135deg,#1e3a8a,#2563eb);
                padding:32px;text-align:center;">
        <h1 style="margin:0;color:#fff;font-size:22px;font-weight:800;">
            ✅ Konfigurasi Email Berhasil!
        </h1>
    </div>
    <div style="padding:28px;">
        <p style="margin:0 0 16px;color:#475569;font-size:15px;line-height:1.6;">
            Email ini membuktikan bahwa konfigurasi Resend API untuk
            <strong>{settings.email_from_name}</strong> sudah berjalan dengan benar.
        </p>
        <table style="width:100%;border-collapse:collapse;background:#f8fafc;
                      border-radius:8px;overflow:hidden;">
            <tr>
                <td style="padding:10px 16px;font-size:13px;color:#94a3b8;
                           border-bottom:1px solid #e2e8f0;">Pengirim</td>
                <td style="padding:10px 16px;font-size:13px;font-weight:600;
                           color:#1e293b;border-bottom:1px solid #e2e8f0;">
                    {settings.email_from_address}
                </td>
            </tr>
            <tr>
                <td style="padding:10px 16px;font-size:13px;color:#94a3b8;
                           border-bottom:1px solid #e2e8f0;">Penerima</td>
                <td style="padding:10px 16px;font-size:13px;font-weight:600;
                           color:#1e293b;border-bottom:1px solid #e2e8f0;">
                    {to_email}
                </td>
            </tr>
            <tr>
                <td style="padding:10px 16px;font-size:13px;color:#94a3b8;">Waktu</td>
                <td style="padding:10px 16px;font-size:13px;font-weight:600;
                           color:#1e293b;">
                    {datetime.now().strftime("%d %B %Y, %H:%M WIB")}
                </td>
            </tr>
        </table>
    </div>
    <div style="padding:16px 28px;border-top:1px solid #e2e8f0;
                background:#f8fafc;text-align:center;">
        <p style="margin:0;font-size:12px;color:#94a3b8;">
            {settings.institution_name} · {settings.email_from_name}
        </p>
    </div>
</div>
</body>
</html>"""

    try:
        message_id = _send_via_resend(
            to_email=to_email,
            subject=subject,
            html_body=html_body,
        )
        return {
            "success": True,
            "message_id": message_id,
            "to_email": to_email,
            "from_email": settings.email_from_address,
            "message": f"Email test berhasil dikirim ke {to_email}",
        }
    except Exception as e:
        return {
            "success": False,
            "error": str(e),
            "to_email": to_email,
        }
