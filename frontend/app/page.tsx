// app/page.tsx — Landing Page Utama AI Exam Assessment System
"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { 
  GraduationCap, 
  UploadCloud, 
  LogIn, 
  FileText, 
  Cpu, 
  Mail, 
  CheckCircle, 
  ShieldAlert,
  Zap,
  Sun,
  Moon
} from "lucide-react";

export default function Home() {
  const [theme, setTheme] = useState("dark");

  useEffect(() => {
    const savedTheme = localStorage.getItem("theme") || "dark";
    setTheme(savedTheme);
    if (savedTheme === "dark") {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
  }, []);

  const toggleTheme = () => {
    const newTheme = theme === "dark" ? "light" : "dark";
    setTheme(newTheme);
    localStorage.setItem("theme", newTheme);
    if (newTheme === "dark") {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 dark:bg-slate-950 dark:text-slate-100 font-sans transition-colors duration-300 selection:bg-blue-600/30 selection:text-blue-200">
      
      {/* Background radial glow */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none z-0">
        <div className="absolute -top-40 -right-40 w-[600px] h-[600px] bg-blue-600/5 dark:bg-blue-600/10 rounded-full blur-3xl" />
        <div className="absolute top-1/2 -left-40 w-[500px] h-[500px] bg-indigo-600/5 dark:bg-indigo-600/10 rounded-full blur-3xl" />
      </div>

      {/* Navbar */}
      <header className="relative z-10 border-b border-slate-200 dark:border-slate-900 bg-white/80 dark:bg-slate-950/80 backdrop-blur-md transition-colors duration-300">
        <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center shadow-lg shadow-blue-500/20">
              <GraduationCap className="text-white h-5 w-5" />
            </div>
            <div>
              <span className="text-slate-900 dark:text-white font-bold text-sm tracking-wide block">AI EXAM</span>
              <span className="text-[10px] text-slate-500 dark:text-slate-400 font-semibold tracking-wider block">
                adi-muhamad.my.id
              </span>
            </div>
          </div>
          
          <div className="flex items-center gap-3">
            {/* Theme Toggle Button */}
            <button
              onClick={toggleTheme}
              className="p-2 rounded-lg bg-slate-100 border border-slate-200 text-slate-600 hover:bg-slate-200 hover:text-slate-900 dark:bg-slate-900 dark:border-slate-800 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white transition-all active:scale-95"
              title="Ganti Tema"
            >
              {theme === "dark" ? <Sun className="h-3.5 w-3.5" /> : <Moon className="h-3.5 w-3.5" />}
            </button>
            <span className="w-px h-4 bg-slate-200 dark:bg-slate-800" />
            
            <Link
              href="/login"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-100 border border-slate-200 text-slate-700 hover:bg-slate-200 hover:text-slate-950 dark:bg-slate-900 dark:border-slate-800 dark:text-slate-350 dark:hover:bg-slate-800 dark:hover:text-white transition-all active:scale-95 text-xs font-semibold"
            >
              <LogIn className="h-3.5 w-3.5" />
              Login Dosen
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative z-10 max-w-5xl mx-auto px-4 pt-8 pb-12 sm:pt-14 sm:pb-16 text-center">
        <div className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-blue-500/10 border border-blue-500/20 text-xs font-semibold text-blue-600 dark:text-blue-400 mb-4 sm:mb-6">
          <Zap className="h-3.5 w-3.5 animate-pulse" />
          <span>Sistem Penilaian Ujian Essay Terpadu</span>
        </div>
        
        <h1 className="text-3xl sm:text-5xl md:text-6xl font-black tracking-tight text-slate-950 dark:text-white max-w-3xl mx-auto leading-[1.15] mb-4 sm:mb-6">
          Koreksi Lembar Jawaban Essay Lebih Cepat Dengan <span className="bg-gradient-to-r from-blue-500 via-indigo-500 to-blue-600 dark:from-blue-400 dark:via-indigo-400 dark:to-blue-500 bg-clip-text text-transparent">Exam AI System</span>
        </h1>
        
        <p className="text-slate-600 dark:text-slate-400 text-xs sm:text-base md:text-lg max-w-2xl mx-auto leading-relaxed mb-6 sm:mb-8">
          Ubah proses penilaian ujian konvensional menjadi otomatis. Penggabungan teknologi OCR tingkat tinggi dan AI analitis untuk mengkoreksi lembar jawaban mahasiswa secara presisi dan objektif.
        </p>

        <div className="flex items-center justify-center">
          <Link
            href="/upload"
            className="flex w-full sm:w-auto items-center justify-center gap-2 rounded-xl bg-blue-600 hover:bg-blue-700 dark:bg-blue-600 dark:hover:bg-blue-500 px-10 py-4 font-bold text-white transition-all hover:shadow-lg hover:shadow-blue-500/20 active:scale-98 text-sm"
          >
            <UploadCloud className="h-5 w-5" />
            Kirim Lembar Jawaban (Mahasiswa)
          </Link>
        </div>
      </section>

      {/* Workflow Section */}
      <section className="relative z-10 border-t border-slate-200 dark:border-slate-900 bg-slate-100/30 dark:bg-slate-900/20 py-10 sm:py-16 transition-colors duration-300">
        <div className="max-w-5xl mx-auto px-4">
          
          <div className="text-center mb-8 sm:mb-12">
            <h2 className="text-2xl sm:text-3xl font-black tracking-tight text-slate-950 dark:text-white mb-3">
              Cara Kerja Sistem
            </h2>
            <p className="text-slate-500 dark:text-slate-400 text-xs sm:text-sm max-w-md mx-auto">
              Proses penulisan, pemindaian, pengiriman, hingga penilaian otomatis yang efisien.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6">
            
            {/* Step 1 */}
            <div className="bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-900 rounded-2xl p-6 relative group hover:border-slate-300 dark:hover:border-slate-800 transition-all">
              <span className="absolute -top-3 -left-3 w-8 h-8 rounded-lg bg-blue-600/10 border border-blue-500/20 text-blue-600 dark:text-blue-400 font-bold text-xs flex items-center justify-center shadow">1</span>
              <div className="w-10 h-10 rounded-xl bg-blue-500/10 text-blue-600 dark:text-blue-400 flex items-center justify-center mb-5 group-hover:scale-105 transition-transform">
                <FileText className="h-5 w-5" />
              </div>
              <h3 className="font-bold text-sm text-slate-900 dark:text-white mb-2">Tulis & Scan</h3>
              <p className="text-xs text-slate-550 dark:text-slate-400 leading-relaxed">
                Tulis jawaban Anda di kertas folio sesuai format resmi, kemudian scan dokumen ke bentuk PDF menggunakan CamScanner.
              </p>
            </div>

            {/* Step 2 */}
            <div className="bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-900 rounded-2xl p-6 relative group hover:border-slate-300 dark:hover:border-slate-800 transition-all">
              <span className="absolute -top-3 -left-3 w-8 h-8 rounded-lg bg-blue-600/10 border border-blue-500/20 text-blue-600 dark:text-blue-400 font-bold text-xs flex items-center justify-center shadow">2</span>
              <div className="w-10 h-10 rounded-xl bg-blue-500/10 text-blue-600 dark:text-blue-400 flex items-center justify-center mb-5 group-hover:scale-105 transition-transform">
                <UploadCloud className="h-5 w-5" />
              </div>
              <h3 className="font-bold text-sm text-slate-900 dark:text-white mb-2">Unggah Berkas</h3>
              <p className="text-xs text-slate-550 dark:text-slate-400 leading-relaxed">
                Akses portal upload, isi NIM dan Email kampus terdaftar, lalu unggah berkas PDF lembar jawaban Anda.
              </p>
            </div>

            {/* Step 3 */}
            <div className="bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-900 rounded-2xl p-6 relative group hover:border-slate-300 dark:hover:border-slate-800 transition-all">
              <span className="absolute -top-3 -left-3 w-8 h-8 rounded-lg bg-blue-600/10 border border-blue-500/20 text-blue-600 dark:text-blue-400 font-bold text-xs flex items-center justify-center shadow">3</span>
              <div className="w-10 h-10 rounded-xl bg-blue-500/10 text-blue-600 dark:text-blue-400 flex items-center justify-center mb-5 group-hover:scale-105 transition-transform">
                <Cpu className="h-5 w-5" />
              </div>
              <h3 className="font-bold text-sm text-slate-900 dark:text-white mb-2">Analisis OCR & AI</h3>
              <p className="text-xs text-slate-550 dark:text-slate-400 leading-relaxed">
                Sistem mengekstrak tulisan tangan dengan Datalab API, lalu AI menganalisis dan memberi nilai berdasarkan rubrik dosen.
              </p>
            </div>

            {/* Step 4 */}
            <div className="bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-900 rounded-2xl p-6 relative group hover:border-slate-300 dark:hover:border-slate-800 transition-all">
              <span className="absolute -top-3 -left-3 w-8 h-8 rounded-lg bg-blue-600/10 border border-blue-500/20 text-blue-600 dark:text-blue-400 font-bold text-xs flex items-center justify-center shadow">4</span>
              <div className="w-10 h-10 rounded-xl bg-blue-500/10 text-blue-600 dark:text-blue-400 flex items-center justify-center mb-5 group-hover:scale-105 transition-transform">
                <Mail className="h-5 w-5" />
              </div>
              <h3 className="font-bold text-sm text-slate-900 dark:text-white mb-2">Terima Nilai</h3>
              <p className="text-xs text-slate-550 dark:text-slate-400 leading-relaxed">
                Rincian nilai dan komentar umpan balik otomatis terkirim langsung ke email institusional Anda secara transparan.
              </p>
            </div>

          </div>

        </div>
      </section>

      {/* Guidelines Banner Section */}
      <section className="relative z-10 max-w-5xl mx-auto px-4 py-4 sm:py-6">
        <div className="bg-gradient-to-r from-blue-600 to-indigo-700 rounded-3xl p-8 md:p-10 shadow-xl shadow-blue-500/10 text-white flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="space-y-2 text-center md:text-left">
            <h2 className="text-xl md:text-2xl font-extrabold tracking-tight">
              Butuh Panduan Penulisan & Pemindaian?
            </h2>
            <p className="text-blue-100 text-xs md:text-sm max-w-xl">
              Pastikan format lembar jawaban Anda sesuai dengan standar sistem penilaian AI untuk menghindari kegagalan deteksi. Baca panduan penulisan tangan dan aturan pemindaian selengkapnya di sini.
            </p>
          </div>
          <Link
            href="/upload/panduan"
            className="shrink-0 inline-flex items-center gap-2 rounded-xl bg-white px-6 py-3.5 font-bold text-blue-700 hover:bg-blue-50 active:scale-95 transition-all shadow-sm text-sm"
          >
            <FileText className="h-4 w-4" />
            Buka Panduan Lengkap
          </Link>
        </div>
      </section>

      {/* Features Section */}
      <section className="relative z-10 py-10 sm:py-16 max-w-5xl mx-auto px-4">
        
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-center">
          
          <div className="lg:col-span-1 space-y-4">
            <div className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-blue-500/10 text-blue-600 dark:text-blue-400 border border-blue-500/20">
              <CheckCircle className="h-4 w-4" />
            </div>
            <h2 className="text-2xl sm:text-3xl font-black tracking-tight text-slate-950 dark:text-white leading-tight">
              Fitur Keamanan & Validasi Berlapis
            </h2>
            <p className="text-slate-500 dark:text-slate-400 text-xs sm:text-sm leading-relaxed">
              Sistem menjamin integritas ujian dan mencegah berbagai kecurangan melalui mekanisme verifikasi canggih.
            </p>
          </div>

          <div className="lg:col-span-2 grid grid-cols-1 sm:grid-cols-2 gap-4">
            
            <div className="bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-900 p-5 rounded-2xl space-y-2">
              <h3 className="font-bold text-sm text-slate-900 dark:text-white flex items-center gap-1.5">
                <ShieldAlert className="h-4 w-4 text-blue-500" />
                Anti-Enumeration Attack
              </h3>
              <p className="text-xs text-slate-550 dark:text-slate-400 leading-relaxed">
                Validasi stateless yang generik saat pencocokan NIM dan Email mencegah peretas meraba kredensial yang valid di database.
              </p>
            </div>

            <div className="bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-900 p-5 rounded-2xl space-y-2">
              <h3 className="font-bold text-sm text-slate-900 dark:text-white flex items-center gap-1.5">
                <ShieldAlert className="h-4 w-4 text-blue-500" />
                Validasi Ganda (MIME Type)
              </h3>
              <p className="text-xs text-slate-550 dark:text-slate-400 leading-relaxed">
                Sistem tidak hanya memeriksa ekstensi berkas (.pdf), tetapi memverifikasi Magic Bytes langsung di server untuk mencegah file berbahaya.
              </p>
            </div>

            <div className="bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-900 p-5 rounded-2xl space-y-2">
              <h3 className="font-bold text-sm text-slate-900 dark:text-white flex items-center gap-1.5">
                <ShieldAlert className="h-4 w-4 text-blue-500" />
                Batas Pengumpulan & Duplikasi
              </h3>
              <p className="text-xs text-slate-550 dark:text-slate-400 leading-relaxed">
                UNIQUE Constraint pada database mencegah mahasiswa mengunggah lembar jawaban berkali-kali untuk menimpa berkas yang lama.
              </p>
            </div>

            <div className="bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-900 p-5 rounded-2xl space-y-2">
              <h3 className="font-bold text-sm text-slate-900 dark:text-white flex items-center gap-1.5">
                <ShieldAlert className="h-4 w-4 text-blue-500" />
                Pengawasan Fleksibel Dosen
              </h3>
              <p className="text-xs text-slate-550 dark:text-slate-400 leading-relaxed">
                Status validasi bertingkat (OCR_SUCCESS / NEEDS_REVIEW / FAILED_OCR) menjamin dosen dapat mengintervensi atau mengubah nilai manual.
              </p>
            </div>

          </div>

        </div>

      </section>

      {/* Footer */}
      <footer className="relative z-10 border-t border-slate-200 dark:border-slate-900 py-6 bg-white dark:bg-slate-950 text-slate-500 text-xs transition-colors duration-300">
        <div className="max-w-6xl mx-auto px-4 flex flex-col items-center justify-center text-center space-y-1">
          <p className="text-slate-600 dark:text-slate-400">© 2026 AI Exam Assessment System. Hak Cipta dilindungi</p>
          <p className="text-[10px] text-slate-400 dark:text-slate-500">
            Developed by <span className="font-semibold text-blue-600 dark:text-blue-500">adi-muhamad.my.id</span>
          </p>
        </div>
      </footer>

    </div>
  );
}
