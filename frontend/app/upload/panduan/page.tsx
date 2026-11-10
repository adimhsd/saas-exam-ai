// app/upload/panduan/page.tsx — Halaman Panduan Penulisan & Scan Lembar Jawaban
"use client";

import Link from "next/link";
import { 
  ArrowLeft, 
  FileText, 
  Edit3, 
  Maximize2, 
  CheckCircle2, 
  HelpCircle,
  AlertTriangle,
  AlertCircle
} from "lucide-react";

export default function PanduanPage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-50 px-4 py-8 dark:bg-slate-950">
      <div className="w-full max-w-2xl rounded-2xl border border-slate-200 bg-white p-6 shadow-md dark:border-slate-800 dark:bg-slate-900 md:p-8">
        
        {/* Header */}
        <div className="mb-6 flex items-center justify-between border-b border-slate-100 pb-5 dark:border-slate-800">
          <div className="flex items-center gap-3">
            <Link
              href="/upload"
              className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-100 text-slate-600 transition-all hover:bg-slate-200 active:scale-95 dark:bg-slate-800 dark:text-slate-400 dark:hover:bg-slate-700"
            >
              <ArrowLeft className="h-5 w-5" />
            </Link>
            <div>
              <h1 className="text-xl font-bold text-slate-900 dark:text-white">
                Panduan Penulisan & Scan
              </h1>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Patuhi panduan ini untuk akurasi pembacaan AI yang optimal.
              </p>
            </div>
          </div>
        </div>

        {/* Content Body */}
        <div className="space-y-6">

          {/* Alert Section */}
          <div className="flex gap-3 rounded-xl border border-amber-100 bg-amber-50/50 p-4 text-sm text-amber-800 dark:border-amber-950/20 dark:bg-amber-950/10 dark:text-amber-300">
            <AlertTriangle className="h-5 w-5 shrink-0 text-amber-600 dark:text-amber-400" />
            <div>
              <p className="font-semibold">Penting Untuk Diperhatikan</p>
              <p className="mt-1 text-xs leading-relaxed text-amber-700 dark:text-amber-400">
                Kepatuhan terhadap panduan ini secara langsung mempengaruhi akurasi sistem penilaian AI. Jika sistem mengalami kegagalan deteksi akibat tulisan tidak terbaca atau scan yang buruk, proses koreksi akan dialihkan ke penilaian manual oleh dosen.
              </p>
            </div>
          </div>

          {/* Section 1: Format Penulisan */}
          <div className="space-y-3">
            <h2 className="flex items-center gap-2 text-base font-bold text-slate-800 dark:text-slate-200">
              <FileText className="h-5 w-5 text-blue-500" />
              1. Format Penulisan Wajib
            </h2>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              Tulis data diri Anda dan gunakan penanda nomor soal secara presisi pada lembar jawaban:
            </p>
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 font-mono text-xs text-slate-800 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-350">
              <p className="text-blue-600 dark:text-blue-400">// Tulis di bagian paling atas lembar jawaban:</p>
              <p>Nama  : [Nama Lengkap Anda]</p>
              <p>NIM   : [Nomor Induk Mahasiswa Anda]</p>
              <br />
              <p className="text-blue-600 dark:text-blue-400">// Gunakan penanda ini di baris tersendiri sebelum setiap jawaban:</p>
              <p className="font-bold text-slate-900 dark:text-white">Jawaban No. 1</p>
              <p className="text-slate-500 dark:text-slate-500">[Isi jawaban soal nomor 1 di sini]</p>
              <br />
              <p className="font-bold text-slate-900 dark:text-white">Jawaban No. 2</p>
              <p className="text-slate-500 dark:text-slate-500">[Isi jawaban soal nomor 2 di sini]</p>
            </div>
          </div>

          {/* Section 2: Aturan Penulisan */}
          <div className="space-y-3">
            <h2 className="flex items-center gap-2 text-base font-bold text-slate-800 dark:text-slate-200">
              <Edit3 className="h-5 w-5 text-blue-500" />
              2. Aturan Penulisan Jawaban
            </h2>
            <ul className="grid gap-2 text-xs text-slate-600 dark:text-slate-400 md:grid-cols-2">
              <li className="flex items-start gap-2 rounded-lg border border-slate-100 bg-white p-3 dark:border-slate-800 dark:bg-slate-900/50">
                <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-500" />
                <span>Tulis nama dan NIM di bagian paling atas lembar jawaban.</span>
              </li>
              <li className="flex items-start gap-2 rounded-lg border border-slate-100 bg-white p-3 dark:border-slate-800 dark:bg-slate-900/50">
                <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-500" />
                <span>Penanda <strong>&quot;Jawaban No. X&quot;</strong> wajib ditulis di baris tersendiri.</span>
              </li>
              <li className="flex items-start gap-2 rounded-lg border border-slate-100 bg-white p-3 dark:border-slate-800 dark:bg-slate-900/50">
                <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-500" />
                <span>Jawaban ditulis secara <strong>berurutan</strong> (tidak boleh acak).</span>
              </li>
              <li className="flex items-start gap-2 rounded-lg border border-slate-100 bg-white p-3 dark:border-slate-800 dark:bg-slate-900/50">
                <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-500" />
                <span>Gunakan tulisan tangan yang <strong>jelas, tegak, dan mudah terbaca</strong>.</span>
              </li>
            </ul>
          </div>

          {/* Section 3: Aturan Scan */}
          <div className="space-y-3">
            <h2 className="flex items-center gap-2 text-base font-bold text-slate-800 dark:text-slate-200">
              <Maximize2 className="h-5 w-5 text-blue-500" />
              3. Aturan Scan via CamScanner
            </h2>
            <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900/40">
              <ul className="space-y-2.5 text-xs text-slate-600 dark:text-slate-400">
                <li className="flex items-start gap-2.5">
                  <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-blue-50 text-[10px] font-bold text-blue-600 dark:bg-blue-950/40 dark:text-blue-400">1</span>
                  <span>Gunakan aplikasi <strong>CamScanner</strong> dalam mode <strong>Dokumen</strong> (bukan mode foto biasa) agar gambar lurus dan teks tajam.</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-blue-50 text-[10px] font-bold text-blue-600 dark:bg-blue-950/40 dark:text-blue-400">2</span>
                  <span>Pastikan seluruh tulisan masuk ke dalam frame dan tidak terpotong di tepi. Lakukan scan di tempat dengan cahaya yang cukup.</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-blue-50 text-[10px] font-bold text-blue-600 dark:bg-blue-950/40 dark:text-blue-400">3</span>
                  <span>Export dokumen hasil scan ke format <strong>PDF</strong> (bukan JPG/PNG).</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-blue-50 text-[10px] font-bold text-blue-600 dark:bg-blue-950/40 dark:text-blue-400">4</span>
                  <span>Satu berkas PDF hanya boleh berisi maksimal <strong>2 halaman</strong> dengan ukuran file maksimal <strong>2MB</strong>.</span>
                </li>
              </ul>
            </div>
          </div>

          {/* Section 4: Aturan Upload */}
          <div className="space-y-3">
            <h2 className="flex items-center gap-2 text-base font-bold text-slate-800 dark:text-slate-200">
              <HelpCircle className="h-5 w-5 text-blue-500" />
              4. Aturan Pengunggahan
            </h2>
            <div className="rounded-xl border border-slate-100 bg-slate-50/50 p-4 dark:border-slate-800/40 dark:bg-slate-900/20">
              <ul className="list-inside list-disc space-y-1.5 text-xs text-slate-600 dark:text-slate-400">
                <li>Pastikan NIM dan Email Kampus Anda sudah diinput dengan benar.</li>
                <li>Email kampus wajib berakhiran dengan domain <code className="rounded bg-slate-200 px-1 dark:bg-slate-800">@uniku.ac.id</code>.</li>
                <li>Pengunggahan lembar jawaban hanya dapat dilakukan <strong>satu kali</strong> per ujian. Pastikan file Anda sudah benar sebelum menekan tombol upload.</li>
              </ul>
            </div>
          </div>

          {/* Section 5: Informasi Pengiriman Hasil */}
          <div className="rounded-xl border border-blue-100 bg-blue-50/50 p-4 text-left text-sm text-blue-700 dark:border-blue-900/30 dark:bg-blue-950/10 dark:text-blue-300">
            <div className="flex gap-2.5">
              <AlertCircle className="h-5 w-5 shrink-0 text-blue-600 dark:text-blue-400" />
              <div>
                <p className="font-semibold">Informasi Pengiriman Hasil</p>
                <p className="mt-1 text-xs leading-normal">
                  Hasil koreksi otomatis dan skor ujian akan otomatis dikirimkan ke email kampus Anda setelah lembar jawaban berhasil diunggah.
                </p>
                <p className="mt-1.5 font-semibold text-xs">
                  Estimasi waktu pemeriksaan: 2–3 menit
                </p>
              </div>
            </div>
          </div>

        </div>

        {/* Footer */}
        <div className="mt-8 border-t border-slate-100 pt-6 text-center dark:border-slate-800">
          <Link
            href="/upload"
            className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-6 py-3 font-semibold text-white transition-all hover:bg-blue-700 active:scale-95"
            style={{ minHeight: "48px" }}
          >
            Kembali ke Halaman Upload
          </Link>
        </div>

      </div>
    </main>
  );
}
