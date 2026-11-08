"""
services/google_drive_service.py — Layanan Google Drive
AI Exam Assessment System

Mendukung dua mode autentikasi:
1. SERVICE ACCOUNT (default) — untuk Google Workspace / Shared Drive
2. OAUTH2 USER TOKEN — untuk akun personal Google (My Drive)
   Jalankan setup_oauth.py sekali untuk mendapatkan refresh token.

Struktur folder di Google Drive:
  📁 root (GOOGLE_DRIVE_FOLDER_ID)
  └── 📁 {tahun_akademik}_{semester}
      └── 📁 {kode} - {nama_mk}
          └── 📁 {nama_ujian} Kelas {kelas}
              └── 📄 {nim}.pdf

Retry policy: max 3x dengan exponential backoff (2, 4, 8 detik).
"""

import json
import logging
import os
import re
import time
from typing import Optional

from config import get_settings
from utils.exceptions import GoogleDriveError

settings = get_settings()
logger = logging.getLogger(__name__)

# Google Drive API scope
SCOPES = ["https://www.googleapis.com/auth/drive"]


def _get_drive_service():
    """
    Inisialisasi dan kembalikan Google Drive API service.

    Mode otomatis:
    - Jika GOOGLE_OAUTH_TOKEN_FILE ada → gunakan OAuth2 token (personal Drive)
    - Jika GOOGLE_SERVICE_ACCOUNT_JSON ada → gunakan Service Account (Workspace)

    Returns:
        googleapiclient.discovery.Resource: Drive API service

    Raises:
        GoogleDriveError: Jika credentials tidak valid atau tidak bisa connect
    """
    from googleapiclient.discovery import build

    # ---- Mode 1: OAuth2 Token (akun personal) ----
    oauth_token_file = getattr(settings, "google_oauth_token_file", None)
    if oauth_token_file and os.path.exists(oauth_token_file):
        try:
            from google.oauth2.credentials import Credentials
            from google.auth.transport.requests import Request

            with open(oauth_token_file) as f:
                token_data = json.load(f)

            creds = Credentials(
                token=token_data.get("token"),
                refresh_token=token_data.get("refresh_token"),
                token_uri=token_data.get("token_uri", "https://oauth2.googleapis.com/token"),
                client_id=token_data.get("client_id"),
                client_secret=token_data.get("client_secret"),
                scopes=token_data.get("scopes", SCOPES),
            )

            # Refresh token jika expired
            if creds.expired and creds.refresh_token:
                creds.refresh(Request())
                # Simpan token yang diperbarui
                token_data["token"] = creds.token
                with open(oauth_token_file, "w") as f:
                    json.dump(token_data, f, indent=2)
                logger.debug("OAuth2 token diperbarui otomatis")

            service = build("drive", "v3", credentials=creds, cache_discovery=False)
            logger.debug("Google Drive service diinisialisasi dengan OAuth2 token")
            return service

        except Exception as e:
            raise GoogleDriveError(f"Gagal load OAuth2 token dari {oauth_token_file}: {e}")

    # ---- Mode 2: Service Account (Google Workspace) ----
    sa_json = settings.google_service_account_json
    if sa_json and sa_json != "{}":
        try:
            from google.oauth2 import service_account

            creds_dict = json.loads(sa_json)
            credentials = service_account.Credentials.from_service_account_info(
                creds_dict,
                scopes=SCOPES,
            )
            service = build("drive", "v3", credentials=credentials, cache_discovery=False)
            logger.debug("Google Drive service diinisialisasi dengan Service Account")
            return service

        except json.JSONDecodeError as e:
            raise GoogleDriveError(f"GOOGLE_SERVICE_ACCOUNT_JSON tidak valid JSON: {e}")
        except Exception as e:
            raise GoogleDriveError(f"Gagal inisialisasi Service Account: {e}")

    raise GoogleDriveError(
        "Tidak ada credentials Google Drive yang dikonfigurasi. "
        "Set GOOGLE_OAUTH_TOKEN_FILE (jalankan setup_oauth.py) atau "
        "GOOGLE_SERVICE_ACCOUNT_JSON di environment variables."
    )


def _sanitize_folder_name(name: str) -> str:
    """
    Sanitasi nama folder — hapus karakter yang tidak diizinkan Google Drive.
    """
    safe = re.sub(r'[/\\:*?"<>|]', "_", name)
    safe = " ".join(safe.split())
    return safe[:255].strip()


def _get_or_create_folder(
    service,
    folder_name: str,
    parent_folder_id: str,
) -> str:
    """
    Mendapatkan ID folder yang ada atau membuat folder baru di parent.

    Idempotent: jika folder dengan nama sama sudah ada, kembalikan ID-nya.

    Args:
        service: Google Drive API service
        folder_name: Nama folder yang akan dicari/dibuat
        parent_folder_id: ID folder parent

    Returns:
        Folder ID (string)
    """
    safe_name = _sanitize_folder_name(folder_name)

    try:
        # Cari folder yang sudah ada
        query = (
            f"name = '{safe_name}' "
            f"and '{parent_folder_id}' in parents "
            f"and mimeType = 'application/vnd.google-apps.folder' "
            f"and trashed = false"
        )
        results = service.files().list(
            q=query,
            fields="files(id, name)",
            spaces="drive",
            pageSize=1,
            supportsAllDrives=True,
            includeItemsFromAllDrives=True,
        ).execute()

        existing = results.get("files", [])
        if existing:
            logger.debug(f"Folder '{safe_name}' ditemukan (id={existing[0]['id']})")
            return existing[0]["id"]

        # Buat folder baru
        folder_metadata = {
            "name": safe_name,
            "mimeType": "application/vnd.google-apps.folder",
            "parents": [parent_folder_id],
        }
        folder = service.files().create(
            body=folder_metadata,
            fields="id",
            supportsAllDrives=True,
        ).execute()

        folder_id = folder["id"]
        logger.info(f"Folder baru dibuat: '{safe_name}' (id={folder_id})")
        return folder_id

    except GoogleDriveError:
        raise
    except Exception as e:
        raise GoogleDriveError(f"Gagal get/create folder '{safe_name}': {e}")


def _build_folder_path(service, ujian) -> str:
    """
    Bangun hierarki folder:
    root → tahun_akademik_semester → mata_kuliah → nama_ujian_kelas

    Args:
        service: Google Drive API service
        ujian: Instance model Ujian dengan relasi mata_kuliah ter-load

    Returns:
        ID folder tujuan upload (folder paling dalam)
    """
    root_folder_id = settings.google_drive_folder_id
    mk = ujian.mata_kuliah

    # Level 1: Tahun akademik & semester
    tahun_sem = f"{mk.tahun_akademik or 'unknown'}_{mk.semester or 'unknown'}"
    level1_id = _get_or_create_folder(service, tahun_sem, root_folder_id)

    # Level 2: Mata kuliah
    mk_name = f"{mk.kode} - {mk.nama}" if mk.kode else mk.nama
    level2_id = _get_or_create_folder(service, mk_name, level1_id)

    # Level 3: Nama ujian + kelas
    ujian_name = ujian.nama
    if ujian.kelas:
        ujian_name += f" Kelas {ujian.kelas}"
    level3_id = _get_or_create_folder(service, ujian_name, level2_id)

    return level3_id


def _set_public_reader_permission(service, file_id: str) -> None:
    """
    Atur file agar bisa diakses siapa saja via link (read-only).
    Diperlukan agar link bisa dikirim ke mahasiswa via email.
    """
    try:
        permission = {
            "type": "anyone",
            "role": "reader",
        }
        service.permissions().create(
            fileId=file_id,
            body=permission,
            supportsAllDrives=True,
        ).execute()
    except Exception as e:
        # Permission error tidak fatal — file tetap terupload
        logger.warning(f"Gagal set public permission file {file_id}: {e}")


def _delete_existing_file(service, filename: str, folder_id: str) -> None:
    """
    Hapus file dengan nama yang sama di folder yang sama (jika ada).
    Dipanggil sebelum upload untuk mencegah duplikasi.
    """
    try:
        query = (
            f"name = '{filename}' "
            f"and '{folder_id}' in parents "
            f"and trashed = false"
        )
        results = service.files().list(
            q=query,
            fields="files(id, name)",
            pageSize=5,
            supportsAllDrives=True,
            includeItemsFromAllDrives=True,
        ).execute()

        existing_files = results.get("files", [])
        for existing in existing_files:
            service.files().delete(
                fileId=existing["id"],
                supportsAllDrives=True,
            ).execute()
            logger.info(f"File lama dihapus: {existing['name']} (id={existing['id']})")

    except Exception as e:
        # Error hapus file tidak fatal — lanjutkan upload file baru
        logger.warning(f"Gagal hapus file lama '{filename}': {e}")


async def upload_file_to_drive(
    file_content: bytes,
    nim: str,
    ujian,
    max_retries: int = 3,
) -> dict:
    """
    Upload file PDF ke Google Drive dengan struktur folder terorganisir.

    Struktur:
    root/ → {tahun}_{semester}/ → {kode} - {mk}/ → {ujian} Kelas {kelas}/ → {nim}.pdf

    Args:
        file_content: Konten file PDF dalam bytes
        nim: NIM mahasiswa (untuk nama file)
        ujian: Instance model Ujian (dengan mata_kuliah ter-load)
        max_retries: Jumlah maksimal retry jika network error

    Returns:
        dict berisi file_id, file_url, file_name, folder_id

    Raises:
        GoogleDriveError: Jika upload gagal setelah max_retries
    """
    import io as _io
    from googleapiclient.http import MediaIoBaseUpload

    safe_nim = _sanitize_folder_name(nim)
    filename = f"{safe_nim}.pdf"
    last_error = None

    for attempt in range(1, max_retries + 1):
        try:
            logger.info(
                f"Upload attempt {attempt}/{max_retries}: "
                f"file='{filename}', ujian_id={ujian.id}"
            )

            service = _get_drive_service()

            # Bangun struktur folder
            target_folder_id = _build_folder_path(service, ujian)

            # Hapus file lama jika ada (re-upload)
            _delete_existing_file(service, filename, target_folder_id)

            # Metadata file
            file_metadata = {
                "name": filename,
                "parents": [target_folder_id],
                "description": (
                    f"Lembar jawaban {ujian.nama} — "
                    f"NIM: {nim} — "
                    f"AI Exam Assessment System"
                ),
            }

            media = MediaIoBaseUpload(
                _io.BytesIO(file_content),
                mimetype="application/pdf",
                resumable=False,
            )

            # Upload file
            uploaded_file = service.files().create(
                body=file_metadata,
                media_body=media,
                fields="id, name, webViewLink, size",
                supportsAllDrives=True,
            ).execute()

            file_id = uploaded_file["id"]

            # Atur public read permission
            _set_public_reader_permission(service, file_id)

            file_url = f"https://drive.google.com/file/d/{file_id}/view"

            logger.info(
                f"Upload berhasil: file_id={file_id}, "
                f"nama='{filename}', size={uploaded_file.get('size', '?')} bytes"
            )

            return {
                "file_id": file_id,
                "file_url": file_url,
                "file_name": filename,
                "folder_id": target_folder_id,
            }

        except GoogleDriveError:
            raise
        except Exception as e:
            last_error = e
            if attempt < max_retries:
                wait_time = 2 ** attempt
                logger.warning(
                    f"Upload gagal (attempt {attempt}/{max_retries}). "
                    f"Retry dalam {wait_time}s... Error: {e}"
                )
                time.sleep(wait_time)
            else:
                logger.error(
                    f"Upload gagal setelah {max_retries} percobaan: {e}"
                )

    raise GoogleDriveError(
        f"Upload ke Google Drive gagal setelah {max_retries} percobaan: {last_error}"
    )


async def delete_file_from_drive(file_id: str) -> bool:
    """
    Hapus satu file dari Google Drive atau local storage berdasarkan file_id.

    Args:
        file_id: Google Drive File ID atau local identifier ("local_<filename>")

    Returns:
        True jika berhasil, False jika gagal
    """
    if not file_id:
        return True

    if file_id.startswith("local_"):
        filename = file_id.replace("local_", "")
        upload_dir = getattr(settings, "upload_dir", "/app/uploads")
        path = os.path.join(upload_dir, os.path.basename(filename))
        if os.path.exists(path):
            try:
                os.remove(path)
                logger.info(f"Local file berhasil dihapus: {path}")
                return True
            except Exception as e:
                logger.error(f"Gagal menghapus local file {path}: {e}")
                return False
        return True

    try:
        service = _get_drive_service()
        service.files().delete(
            fileId=file_id,
            supportsAllDrives=True,
        ).execute()
        logger.info(f"File berhasil dihapus dari Drive: file_id={file_id}")
        return True
    except Exception as e:
        logger.error(f"Gagal menghapus file dari Drive: file_id={file_id}, error={e}")
        return False


def test_drive_connection() -> dict:
    """
    Test koneksi ke Google Drive.
    Mendeteksi mode auth yang digunakan (OAuth2 atau Service Account).

    Returns:
        dict berisi status koneksi dan detail akun
    """
    result = {
        "success": False,
        "auth_mode": None,
        "service_account_email": None,
        "root_folder_accessible": False,
        "root_folder_id": settings.google_drive_folder_id,
        "message": "",
    }

    try:
        service = _get_drive_service()

        # Deteksi mode auth
        oauth_token_file = getattr(settings, "google_oauth_token_file", None)
        if oauth_token_file and os.path.exists(oauth_token_file):
            result["auth_mode"] = "OAuth2 (personal account)"
            with open(oauth_token_file) as f:
                token_data = json.load(f)
            result["service_account_email"] = token_data.get("client_id", "OAuth2 user")
        else:
            result["auth_mode"] = "Service Account"
            sa_json = json.loads(settings.google_service_account_json)
            result["service_account_email"] = sa_json.get("client_email")

        # Test akses root folder
        folder_info = service.files().get(
            fileId=settings.google_drive_folder_id,
            fields="id, name, mimeType",
            supportsAllDrives=True,
        ).execute()

        result["root_folder_accessible"] = True
        result["root_folder_name"] = folder_info.get("name")
        result["success"] = True
        result["message"] = (
            f"✅ Koneksi berhasil! "
            f"Mode: {result['auth_mode']} "
            f"→ Folder: '{folder_info.get('name')}' (id={settings.google_drive_folder_id})"
        )
        logger.info(result["message"])

    except GoogleDriveError as e:
        result["message"] = f"❌ Error konfigurasi: {e}"
        logger.error(result["message"])
    except Exception as e:
        result["message"] = f"❌ Koneksi gagal: {e}"
        logger.error(result["message"])

    return result
