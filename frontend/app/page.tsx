// app/page.tsx — Landing Page Utama AI Exam Assessment System (Ubuntu Yaru Theme)
"use client";

import Link from "next/link";
import {
  UploadCloud,
  LogIn,
  FileText,
  Cpu,
  Mail,
  CheckCircle,
  ShieldAlert,
  Zap,
} from "lucide-react";
import { ThemeToggle } from "@/components/ui/ThemeToggle";

export default function Home() {
  return (
    <div className="min-h-screen text-ink-primary font-sans selection:bg-ubuntu-orange/25 selection:text-ink-primary">
      {/* Navbar Sticky Yaru */}
      <header
        className="sticky top-0 z-20 border-b border-line backdrop-blur-md transition-colors"
        style={{ backgroundColor: "var(--bg-navbar)" }}
      >
        <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <img
              src="/logo-app.png"
              alt="Logo AI Exam System"
              className="w-9 h-9 object-contain shrink-0"
            />
            <div>
              <span className="text-ink-primary font-bold text-sm tracking-tight block leading-tight">
                AI Exam System
              </span>
              <span className="font-mono text-[11px] text-ink-muted block leading-tight">
                exam.adi-muhamad.my.id
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <ThemeToggle />
            <span className="w-px h-4 bg-line" />
            <Link
              href="/login"
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-surface-card border border-line text-ink-primary hover:border-ubuntu-orange/50 hover:bg-surface-hover transition-all active:scale-95 text-xs font-medium shadow-yaru"
            >
              <LogIn className="h-3.5 w-3.5 text-ubuntu-orange" />
              Login Dosen
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative z-10 max-w-5xl mx-auto px-4 pt-10 pb-12 sm:pt-16 sm:pb-16 text-center">
        <div className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full font-mono text-xs font-medium text-ubuntu-orange bg-ubuntu-orange/10 border border-ubuntu-orange/30 mb-5">
          <Zap className="h-3.5 w-3.5" />
          <span>Sistem Penilaian Ujian Essay Terpadu</span>
        </div>

        <h1 className="text-3xl sm:text-5xl font-bold tracking-tight text-ink-primary max-w-3xl mx-auto leading-[1.15] mb-5">
          Koreksi Lembar Jawaban Essay Lebih Cepat Dengan Exam AI System
        </h1>

        <p className="text-ink-secondary text-sm sm:text-base max-w-2xl mx-auto leading-relaxed mb-8">
          Ubah proses penilaian ujian konvensional menjadi otomatis. Penggabungan teknologi OCR tingkat tinggi dan AI analitis untuk mengoreksi lembar jawaban mahasiswa secara presisi dan objektif.
        </p>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
          <Link
            href="/upload"
            className="flex w-full sm:w-auto items-center justify-center gap-2 rounded-lg bg-ubuntu-orange hover:bg-ubuntu-orangeHover active:bg-ubuntu-orangeActive px-8 py-3.5 font-bold text-white shadow-yaru-primary transition-all text-sm"
          >
            <UploadCloud className="h-5 w-5" />
            Kirim Lembar Jawaban (Mahasiswa)
          </Link>
          <Link
            href="/upload/panduan"
            className="flex w-full sm:w-auto items-center justify-center gap-2 rounded-lg bg-surface-card border border-line hover:border-ubuntu-orange/50 hover:bg-surface-hover px-6 py-3.5 font-medium text-ink-primary shadow-yaru transition-all text-sm"
          >
            <FileText className="h-4 w-4 text-ubuntu-orange" />
            Lihat Panduan Scan
          </Link>
        </div>
      </section>

      {/* Workflow Section */}
      <section className="relative z-10 border-t border-line bg-surface-elevated/60 py-12 sm:py-16">
        <div className="max-w-5xl mx-auto px-4">
          <div className="text-center mb-10">
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-ink-primary mb-2">
              Cara Kerja Sistem
            </h2>
            <p className="text-ink-muted text-sm max-w-md mx-auto">
              Proses penulisan, pemindaian, pengiriman, hingga penilaian otomatis yang efisien.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4 sm:gap-5">
            {[
              {
                step: "1",
                icon: FileText,
                title: "Tulis & Scan",
                desc: "Tulis jawaban Anda di kertas folio sesuai format resmi, kemudian scan dokumen ke bentuk PDF menggunakan CamScanner.",
              },
              {
                step: "2",
                icon: UploadCloud,
                title: "Unggah Berkas",
                desc: "Akses portal upload, isi NIM dan Email kampus terdaftar, lalu unggah berkas PDF lembar jawaban Anda.",
              },
              {
                step: "3",
                icon: Cpu,
                title: "Analisis OCR & AI",
                desc: "Sistem mengekstrak tulisan tangan dengan Datalab API, lalu AI menganalisis dan memberi nilai berdasarkan rubrik dosen.",
              },
              {
                step: "4",
                icon: Mail,
                title: "Terima Nilai",
                desc: "Rincian nilai dan komentar umpan balik otomatis terkirim langsung ke email institusional Anda secara transparan.",
              },
            ].map((item) => (
              <div
                key={item.step}
                className="bg-surface-card border border-line rounded-xl p-5 shadow-yaru relative hover:border-ubuntu-orange/50 transition-colors"
              >
                <span className="inline-flex items-center justify-center px-2 py-0.5 rounded-md font-mono text-xs font-bold bg-ubuntu-orange/12 text-ubuntu-orange border border-ubuntu-orange/30 mb-4">
                  Langkah {item.step}
                </span>
                <div className="w-10 h-10 rounded-lg bg-surface-elevated border border-line text-ubuntu-orange flex items-center justify-center mb-4">
                  <item.icon className="h-5 w-5" />
                </div>
                <h3 className="font-bold text-base text-ink-primary mb-1.5">
                  {item.title}
                </h3>
                <p className="text-xs text-ink-muted leading-relaxed">
                  {item.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Guidelines Banner Section — Canonical Aubergine Accent */}
      <section className="relative z-10 max-w-5xl mx-auto px-4 py-8">
        <div className="bg-gradient-to-br from-ubuntu-aubergine via-ubuntu-aubergineMid to-ubuntu-aubergineDark rounded-xl p-7 md:p-9 shadow-yaru border border-ubuntu-aubergine/40 text-white flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="space-y-2 text-center md:text-left">
            <h2 className="text-xl md:text-2xl font-bold tracking-tight">
              Butuh Panduan Penulisan &amp; Pemindaian?
            </h2>
            <p className="text-white/80 text-xs md:text-sm max-w-xl leading-relaxed">
              Pastikan format lembar jawaban Anda sesuai dengan standar sistem penilaian AI untuk menghindari kegagalan deteksi. Baca panduan penulisan tangan dan aturan pemindaian selengkapnya di sini.
            </p>
          </div>
          <Link
            href="/upload/panduan"
            className="shrink-0 inline-flex items-center gap-2 rounded-lg bg-ubuntu-orange hover:bg-ubuntu-orangeHover active:bg-ubuntu-orangeActive px-5 py-3 font-bold text-white shadow-yaru-primary transition-all text-sm"
          >
            <FileText className="h-4 w-4" />
            Buka Panduan Lengkap
          </Link>
        </div>
      </section>

      {/* Features Section */}
      <section className="relative z-10 py-10 sm:py-14 max-w-5xl mx-auto px-4">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
          <div className="lg:col-span-1 space-y-3">
            <div className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-ubuntu-orange/12 text-ubuntu-orange border border-ubuntu-orange/30">
              <CheckCircle className="h-4 w-4" />
            </div>
            <h2 className="text-2xl font-bold tracking-tight text-ink-primary leading-tight">
              Fitur Keamanan &amp; Validasi Berlapis
            </h2>
            <p className="text-ink-muted text-sm leading-relaxed">
              Sistem menjamin integritas ujian dan mencegah berbagai kecurangan melalui mekanisme verifikasi berlapis.
            </p>
          </div>

          <div className="lg:col-span-2 grid grid-cols-1 sm:grid-cols-2 gap-4">
            {[
              {
                title: "Anti-Enumeration Attack",
                desc: "Validasi stateless yang generik saat pencocokan NIM dan Email mencegah peretas meraba kredensial yang valid di database.",
              },
              {
                title: "Validasi Ganda (MIME Type)",
                desc: "Sistem tidak hanya memeriksa ekstensi berkas (.pdf), tetapi memverifikasi Magic Bytes langsung di server untuk mencegah file berbahaya.",
              },
              {
                title: "Batas Pengumpulan & Duplikasi",
                desc: "UNIQUE Constraint pada database mencegah mahasiswa mengunggah lembar jawaban berkali-kali untuk menimpa berkas yang lama.",
              },
              {
                title: "Pengawasan Fleksibel Dosen",
                desc: "Status validasi bertingkat (OCR_SUCCESS / NEEDS_REVIEW / FAILED_OCR) menjamin dosen dapat mengintervensi atau mengubah nilai manual.",
              },
            ].map((feat) => (
              <div
                key={feat.title}
                className="bg-surface-card border border-line p-5 rounded-xl shadow-yaru space-y-2 hover:border-ubuntu-orange/50 transition-colors"
              >
                <h3 className="font-bold text-sm text-ink-primary flex items-center gap-2">
                  <ShieldAlert className="h-4 w-4 text-ubuntu-orange shrink-0" />
                  {feat.title}
                </h3>
                <p className="text-xs text-ink-muted leading-relaxed">
                  {feat.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="relative z-10 border-t border-line py-6 bg-surface-elevated text-ink-muted text-xs">
        <div className="max-w-6xl mx-auto px-4 flex flex-col items-center justify-center text-center space-y-1">
          <p className="text-ink-secondary">
            © 2026 AI Exam Assessment System · Universitas Kuningan
          </p>
          <p className="font-mono text-[11px] text-ink-muted">
            Developed by{" "}
            <a
              href="https://adi-muhamad.my.id"
              target="_blank"
              rel="noopener noreferrer"
              className="font-bold text-ubuntu-orange hover:text-ubuntu-orangeHover"
            >
              adi-muhamad.my.id
            </a>
          </p>
        </div>
      </footer>
    </div>
  );
}
