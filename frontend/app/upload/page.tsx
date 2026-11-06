// app/upload/page.tsx — Form Upload Lembar Jawaban Mahasiswa Terpadu
"use client";

import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Script from "next/script";
import { studentUploadAPI } from "@/lib/api";
import { 
  FileText, 
  UploadCloud, 
  CheckCircle2, 
  XCircle, 
  Loader2, 
  BookOpen, 
  Calendar,
  AlertCircle,
  GraduationCap
} from "lucide-react";

interface ActiveUjian {
  id: number;
  nama: string;
  nama_mk: string;
  kelas?: string;
  batas_upload_selesai?: string;
}

export default function UnifiedUploadPage() {
  const router = useRouter();

  // Load active exams list
  const [activeUjianList, setActiveUjianList] = useState<ActiveUjian[]>([]);
  const [loadingActiveList, setLoadingActiveList] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  // Selected values
  const [selectedUjianId, setSelectedUjianId] = useState<string>("");
  const [selectedKelas, setSelectedKelas] = useState<string>("");
  const [availableClasses, setAvailableClasses] = useState<string[]>([]);

  // Form Fields State
  const [nama, setNama] = useState("");
  const [nim, setNim] = useState("");
  const [email, setEmail] = useState("");
  const [file, setFile] = useState<File | null>(null);

  // Validation States
  const [errors, setErrors] = useState<{
    ujian?: string;
    kelas?: string;
    nama?: string;
    nim?: string;
    email?: string;
    file?: string;
    turnstile?: string;
  }>({});

  const [turnstileToken, setTurnstileToken] = useState("");

  // Upload States
  const [uploadState, setUploadState] = useState<"idle" | "uploading" | "success" | "failed">("idle");
  const [uploadMessage, setUploadMessage] = useState("");
  const [targetEmail, setTargetEmail] = useState("");
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Fetch Active Ujian List on mount
  useEffect(() => {
    studentUploadAPI.getActiveUjian()
      .then((res) => {
        const list = (res.data || []) as ActiveUjian[];
        setActiveUjianList(list);
        setLoadingActiveList(false);

        // Auto-select ujian dan kelas dari parameter URL (misal scan QR code)
        if (typeof window !== "undefined") {
          const params = new URLSearchParams(window.location.search);
          const qUjianId = params.get("ujian_id");
          const qKelas = params.get("kelas");
          if (qUjianId && list.some(u => String(u.id) === qUjianId)) {
            setSelectedUjianId(qUjianId);
            const exam = list.find(u => String(u.id) === qUjianId);
            if (exam && exam.kelas) {
              const classes = exam.kelas
                .split(",")
                .map(k => k.trim())
                .filter(Boolean);
              setAvailableClasses(classes);
              if (qKelas && classes.includes(qKelas)) {
                setSelectedKelas(qKelas);
              }
            }
          }
        }
      })
      .catch((err) => {
        console.error("Failed to load active exams", err);
        setLoadError("Gagal memuat daftar ujian aktif. Silakan hubungi dosen Anda.");
        setLoadingActiveList(false);
      });
  }, []);

  // Set up Turnstile callbacks
  useEffect(() => {
    if (typeof window !== "undefined") {
      (window as any).onTurnstileSuccess = (token: string) => {
        setTurnstileToken(token);
        setErrors(prev => ({ ...prev, turnstile: undefined }));
      };
      (window as any).onTurnstileError = () => {
        setTurnstileToken("");
      };
      (window as any).onTurnstileExpired = () => {
        setTurnstileToken("");
      };
    }
    return () => {
      if (typeof window !== "undefined") {
        delete (window as any).onTurnstileSuccess;
        delete (window as any).onTurnstileError;
        delete (window as any).onTurnstileExpired;
      }
    };
  }, []);

  const resetTurnstile = () => {
    if (typeof window !== "undefined" && (window as any).turnstile) {
      (window as any).turnstile.reset();
      setTurnstileToken("");
    }
  };

  // Update classes dropdown options when exam selection changes
  const handleUjianChange = (ujianIdStr: string) => {
    setSelectedUjianId(ujianIdStr);
    setSelectedKelas("");
    setErrors(prev => ({ ...prev, ujian: undefined, kelas: undefined }));

    if (!ujianIdStr) {
      setAvailableClasses([]);
      return;
    }

    const exam = activeUjianList.find(u => u.id === Number(ujianIdStr));
    if (exam && exam.kelas) {
      const parsedClasses = exam.kelas
        .split(",")
        .map(k => k.trim())
        .filter(Boolean);
      setAvailableClasses(parsedClasses);
    } else {
      setAvailableClasses([]);
    }
  };

  // Client Side validation
  const validateForm = () => {
    const newErrors: typeof errors = {};

    if (!selectedUjianId) {
      newErrors.ujian = "Ujian wajib dipilih";
    }
    if (!selectedKelas) {
      newErrors.kelas = "Kelas wajib dipilih";
    }
    if (!nim.trim()) {
      newErrors.nim = "NIM wajib diisi";
    }
    if (!email.trim()) {
      newErrors.email = "Email kampus wajib diisi";
    } else if (email.toLowerCase() !== "adimhsd@gmail.com" && !email.toLowerCase().endsWith("@uniku.ac.id")) {
      newErrors.email = "Gunakan email kampus nim@uniku.ac.id";
    }

    if (!file) {
      newErrors.file = "Lembar jawaban (PDF) wajib diupload";
    } else {
      if (file.type !== "application/pdf" && !file.name.endsWith(".pdf")) {
        newErrors.file = "File harus berformat PDF";
      }
      if (file.size > 2 * 1024 * 1024) {
        newErrors.file = "Ukuran file melebihi batas 2MB";
      }
    }

    const siteKey = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY;
    if (siteKey && !turnstileToken) {
      newErrors.turnstile = "Silakan selesaikan verifikasi bot terlebih dahulu.";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      setFile(e.target.files[0]);
      setErrors(prev => ({ ...prev, file: undefined }));
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    if (uploadState === "uploading") return;

    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      const droppedFile = e.dataTransfer.files[0];
      setFile(droppedFile);
      setErrors(prev => ({ ...prev, file: undefined }));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (uploadState === "uploading") return;

    if (!validateForm()) return;

    setUploadState("uploading");
    setUploadMessage("");

    const formData = new FormData();
    formData.append("ujian_id", selectedUjianId);
    formData.append("kelas", selectedKelas);
    formData.append("nama", nama.trim());
    formData.append("nim", nim.trim());
    formData.append("email", email.trim());
    if (turnstileToken) {
      formData.append("turnstile_token", turnstileToken);
    }
    if (file) {
      formData.append("file", file);
    }

    try {
      const response = await studentUploadAPI.submitPublicUpload(formData);
      if (response.data.success) {
        setTargetEmail(response.data.email_tujuan || email);
        setUploadState("success");
      } else {
        setUploadState("failed");
        setUploadMessage(response.data.message || "Gagal mengupload file.");
        resetTurnstile();
      }
    } catch (err: any) {
      console.error("Upload error", err);
      setUploadState("failed");
      const errMsg = err.response?.data?.detail || "Terjadi kesalahan koneksi. Silakan coba lagi.";
      setUploadMessage(errMsg);
      resetTurnstile();
    }
  };

  const formatBatasWaktu = (isoStr?: string) => {
    if (!isoStr) return "Tidak ada batas waktu";
    try {
      const date = new Date(isoStr);
      return date.toLocaleDateString("id-ID", {
        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit"
      }) + " WIB";
    } catch {
      return isoStr;
    }
  };

  // Render State 1 — Loading Initial active list
  if (loadingActiveList) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-slate-50 px-4 py-8 dark:bg-slate-950">
        <div className="w-full max-w-[500px] rounded-2xl border border-slate-200 bg-white p-6 shadow-md dark:border-slate-800 dark:bg-slate-900">
          <div className="mb-6 flex flex-col items-center">
            <div className="h-6 w-40 animate-pulse rounded bg-slate-200 dark:bg-slate-800" />
            <div className="mt-4 h-5 w-48 animate-pulse rounded bg-slate-200 dark:bg-slate-800" />
          </div>
          <div className="space-y-4">
            <div className="h-12 w-full animate-pulse rounded-xl bg-slate-100 dark:bg-slate-800/50" />
            <div className="h-12 w-full animate-pulse rounded-xl bg-slate-100 dark:bg-slate-800/50" />
            <div className="h-12 w-full animate-pulse rounded-xl bg-slate-100 dark:bg-slate-800/50" />
            <div className="h-28 w-full animate-pulse rounded-xl bg-slate-100 dark:bg-slate-800/50" />
            <div className="h-12 w-full animate-pulse rounded-xl bg-blue-100 dark:bg-blue-950/20" />
          </div>
        </div>
      </main>
    );
  }

  // Render Error if failed to load list
  if (loadError || activeUjianList.length === 0) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-slate-50 px-4 py-8 dark:bg-slate-950">
        <div className="w-full max-w-[500px] rounded-2xl border border-red-100 bg-white p-8 text-center shadow-md dark:border-red-950/20 dark:bg-slate-900">
          <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-full bg-red-50 text-red-600 dark:bg-red-950/30 dark:text-red-400">
            <XCircle className="h-8 w-8" />
          </div>
          <h1 className="mb-2 text-lg font-bold text-slate-900 dark:text-white">Form Tidak Tersedia</h1>
          <p className="mb-6 text-sm text-slate-500 dark:text-slate-400">
            {loadError || "Tidak ada ujian yang sedang aktif saat ini. Silakan hubungi dosen Anda untuk informasi lebih lanjut."}
          </p>
          <div className="text-xs text-slate-400 dark:text-slate-500">
            AI Exam Assessment System • Universitas Kuningan
          </div>
        </div>
      </main>
    );
  }

  // Render State 3 — Success Screen
  if (uploadState === "success") {
    return (
      <main className="flex min-h-screen items-center justify-center bg-slate-50 px-4 py-8 dark:bg-slate-950">
        <div className="w-full max-w-[500px] rounded-2xl border border-emerald-100 bg-white p-8 text-center shadow-lg dark:border-emerald-950/20 dark:bg-slate-900">
          <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-full bg-emerald-50 text-emerald-600 dark:bg-emerald-950/30 dark:text-emerald-400">
            <CheckCircle2 className="h-10 w-10" />
          </div>
          <h1 className="mb-3 text-xl font-bold text-slate-900 dark:text-white">Upload Berhasil!</h1>
          <p className="mb-6 text-sm text-slate-600 dark:text-slate-350">
            Lembar jawaban Anda telah diterima dan sedang dalam antrian pemeriksaan AI.
          </p>
          
          <div className="mb-6 rounded-xl bg-slate-50 p-4 text-left text-sm dark:bg-slate-800/40">
            <div className="mb-2 flex justify-between">
              <span className="text-slate-500 dark:text-slate-400">NIM:</span>
              <span className="font-medium text-slate-800 dark:text-slate-200">{nim}</span>
            </div>
            <div className="mb-2 flex justify-between">
              <span className="text-slate-500 dark:text-slate-400">Kelas:</span>
              <span className="font-medium text-slate-800 dark:text-slate-200">{selectedKelas}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500 dark:text-slate-400">Email Kampus:</span>
              <span className="font-medium text-slate-800 dark:text-slate-200">{targetEmail}</span>
            </div>
          </div>

          <div className="mb-8 rounded-xl border border-blue-100 bg-blue-50/50 p-4 text-left text-sm text-blue-700 dark:border-blue-900/30 dark:bg-blue-950/10 dark:text-blue-300">
            <div className="flex gap-2">
              <AlertCircle className="h-5 w-5 shrink-0" />
              <div>
                <p className="font-semibold">Informasi Pengiriman Hasil</p>
                <p className="mt-1 text-xs leading-normal">
                  Hasil koreksi otomatis dan skor ujian akan otomatis dikirimkan ke email kampus Anda di atas.
                </p>
                <p className="mt-1.5 font-medium text-xs">
                  Estimasi waktu pemeriksaan: 10–40 menit
                </p>
              </div>
            </div>
          </div>

          <button
            onClick={() => {
              setUploadState("idle");
              setFile(null);
              setNama("");
              setNim("");
              setEmail("");
              setSelectedUjianId("");
              setSelectedKelas("");
              resetTurnstile();
            }}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-6 py-3.5 font-semibold text-white transition-all hover:bg-blue-700 active:scale-[0.98]"
            style={{ minHeight: "48px" }}
          >
            Kirim Jawaban Lain
          </button>
        </div>
      </main>
    );
  }

  // Render State 4 — Failed Screen
  if (uploadState === "failed") {
    return (
      <main className="flex min-h-screen items-center justify-center bg-slate-50 px-4 py-8 dark:bg-slate-950">
        <div className="w-full max-w-[500px] rounded-2xl border border-red-100 bg-white p-8 text-center shadow-lg dark:border-red-950/20 dark:bg-slate-900">
          <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-full bg-red-50 text-red-600 dark:bg-red-950/30 dark:text-red-400">
            <XCircle className="h-10 w-10" />
          </div>
          <h1 className="mb-3 text-xl font-bold text-slate-900 dark:text-white">Upload Gagal</h1>
          <p className="mb-8 text-sm text-red-600 dark:text-red-400">
            {uploadMessage || "Terjadi kesalahan saat mengupload berkas."}
          </p>

          <button
            onClick={() => setUploadState("idle")}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-6 py-3.5 font-semibold text-white transition-all hover:bg-blue-700 active:scale-[0.98]"
            style={{ minHeight: "48px" }}
          >
            Coba Lagi
          </button>
        </div>
      </main>
    );
  }

  // Find currently selected exam info to display helper message (deadline)
  const selectedExam = activeUjianList.find(u => u.id === Number(selectedUjianId));

  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-50 px-4 py-8 dark:bg-slate-950">
      <div className="w-full max-w-[500px] rounded-2xl border border-slate-200 bg-white p-6 shadow-md dark:border-slate-800 dark:bg-slate-900">
        
        {/* Institutional Header */}
        <div className="mb-6 border-b border-slate-100 pb-5 text-center dark:border-slate-800">
          <div className="flex justify-center mb-2">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50 text-blue-600 dark:bg-blue-950/40 dark:text-blue-400">
              <GraduationCap className="h-7 w-7" />
            </div>
          </div>
          <div className="text-xl font-extrabold text-blue-600 dark:text-blue-400">
            Universitas Kuningan
          </div>
          <h2 className="mt-1 text-sm font-semibold text-slate-500 dark:text-slate-400">
            Portal Pengumpulan Jawaban Mahasiswa
          </h2>
        </div>

        {/* State Banner - uploading */}
        {uploadState === "uploading" && (
          <div className="mb-5 flex items-center gap-3 rounded-xl bg-blue-50 px-4 py-3 text-sm text-blue-700 dark:bg-blue-950/20 dark:text-blue-300">
            <Loader2 className="h-5 w-5 animate-spin" />
            <span>Sedang mengupload lembar jawaban Anda...</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          
          {/* Ujian & MK Selection */}
          <div>
            <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-1.5" htmlFor="ujian">
              Pilih Mata Kuliah & Ujian *
            </label>
            <select
              id="ujian"
              value={selectedUjianId}
              onChange={(e) => handleUjianChange(e.target.value)}
              disabled={uploadState === "uploading"}
              className={`w-full rounded-xl border bg-slate-50 px-3 py-3 text-base text-slate-900 transition-all focus:bg-white dark:focus:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20 dark:bg-slate-800/50 dark:text-white ${
                errors.ujian 
                  ? "border-red-500 focus:border-red-500" 
                  : "border-slate-200 dark:border-slate-700 focus:border-blue-500"
              }`}
              style={{ minHeight: "48px" }}
            >
              <option value="">-- Pilih Ujian --</option>
              {activeUjianList.map((u) => (
                <option key={u.id} value={u.id}>
                  {u.nama_mk} ({u.nama})
                </option>
              ))}
            </select>
            {errors.ujian && (
              <p className="mt-1 text-xs font-semibold text-red-500">{errors.ujian}</p>
            )}
          </div>

          {/* Helper Banner for deadline */}
          {selectedExam && (
            <div className="inline-flex w-full items-center gap-1.5 rounded-lg bg-amber-50 px-3 py-2 text-xs font-medium text-amber-700 dark:bg-amber-950/40 dark:text-amber-300">
              <Calendar className="h-3.5 w-3.5" />
              <span>Batas Upload: {formatBatasWaktu(selectedExam.batas_upload_selesai)}</span>
            </div>
          )}

          {/* Kelas Selection */}
          <div>
            <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-1.5" htmlFor="kelas">
              Pilih Kelas *
            </label>
            <select
              id="kelas"
              value={selectedKelas}
              onChange={(e) => {
                setSelectedKelas(e.target.value);
                setErrors(prev => ({ ...prev, kelas: undefined }));
              }}
              disabled={uploadState === "uploading" || !selectedUjianId}
              className={`w-full rounded-xl border bg-slate-50 px-3 py-3 text-base text-slate-900 transition-all focus:bg-white dark:focus:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20 dark:bg-slate-800/50 dark:text-white disabled:opacity-60 disabled:cursor-not-allowed ${
                errors.kelas 
                  ? "border-red-500 focus:border-red-500" 
                  : "border-slate-200 dark:border-slate-700 focus:border-blue-500"
              }`}
              style={{ minHeight: "48px" }}
            >
              <option value="">-- Pilih Kelas --</option>
              {availableClasses.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
            {errors.kelas && (
              <p className="mt-1 text-xs font-semibold text-red-500">{errors.kelas}</p>
            )}
          </div>

          {/* Field: Nama Lengkap */}
          <div>
            <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-1.5" htmlFor="nama">
              Nama Lengkap (Opsional)
            </label>
            <input
              id="nama"
              type="text"
              value={nama}
              onChange={(e) => setNama(e.target.value)}
              disabled={uploadState === "uploading"}
              placeholder="Masukkan nama lengkap Anda"
              className={`w-full rounded-xl border bg-slate-50 px-4 py-3 text-base text-slate-900 placeholder-slate-400 transition-all focus:bg-white dark:focus:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20 dark:bg-slate-800/50 dark:text-white ${
                errors.nama 
                  ? "border-red-500 focus:border-red-500" 
                  : "border-slate-200 dark:border-slate-700 focus:border-blue-500"
              }`}
              style={{ minHeight: "48px" }}
            />
            {errors.nama && (
              <p className="mt-1 text-xs font-semibold text-red-500">{errors.nama}</p>
            )}
          </div>

          {/* Field: NIM */}
          <div>
            <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-1.5" htmlFor="nim">
              NIM *
            </label>
            <input
              id="nim"
              type="text"
              value={nim}
              onChange={(e) => setNim(e.target.value)}
              disabled={uploadState === "uploading"}
              placeholder="Masukkan NIM Anda"
              className={`w-full rounded-xl border bg-slate-50 px-4 py-3 text-base text-slate-900 placeholder-slate-400 transition-all focus:bg-white dark:focus:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20 dark:bg-slate-800/50 dark:text-white ${
                errors.nim 
                  ? "border-red-500 focus:border-red-500" 
                  : "border-slate-200 dark:border-slate-700 focus:border-blue-500"
              }`}
              style={{ minHeight: "48px" }}
            />
            {errors.nim && (
              <p className="mt-1 text-xs font-semibold text-red-500">{errors.nim}</p>
            )}
          </div>

          {/* Field: Email Kampus */}
          <div>
            <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-1.5" htmlFor="email">
              Email Kampus *
            </label>
            <input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              disabled={uploadState === "uploading"}
              placeholder="nim@uniku.ac.id"
              className={`w-full rounded-xl border bg-slate-50 px-4 py-3 text-base text-slate-900 placeholder-slate-400 transition-all focus:bg-white dark:focus:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20 dark:bg-slate-800/50 dark:text-white ${
                errors.email 
                  ? "border-red-500 focus:border-red-500" 
                  : "border-slate-200 dark:border-slate-700 focus:border-blue-500"
              }`}
              style={{ minHeight: "48px" }}
            />
            {errors.email && (
              <p className="mt-1 text-xs font-semibold text-red-500">{errors.email}</p>
            )}
          </div>

          {/* Field: File Upload */}
          <div>
            <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-1.5">
              Lembar Jawaban (PDF) *
            </label>
            <div
              onDragOver={handleDragOver}
              onDrop={handleDrop}
              onClick={() => {
                if (uploadState !== "uploading") {
                  fileInputRef.current?.click();
                }
              }}
              className={`flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed p-6 text-center transition-all bg-slate-50/50 dark:bg-slate-800/20 ${
                errors.file 
                  ? "border-red-400 hover:border-red-500 bg-red-50/10" 
                  : file 
                    ? "border-blue-500/50 bg-blue-50/10" 
                    : "border-slate-300 dark:border-slate-700 hover:border-blue-500"
              }`}
            >
              <input
                ref={fileInputRef}
                type="file"
                accept="application/pdf"
                onChange={handleFileChange}
                disabled={uploadState === "uploading"}
                className="hidden"
              />
              
              {file ? (
                <div className="flex flex-col items-center">
                  <div className="mb-2 flex h-10 w-10 items-center justify-center rounded-lg bg-blue-100 text-blue-600 dark:bg-blue-900/35 dark:text-blue-400">
                    <FileText className="h-5 w-5" />
                  </div>
                  <span className="max-w-[200px] truncate text-sm font-medium text-slate-700 dark:text-slate-300">
                    {file.name}
                  </span>
                  <span className="mt-1 text-xs text-slate-400 dark:text-slate-500">
                    {(file.size / (1024 * 1024)).toFixed(2)} MB • Klik untuk ganti
                  </span>
                </div>
              ) : (
                <div className="flex flex-col items-center">
                  <div className="mb-2 text-slate-400 dark:text-slate-500">
                    <UploadCloud className="h-8 w-8" />
                  </div>
                  <span className="text-sm font-semibold text-blue-600 dark:text-blue-400">
                    📄 Pilih File PDF
                  </span>
                  <span className="mt-1.5 text-xs text-slate-400 dark:text-slate-500">
                    Maks. 2MB · 1 halaman
                  </span>
                </div>
              )}
            </div>
            {errors.file && (
              <p className="mt-1 text-xs font-semibold text-red-500">{errors.file}</p>
            )}
          </div>

          {/* Cloudflare Turnstile Widget */}
          {process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY && (
            <div className="flex flex-col items-center justify-center my-4 gap-1">
              <Script
                src="https://challenges.cloudflare.com/turnstile/v0/api.js"
                async
                defer
                strategy="afterInteractive"
              />
              <div
                className="cf-turnstile"
                data-sitekey={process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY}
                data-callback="onTurnstileSuccess"
                data-error-callback="onTurnstileError"
                data-expired-callback="onTurnstileExpired"
                data-theme="auto"
              ></div>
              {errors.turnstile && (
                <p className="mt-1 text-xs font-semibold text-red-500 text-center">
                  {errors.turnstile}
                </p>
              )}
            </div>
          )}

          {/* Submit Button */}
          <button
            type="submit"
            disabled={uploadState === "uploading"}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-6 py-3.5 font-bold text-white shadow-sm transition-all hover:bg-blue-700 disabled:bg-blue-400 active:scale-[0.98] dark:hover:bg-blue-500"
            style={{ minHeight: "48px" }}
          >
            {uploadState === "uploading" ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                MENGUPLOAD...
              </>
            ) : (
              "UPLOAD JAWABAN"
            )}
          </button>
        </form>

        {/* Guidelines Link */}
        <div className="mt-6 border-t border-slate-100 pt-4 text-center dark:border-slate-800">
          <Link
            href="/upload/panduan"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-blue-600 hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300"
          >
            <BookOpen className="h-4 w-4" />
            <span>Panduan Penulisan & Scan</span>
          </Link>
        </div>

      </div>
    </main>
  );
}
