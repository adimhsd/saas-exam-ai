#!/usr/bin/env python3
"""
Script setup OAuth2 Google Drive — mendukung Web Application client type.

Jalankan SEKALI dari mesin lokal:
  python3 setup_oauth.py

Script ini akan:
1. Membuka browser untuk authorize akses Google Drive
2. Menyimpan refresh token ke file .oauth_token.json

Mendukung dua tipe OAuth client:
- Desktop app (installed): Gunakan redirect URI: urn:ietf:wg:oauth:2.0:oob
- Web application: Gunakan local server pada port 8765
"""

import json
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

CLIENT_SECRET_FILE = os.path.join(os.path.dirname(__file__), "client_secret.json")
TOKEN_FILE = os.path.join(os.path.dirname(__file__), ".oauth_token.json")
SCOPES = ["https://www.googleapis.com/auth/drive"]


def main():
    print("=" * 60)
    print("  AI Exam System — Google Drive OAuth2 Setup")
    print("=" * 60)
    print()

    if not os.path.exists(CLIENT_SECRET_FILE):
        print("❌ File 'client_secret.json' tidak ditemukan!")
        sys.exit(1)

    # Baca client secret untuk deteksi tipe
    with open(CLIENT_SECRET_FILE) as f:
        client_data = json.load(f)

    # Deteksi tipe client
    if "installed" in client_data:
        client_type = "installed"
        client_info = client_data["installed"]
    elif "web" in client_data:
        client_type = "web"
        client_info = client_data["web"]
    else:
        print("❌ Format client_secret.json tidak dikenali!")
        sys.exit(1)

    client_id = client_info["client_id"]
    client_secret = client_info["client_secret"]

    print(f"🔑 OAuth Client Type: {client_type}")
    print(f"   Client ID: {client_id[:40]}...")
    print()

    try:
        from google_auth_oauthlib.flow import Flow, InstalledAppFlow
    except ImportError:
        os.system(f"{sys.executable} -m pip install --user google-auth-oauthlib --break-system-packages -q")
        from google_auth_oauthlib.flow import Flow, InstalledAppFlow

    creds = None

    if client_type == "installed":
        # Desktop app — bisa gunakan local server atau manual copy-paste
        print("🌐 Membuka browser untuk authorize...")
        flow = InstalledAppFlow.from_client_secrets_file(CLIENT_SECRET_FILE, SCOPES)
        creds = flow.run_local_server(port=0)

    else:
        # Web application — gunakan local server pada port 8765
        # Tambahkan redirect URI ke daftar izin di Google Cloud Console
        redirect_uri = "http://localhost:8765/"

        print(f"⚠️  Web Application client terdeteksi.")
        print(f"   Pastikan redirect URI sudah ditambahkan di Google Cloud Console:")
        print(f"   → {redirect_uri}")
        print()
        print(f"🌐 Membuka browser untuk authorize...")

        try:
            flow = Flow.from_client_secrets_file(
                CLIENT_SECRET_FILE,
                scopes=SCOPES,
                redirect_uri=redirect_uri,
            )

            auth_url, _ = flow.authorization_url(
                access_type="offline",
                include_granted_scopes="true",
                prompt="consent",
            )

            print(f"\nBuka URL ini di browser:\n{auth_url}\n")

            import webbrowser
            webbrowser.open(auth_url)

            # Jalankan server lokal untuk menerima callback
            from http.server import HTTPServer, BaseHTTPRequestHandler
            from urllib.parse import urlparse, parse_qs

            code_received = []

            class CallbackHandler(BaseHTTPRequestHandler):
                def do_GET(self):
                    parsed = urlparse(self.path)
                    params = parse_qs(parsed.query)
                    if "code" in params:
                        code_received.append(params["code"][0])
                    self.send_response(200)
                    self.end_headers()
                    self.wfile.write(b"<h1>Autorization berhasil! Tutup tab ini dan kembali ke terminal.</h1>")

                def log_message(self, format, *args):
                    pass  # Suppress log

            print("⏳ Menunggu callback dari Google...")
            server = HTTPServer(("localhost", 8765), CallbackHandler)
            server.handle_request()  # Proses satu request

            if not code_received:
                print("❌ Tidak ada authorization code yang diterima!")
                sys.exit(1)

            # Tukar code dengan token
            flow.fetch_token(code=code_received[0])
            creds = flow.credentials

        except Exception as e:
            print(f"❌ OAuth flow gagal: {e}")
            print()
            print("Alternatif: Gunakan manual authorization code")
            print("1. Buka URL yang ditampilkan di atas")
            print("2. Authorize dan copy URL redirect dari browser")
            print("3. Paste URL lengkap di sini:")
            redirect_response = input("URL redirect: ").strip()
            flow.fetch_token(authorization_response=redirect_response)
            creds = flow.credentials

    if not creds:
        print("❌ Gagal mendapatkan credentials!")
        sys.exit(1)

    # Simpan token
    token_data = {
        "token": creds.token,
        "refresh_token": creds.refresh_token,
        "token_uri": creds.token_uri,
        "client_id": creds.client_id,
        "client_secret": creds.client_secret,
        "scopes": list(creds.scopes),
    }

    with open(TOKEN_FILE, "w") as f:
        json.dump(token_data, f, indent=2)

    print()
    print(f"✅ Token berhasil disimpan ke: {TOKEN_FILE}")

    # Update .env
    env_file = os.path.join(
        os.path.dirname(os.path.dirname(os.path.abspath(__file__))), ".env"
    )
    if os.path.exists(env_file):
        with open(env_file, "r") as f:
            env_content = f.read()

        if "GOOGLE_OAUTH_TOKEN_FILE" not in env_content:
            with open(env_file, "a") as f:
                f.write(f"\nGOOGLE_OAUTH_TOKEN_FILE={TOKEN_FILE}\n")
            print(f"✅ GOOGLE_OAUTH_TOKEN_FILE ditambahkan ke .env")
        else:
            # Update nilai yang sudah ada
            lines = env_content.split("\n")
            updated = [
                f"GOOGLE_OAUTH_TOKEN_FILE={TOKEN_FILE}"
                if line.startswith("GOOGLE_OAUTH_TOKEN_FILE=")
                else line
                for line in lines
            ]
            with open(env_file, "w") as f:
                f.write("\n".join(updated))
            print(f"✅ GOOGLE_OAUTH_TOKEN_FILE diperbarui di .env")

    # Test koneksi
    print()
    print("🔌 Testing koneksi Google Drive...")
    from services.google_drive_service import test_drive_connection
    result = test_drive_connection()
    print(result["message"])

    if result["success"]:
        print()
        print("=" * 60)
        print("✅ OAuth2 Setup selesai! Google Drive siap digunakan.")
        print("=" * 60)
    else:
        print()
        print("⚠️  Koneksi berhasil tapi folder tidak dapat diakses.")
        print("   Periksa GOOGLE_DRIVE_FOLDER_ID di .env")


if __name__ == "__main__":
    main()
