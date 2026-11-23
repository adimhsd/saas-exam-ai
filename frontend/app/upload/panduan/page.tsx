// app/upload/panduan/page.tsx — Halaman Panduan Penulisan & Scan Lembar Jawaban (Ubuntu Yaru Theme)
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
  AlertCircle,
} from "lucide-react";
import { ThemeToggle } from "@/components/ui/ThemeToggle";

export default function PanduanPage() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center px-4 py-8">
      <div className="w-full max-w-2xl rounded-xl border border-line bg-surface-card p-6 shadow-yaru md:p-8">
        {/* Header */}
        <div className="mb-6 flex items-center justify-between gap-3 border-b border-line pb-5">
          <div className="flex items-center gap-3">
            <Link
              href="/upload"
              className="flex h-10 w-10 items-center justify-center rounded-lg bg-surface-elevated border border-line text-ink-secondary transition-all hover:bg-surface-hover hover:text-ink-primary active:scale-95"
              aria-label="Kembali ke halaman upload"
            >
              <ArrowLeft className="h-5 w-5" />
            </Link>
            <div>
              <h1 className="text-xl font-bold text-ink-primary">
                Panduan Penulisan &amp; Scan
              </h1>
              <p className="text-xs text-ink-muted">
                Patuhi panduan ini untuk akurasi pembacaan AI yang optimal.
              </p>
            </div>
          </div>
          <ThemeToggle />
        </div>

        {/* Content Body */}
        <div className="space-y-6">
          {/* Alert Section */}
          <div className="flex gap-3 rounded-xl border border-[#E99B00]/35 bg-[#E99B00]/10 p-4 text-sm">
            <AlertTriangle className="h-5 w-5 shrink-0 text-[#E99B00] dark:text-[#F5C211]" />
            <div>
              <p className="font-bold text-ink-primary">Penting Untuk Diperhatikan</p>
              <p className="mt-1 text-xs leading-relaxed text-ink-secondary">
                Kepatuhan terhadap panduan ini secara langsung mempengaruhi akurasi sistem penilaian AI. Jika sistem mengalami kegagalan deteksi akibat tulisan tidak terbaca atau scan yang buruk, proses koreksi akan dialihkan ke penilaian manual oleh dosen.
              </p>
            </div>
          </div>

          {/* Section 1: Format Penulisan */}
          <div className="space-y-3">
            <h2 className="flex items-center gap-2 text-base font-bold text-ink-primary">
              <FileText className="h-5 w-5 text-ubuntu-orange" />
              1. Format Penulisan Wajib
            </h2>
            <p className="text-xs text-ink-muted">
              Tulis data diri Anda dan gunakan penanda nomor soal secara presisi pada lembar jawaban:
            </p>
            <div className="rounded-xl border border-line bg-surface-elevated p-4 font-mono text-xs text-ink-secondary space-y-1">
              <p className="text-ubuntu-orange">// Tulis di bagian paling atas lembar jawaban:</p>
              <p>Nama  : [Nama Lengkap Anda]</p>
              <p>NIM   : [Nomor Induk Mahasiswa Anda]</p>
              <div className="h-2" />
              <p className="text-ubuntu-orange">// Gunakan penanda ini di baris tersendiri sebelum setiap jawaban:</p>
              <p className="font-bold text-ink-primary">Jawaban No. 1</p>
              <p className="text-ink-muted">[Isi jawaban soal nomor 1 di sini]</p>
              <div className="h-2" />
              <p className="font-bold text-ink-primary">Jawaban No. 2</p>
              <p className="text-ink-muted">[Isi jawaban soal nomor 2 di sini]</p>
            </div>
          </div>

          {/* Section 2: Aturan Penulisan */}
          <div className="space-y-3">
            <h2 className="flex items-center gap-2 text-base font-bold text-ink-primary">
              <Edit3 className="h-5 w-5 text-ubuntu-orange" />
              2. Aturan Penulisan Jawaban
            </h2>
            <ul className="grid gap-2.5 text-xs text-ink-secondary md:grid-cols-2">
              <li className="flex items-start gap-2 rounded-lg border border-line bg-surface-elevated/60 p-3">
                <CheckCircle2 className="h-4 w-4 shrink-0 text-[#0E8420] dark:text-[#26A269]" />
                <span>Tulis nama dan NIM di bagian paling atas lembar jawaban.</span>
              </li>
              <li className="flex items-start gap-2 rounded-lg border border-line bg-surface-elevated/60 p-3">
                <CheckCircle2 className="h-4 w-4 shrink-0 text-[#0E8420] dark:text-[#26A269]" />
                <span>Penanda <strong className="text-ink-primary">&quot;Jawaban No. X&quot;</strong> wajib ditulis di baris tersendiri.</span>
              </li>
              <li className="flex items-start gap-2 rounded-lg border border-line bg-surface-elevated/60 p-3">
                <CheckCircle2 className="h-4 w-4 shrink-0 text-[#0E8420] dark:text-[#26A269]" />
                <span>Jawaban ditulis secara <strong className="text-ink-primary">berurutan</strong> (tidak boleh acak).</span>
              </li>
              <li className="flex items-start gap-2 rounded-lg border border-line bg-surface-elevated/60 p-3">
                <CheckCircle2 className="h-4 w-4 shrink-0 text-[#0E8420] dark:text-[#26A269]" />
                <span>Gunakan tulisan tangan yang <strong className="text-ink-primary">jelas, tegak, dan mudah terbaca</strong>.</span>
              </li>
            </ul>
          </div>

          {/* Section 3: Aturan Scan */}
          <div className="space-y-3">
            <h2 className="flex items-center gap-2 text-base font-bold text-ink-primary">
              <Maximize2 className="h-5 w-5 text-ubuntu-orange" />
              3. Aturan Scan via CamScanner
            </h2>
            <div className="rounded-xl border border-line bg-surface-elevated/60 p-4">
              <ul className="space-y-2.5 text-xs text-ink-secondary">
                {[
                  <>Gunakan aplikasi <strong className="text-ink-primary">CamScanner</strong> dalam mode <strong className="text-ink-primary">Dokumen</strong> (bukan mode foto biasa) agar gambar lurus dan teks tajam.</>,
                  <>Pastikan seluruh tulisan masuk ke dalam frame dan tidak terpotong di tepi. Lakukan scan di tempat dengan cahaya yang cukup.</>,
                  <>Export dokumen hasil scan ke format <strong className="text-ink-primary">PDF</strong> (bukan JPG/PNG).</>,
                  <>Satu berkas PDF hanya boleh berisi maksimal <strong className="text-ink-primary">2 halaman</strong> dengan ukuran file maksimal <strong className="text-ink-primary">2MB</strong>.</>,
                ].map((content, idx) => (
                  <li key={idx} className="flex items-start gap-2.5">
                    <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-md bg-ubuntu-orange/15 border border-ubuntu-orange/30 font-mono text-[11px] font-bold text-ubuntu-orange">
                      {idx + 1}
                    </span>
                    <span>{content}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Section 4: Aturan Upload */}
          <div className="space-y-3">
            <h2 className="flex items-center gap-2 text-base font-bold text-ink-primary">
              <HelpCircle className="h-5 w-5 text-ubuntu-orange" />
              4. Aturan Pengunggahan
            </h2>
            <div className="rounded-xl border border-line bg-surface-elevated/60 p-4">
              <ul className="list-inside list-disc space-y-1.5 text-xs text-ink-secondary">
                <li>Pastikan NIM dan Email Kampus Anda sudah diinput dengan benar.</li>
                <li>
                  Email kampus wajib berakhiran dengan domain{" "}
                  <code className="rounded bg-surface-card border border-line px-1.5 py-0.5 font-mono text-ubuntu-orange">
                    @uniku.ac.id
                  </code>.
                </li>
                <li>
                  Pengunggahan lembar jawaban hanya dapat dilakukan{" "}
                  <strong className="text-ink-primary">satu kali</strong> per ujian. Pastikan file Anda sudah benar sebelum menekan tombol kirim.
                </li>
              </ul>
            </div>
          </div>

          {/* Section 5: Informasi Pengiriman Hasil */}
          <div className="rounded-xl border border-ubuntu-orange/30 bg-ubuntu-orange/10 p-4 text-left text-sm">
            <div className="flex gap-2.5">
              <AlertCircle className="h-5 w-5 shrink-0 text-ubuntu-orange" />
              <div>
                <p className="font-bold text-ink-primary">Informasi Pengiriman Hasil</p>
                <p className="mt-1 text-xs leading-relaxed text-ink-secondary">
                  Hasil koreksi otomatis dan skor ujian akan dikirimkan ke email kampus Anda setelah lembar jawaban berhasil diunggah.
                </p>
                <p className="mt-1.5 font-mono font-bold text-xs text-ubuntu-orange">
                  Estimasi waktu pemeriksaan: 2–3 menit
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="mt-8 border-t border-line pt-6 text-center">
          <Link
            href="/upload"
            className="inline-flex items-center gap-2 rounded-lg bg-ubuntu-orange hover:bg-ubuntu-orangeHover active:bg-ubuntu-orangeActive px-6 py-3 font-bold text-white shadow-yaru-primary transition-all text-sm"
            style={{ minHeight: "48px" }}
          >
            Kembali ke Halaman Upload
          </Link>
        </div>
      </div>
    </main>
  );
}
