#!/usr/bin/env python3
"""
Script test end-to-end pipeline (OCR → Scoring) secara langsung (tanpa Celery).
Jalankan: python3 test_pipeline.py

Menggunakan file PDF sederhana untuk test OCR + Scoring.
Tidak butuh Redis/Celery running.
"""

import sys
import os
import asyncio

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

print("=" * 60)
print("  AI Exam Assessment System — Pipeline Test")
print("  (OCR via Datalab → Scoring via GPT-4.1 mini)")
print("=" * 60)
print()

from config import get_settings
settings = get_settings()

# ===========================================================
# STEP 1: Test Datalab OCR dengan teks simple
# ===========================================================
print("=" * 40)
print("STEP 1: Test Datalab OCR API")
print("=" * 40)

# Buat PDF sederhana menggunakan reportlab jika ada, atau gunakan raw bytes
# Untuk testing, kita pakai teks dummy tanpa OCR aktual
print("Membuat PDF test sederhana...")

# Buat minimal valid PDF dengan teks
pdf_content = b"""%PDF-1.4
1 0 obj
<< /Type /Catalog /Pages 2 0 R >>
endobj
2 0 obj
<< /Type /Pages /Kids [3 0 R] /Count 1 >>
endobj
3 0 obj
<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792]
/Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >>
endobj
4 0 obj
<< /Length 200 >>
stream
BT
/F1 12 Tf
50 750 Td
(Nama: Adi Muhamad) Tj
0 -20 Td
(NIM: 2021001) Tj
0 -20 Td
(Jawaban No. 1) Tj
0 -20 Td
(Sistem informasi adalah sekumpulan komponen yang saling berinteraksi) Tj
0 -20 Td
(untuk mengolah data menjadi informasi yang berguna bagi organisasi.) Tj
0 -20 Td
(Jawaban No. 2) Tj
0 -20 Td
(Database adalah sistem terorganisir untuk menyimpan dan mengelola data.) Tj
ET
endstream
endobj
5 0 obj
<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>
endobj
xref
0 6
0000000000 65535 f
0000000015 00000 n
0000000068 00000 n
0000000125 00000 n
0000000266 00000 n
0000000516 00000 n
trailer
<< /Size 6 /Root 1 0 R >>
startxref
598
%%EOF"""

print(f"   PDF size: {len(pdf_content)} bytes")

# Test OCR
print()
print("Mengirim PDF ke Datalab API...")

async def test_ocr():
    from services.datalab_service import extract_text_from_pdf, evaluate_confidence

    result = await extract_text_from_pdf(pdf_content)
    return result

try:
    ocr_result = asyncio.run(test_ocr())
    print(f"✅ OCR berhasil!")
    print(f"   Confidence: {ocr_result['confidence']:.4f}")
    print(f"   Pages     : {ocr_result['pages']}")
    print(f"   Text len  : {len(ocr_result['text'])} karakter")
    print()
    print("   Teks OCR (50 karakter pertama):")
    print(f"   '{ocr_result['text'][:200]}'")

    from services.datalab_service import evaluate_confidence
    ocr_status = evaluate_confidence(ocr_result['confidence'])
    print(f"   Status OCR: {ocr_status}")

except Exception as e:
    print(f"❌ OCR gagal: {e}")
    print()
    print("Lanjut ke test Scoring dengan teks dummy...")
    ocr_result = {
        "text": """Nama: Adi Muhamad
NIM: 2021001

Jawaban No. 1
Sistem informasi adalah sekumpulan komponen yang saling berinteraksi untuk mengolah data menjadi informasi yang berguna bagi organisasi. Komponen utamanya meliputi hardware, software, data, prosedur, dan manusia.

Jawaban No. 2
Database adalah sistem terorganisir untuk menyimpan, mengelola, dan mengakses data secara efisien. Database memungkinkan multi-user access dan menjaga integritas data.""",
        "confidence": 0.85,
        "pages": 1,
    }
    print("   Menggunakan teks OCR dummy untuk test scoring...")

print()
print("=" * 40)
print("STEP 2: Test GPT-4.1 mini — OCR Cleanup")
print("=" * 40)

# Simulasi soal ujian
class MockSoal:
    def __init__(self, nomor, pertanyaan, bobot, kunci, rubrik, keyword):
        self.nomor = nomor
        self.pertanyaan = pertanyaan
        self.bobot = bobot
        self.kunci_jawaban = kunci
        self.rubrik = rubrik
        self.keyword_penting = keyword

soal_list = [
    MockSoal(
        nomor=1,
        pertanyaan="Jelaskan pengertian sistem informasi dan sebutkan komponen utamanya!",
        bobot=50,
        kunci="Sistem informasi adalah kumpulan komponen yang saling berinteraksi untuk mengolah data menjadi informasi. Komponen: hardware, software, data, prosedur, manusia.",
        rubrik="5 poin: definisi benar dan lengkap. 3 poin: definisi benar tapi tidak lengkap. 0 poin: tidak menjawab.",
        keyword="sistem informasi, komponen, hardware, software, data"
    ),
    MockSoal(
        nomor=2,
        pertanyaan="Apa yang dimaksud dengan database? Jelaskan manfaatnya!",
        bobot=50,
        kunci="Database adalah sistem terorganisir untuk menyimpan dan mengelola data secara efisien. Manfaat: efisiensi penyimpanan, integritas data, multi-user access.",
        rubrik="5 poin: definisi dan manfaat benar. 3 poin: hanya definisi. 0 poin: tidak menjawab.",
        keyword="database, data, efisien, integritas"
    ),
]

try:
    from services.openai_service import cleanup_and_structure_ocr
    print("Mengirim teks OCR ke GPT untuk cleanup...")
    cleanup_result = cleanup_and_structure_ocr(
        ocr_text=ocr_result["text"],
        jumlah_soal=len(soal_list),
    )
    structured = cleanup_result["result"]
    token_cleanup = cleanup_result["token_usage"]

    print(f"✅ Cleanup berhasil!")
    print(f"   Nama    : {structured.get('nama', '-')}")
    print(f"   NIM     : {structured.get('nim', '-')}")
    print(f"   Jawaban : {len(structured.get('jawaban', {}))} soal")
    print(f"   Tokens  : {token_cleanup['total_tokens']}")

    print()
    print("=" * 40)
    print("STEP 3: Test GPT-4.1 mini — Scoring")
    print("=" * 40)

    from services.openai_service import score_answers, validate_scoring_output
    print("Mengirim jawaban ke GPT untuk penilaian...")
    scoring_output = score_answers(structured, soal_list)

    validate_scoring_output(scoring_output, soal_list)
    token_scoring = scoring_output["token_usage"]

    print(f"✅ Scoring berhasil!")
    print(f"   Tokens  : {token_scoring['total_tokens']}")
    print()
    for result in scoring_output["results"]:
        print(f"   Soal {result['nomor']}: {result['skor']}/{result['skor_maksimal']} poin")
        print(f"   Feedback: {result['feedback'][:100]}...")
        print(f"   Keywords ditemukan: {result.get('keyword_ditemukan', [])}")
        print()

    # Total
    total = sum(r['skor'] for r in scoring_output['results'])
    maks = sum(r['skor_maksimal'] for r in scoring_output['results'])
    total_tokens = token_cleanup['total_tokens'] + token_scoring['total_tokens']

    print("=" * 60)
    print(f"✅ TAHAP 5 PIPELINE TEST SELESAI")
    print(f"   Total Skor    : {total}/{maks}")
    print(f"   Total Tokens  : {total_tokens} (cleanup + scoring)")
    print(f"   OCR Status    : {evaluate_confidence(ocr_result['confidence'])}")
    print("=" * 60)

except Exception as e:
    print(f"❌ Error: {e}")
    import traceback
    traceback.print_exc()
