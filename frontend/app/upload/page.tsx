// app/upload/page.tsx — Form Upload Lembar Jawaban Mahasiswa Terpadu (Ubuntu Yaru Theme)
"use client";

import { useState, useEffect, useRef } from "react";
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
  ArrowLeft,
} from "lucide-react";
import { ThemeToggle } from "@/components/ui/ThemeToggle";

interface ActiveUjian {
  id: number;
  nama: string;
  nama_mk: string;
  kelas?: string;
  batas_upload_selesai?: string;
}

export default function UnifiedUploadPage() {
  const [activeUjianList, setActiveUjianList] = useState<ActiveUjian[]>([]);
  const [loadingActiveList, setLoadingActiveList] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [selectedUjianId, setSelectedUjianId] = useState<string>("");
  const [selectedKelas, setSelectedKelas] = useState<string>("");

  const [nama, setNama] = useState("");
  const [nim, setNim] = useState("");
  const [email, setEmail] = useState("");
  const [file, setFile] = useState<File | null>(null);

  const [lookupState, setLookupState] = useState<"idle" | "loading" | "found" | "notfound">("idle");
  const [lookupError, setLookupError] = useState("");

  const [errors, setErrors] = useState<{
    ujian?: string;
    nama?: string;
    nim?: string;
    file?: string;
    turnstile?: string;
  }>({});

  const [turnstileToken, setTurnstileToken] = useState("");
  const [uploadState, setUploadState] = useState<"idle" | "uploading" | "success" | "failed">("idle");
  const [uploadMessage, setUploadMessage] = useState("");
  const [targetEmail, setTargetEmail] = useState("");
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    studentUploadAPI
      .getActiveUjian()
      .then((res) => {
        const list = (res.data || []) as ActiveUjian[];
        setActiveUjianList(list);
        setLoadingActiveList(false);

        if (typeof window !== "undefined") {
          const params = new URLSearchParams(window.location.search);
          const qUjianId = params.get("ujian_id");
          if (qUjianId && list.some((u) => String(u.id) === qUjianId)) {
            setSelectedUjianId(qUjianId);
          } else if (list.length === 1) {
            setSelectedUjianId(String(list[0].id));
          }
        }
      })
      .catch((err) => {
        console.error("Failed to load active exams", err);
        setLoadError("Gagal memuat daftar ujian aktif. Silakan hubungi dosen Anda.");
        setLoadingActiveList(false);
      });
  }, []);

  useEffect(() => {
    if (typeof window !== "undefined") {
      (window as any).onTurnstileSuccess = (token: string) => {
        setTurnstileToken(token);
        setErrors((prev) => ({ ...prev, turnstile: undefined }));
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

  const clearLookup = () => {
    setLookupState("idle");
    setLookupError("");
    setEmail("");
    setNama("");
    setSelectedKelas("");
  };

  useEffect(() => {
    const trimmedNim = nim.trim();
    if (!selectedUjianId || trimmedNim.length < 5) {
      clearLookup();
      return;
    }

    let cancelled = false;
    setLookupState("loading");
    setLookupError("");
    const timer = setTimeout(() => {
      studentUploadAPI
        .lookupMahasiswa(selectedUjianId, trimmedNim)
        .then((res) => {
          if (cancelled) return;
          setEmail(res.data.email);
          setNama(res.data.nama);
          setSelectedKelas(res.data.kelas);
          setLookupState("found");
          setErrors((prev) => ({ ...prev, nim: undefined }));
        })
        .catch((err) => {
          if (cancelled) return;
          setEmail("");
          setNama("");
          setSelectedKelas("");
          setLookupState("notfound");
          setLookupError(err.response?.data?.detail || "Gagal memeriksa NIM. Periksa koneksi Anda.");
        });
    }, 500);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [nim, selectedUjianId]);

  const handleUjianChange = (ujianIdStr: string) => {
    setSelectedUjianId(ujianIdStr);
    setErrors((prev) => ({ ...prev, ujian: undefined }));
  };

  const validateForm = () => {
    const newErrors: typeof errors = {};

    if (!selectedUjianId) {
      newErrors.ujian = "Ujian wajib dipilih";
    }
    if (!nim.trim()) {
      newErrors.nim = "NIM wajib diisi";
    } else if (lookupState !== "found") {
      newErrors.nim = lookupError || "Tunggu hingga data NIM Anda ditemukan";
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
      setErrors((prev) => ({ ...prev, file: undefined }));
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
      setErrors((prev) => ({ ...prev, file: undefined }));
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
      return (
        date.toLocaleDateString("id-ID", {
          weekday: "long",
          day: "numeric",
          month: "long",
          year: "numeric",
          hour: "2-digit",
          minute: "2-digit",
        }) + " WIB"
      );
    } catch {
      return isoStr;
    }
  };

  const topBar = (
    <div className="w-full max-w-[520px] flex items-center justify-between mb-4">
      <Link
        href="/"
        className="inline-flex items-center gap-1.5 text-xs font-medium text-ink-muted hover:text-ink-primary transition-colors"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        Beranda
      </Link>
      <ThemeToggle />
    </div>
  );

  // Render State 1 — Loading Initial active list
  if (loadingActiveList) {
    return (
      <main className="flex min-h-screen flex-col items-center justify-center px-4 py-8">
        {topBar}
        <div className="w-full max-w-[520px] rounded-xl border border-line bg-surface-card p-6 shadow-yaru">
          <div className="mb-6 flex flex-col items-center">
            <div className="h-6 w-40 animate-pulse rounded-md bg-surface-elevated" />
            <div className="mt-3 h-4 w-48 animate-pulse rounded-md bg-surface-elevated" />
          </div>
          <div className="space-y-4">
            <div className="h-12 w-full animate-pulse rounded-lg bg-surface-elevated" />
            <div className="h-12 w-full animate-pulse rounded-lg bg-surface-elevated" />
            <div className="h-12 w-full animate-pulse rounded-lg bg-surface-elevated" />
            <div className="h-28 w-full animate-pulse rounded-lg bg-surface-elevated" />
            <div className="h-12 w-full animate-pulse rounded-lg bg-ubuntu-orange/20" />
          </div>
        </div>
      </main>
    );
  }

  // Render Error if failed to load list
  if (loadError || activeUjianList.length === 0) {
    return (
      <main className="flex min-h-screen flex-col items-center justify-center px-4 py-8">
        {topBar}
        <div className="w-full max-w-[520px] rounded-xl border border-line bg-surface-card p-8 text-center shadow-yaru">
          <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-full bg-[#C7162B]/12 text-[#C7162B] dark:bg-[#E01B24]/15 dark:text-[#f87171]">
            <XCircle className="h-8 w-8" />
          </div>
          <h1 className="mb-2 text-lg font-bold text-ink-primary">Form Tidak Tersedia</h1>
          <p className="mb-6 text-sm text-ink-muted leading-relaxed">
            {loadError ||
              "Tidak ada ujian yang sedang aktif saat ini. Silakan hubungi dosen Anda untuk informasi lebih lanjut."}
          </p>
          <div className="font-mono text-xs text-ink-muted">
            AI Exam Assessment System · Universitas Kuningan
          </div>
        </div>
      </main>
    );
  }

  // Render State 3 — Success Screen
  if (uploadState === "success") {
    return (
      <main className="flex min-h-screen flex-col items-center justify-center px-4 py-8">
        {topBar}
        <div className="w-full max-w-[520px] rounded-xl border border-line bg-surface-card p-8 text-center shadow-yaru">
          <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-full bg-[#0E8420]/12 text-[#0E8420] dark:bg-[#26A269]/15 dark:text-[#26A269]">
            <CheckCircle2 className="h-10 w-10" />
          </div>
          <h1 className="mb-2 text-xl font-bold text-ink-primary">Upload Berhasil</h1>
          <p className="mb-6 text-sm text-ink-secondary">
            Lembar jawaban Anda telah diterima dan sedang dalam antrian pemeriksaan AI.
          </p>

          <div className="mb-5 rounded-xl bg-surface-elevated border border-line p-4 text-left text-sm space-y-2">
            <div className="flex justify-between gap-2">
              <span className="text-ink-muted">NIM</span>
              <span className="font-mono font-bold text-ink-primary">{nim}</span>
            </div>
            <div className="flex justify-between gap-2">
              <span className="text-ink-muted">Kelas</span>
              <span className="font-medium text-ink-primary">{selectedKelas}</span>
            </div>
            <div className="flex justify-between gap-2">
              <span className="text-ink-muted">Email Kampus</span>
              <span className="font-mono text-xs font-medium text-ink-primary break-all text-right">
                {targetEmail}
              </span>
            </div>
          </div>

          <div className="mb-7 rounded-xl border border-ubuntu-orange/30 bg-ubuntu-orange/10 p-4 text-left text-sm">
            <div className="flex gap-2.5">
              <AlertCircle className="h-5 w-5 shrink-0 text-ubuntu-orange" />
              <div>
                <p className="font-bold text-ink-primary">Informasi Pengiriman Hasil</p>
                <p className="mt-1 text-xs leading-relaxed text-ink-secondary">
                  Hasil koreksi otomatis dan skor ujian akan dikirimkan ke email kampus Anda di atas.
                </p>
                <p className="mt-1.5 font-mono text-xs font-bold text-ubuntu-orange">
                  Estimasi pemeriksaan: 2–3 menit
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
            className="flex w-full items-center justify-center gap-2 rounded-lg bg-ubuntu-orange hover:bg-ubuntu-orangeHover active:bg-ubuntu-orangeActive px-6 py-3 font-bold text-white shadow-yaru-primary transition-all"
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
      <main className="flex min-h-screen flex-col items-center justify-center px-4 py-8">
        {topBar}
        <div className="w-full max-w-[520px] rounded-xl border border-line bg-surface-card p-8 text-center shadow-yaru">
          <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-full bg-[#C7162B]/12 text-[#C7162B] dark:bg-[#E01B24]/15 dark:text-[#f87171]">
            <XCircle className="h-10 w-10" />
          </div>
          <h1 className="mb-2 text-xl font-bold text-ink-primary">Upload Gagal</h1>
          <p className="mb-7 text-sm text-[#C7162B] dark:text-[#f87171]">
            {uploadMessage || "Terjadi kesalahan saat mengupload berkas."}
          </p>

          <button
            onClick={() => setUploadState("idle")}
            className="flex w-full items-center justify-center gap-2 rounded-lg bg-ubuntu-orange hover:bg-ubuntu-orangeHover active:bg-ubuntu-orangeActive px-6 py-3 font-bold text-white shadow-yaru-primary transition-all"
            style={{ minHeight: "48px" }}
          >
            Coba Lagi
          </button>
        </div>
      </main>
    );
  }

  const selectedExam = activeUjianList.find((u) => u.id === Number(selectedUjianId));

  return (
    <main className="flex min-h-screen flex-col items-center justify-center px-4 py-8">
      {topBar}
      <div className="w-full max-w-[520px] rounded-xl border border-line bg-surface-card p-6 shadow-yaru">
        {/* Institutional Header */}
        <div className="mb-6 border-b border-line pb-5 text-center">
          <div className="flex justify-center mb-2.5">
            <img
              src="/logo-app.png"
              alt="Logo AI Exam System"
              className="h-16 w-16 object-contain drop-shadow-sm"
            />
          </div>
          <div className="text-xl font-bold text-ubuntu-orange">
            Universitas Kuningan
          </div>
          <h2 className="mt-1 text-sm font-medium text-ink-muted">
            Portal Pengumpulan Jawaban Mahasiswa
          </h2>
        </div>

        {/* State Banner - uploading */}
        {uploadState === "uploading" && (
          <div className="mb-5 flex items-center gap-3 rounded-lg bg-ubuntu-orange/12 border border-ubuntu-orange/30 px-4 py-3 text-sm text-ubuntu-orange">
            <Loader2 className="h-5 w-5 animate-spin" />
            <span>Sedang mengupload lembar jawaban Anda...</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Ujian & MK Selection */}
          <div>
            <label
              className="block text-sm font-bold text-ink-secondary mb-1.5"
              htmlFor="ujian"
            >
              Pilih Mata Kuliah &amp; Ujian *
            </label>
            <select
              id="ujian"
              value={selectedUjianId}
              onChange={(e) => handleUjianChange(e.target.value)}
              disabled={uploadState === "uploading"}
              className={`w-full rounded-lg border bg-surface-elevated px-3 py-3 text-base text-ink-primary transition-all focus:bg-surface-card focus:outline-none focus:ring-2 focus:ring-ubuntu-orange/30 ${
                errors.ujian
                  ? "border-[#C7162B] focus:border-[#C7162B]"
                  : "border-line focus:border-ubuntu-orange"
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
              <p className="mt-1 text-xs font-medium text-[#C7162B] dark:text-[#f87171]">
                {errors.ujian}
              </p>
            )}
          </div>

          {/* Helper Banner for deadline */}
          {selectedExam && (
            <div className="inline-flex w-full items-center gap-2 rounded-lg bg-[#E99B00]/12 border border-[#E99B00]/35 px-3 py-2 text-xs font-medium text-[#9a6700] dark:text-[#F5C211]">
              <Calendar className="h-3.5 w-3.5 shrink-0" />
              <span>Batas Upload: {formatBatasWaktu(selectedExam.batas_upload_selesai)}</span>
            </div>
          )}

          {/* Field: NIM */}
          <div>
            <label
              className="block text-sm font-bold text-ink-secondary mb-1.5"
              htmlFor="nim"
            >
              NIM *
            </label>
            <div className="relative">
              <input
                id="nim"
                type="text"
                inputMode="numeric"
                autoComplete="off"
                value={nim}
                onChange={(e) => setNim(e.target.value)}
                disabled={uploadState === "uploading" || !selectedUjianId}
                placeholder={selectedUjianId ? "Ketik NIM Anda" : "Pilih ujian terlebih dahulu"}
                className={`w-full rounded-lg border bg-surface-elevated px-4 py-3 pr-11 text-base font-mono text-ink-primary placeholder:font-sans placeholder:text-ink-disabled transition-all focus:bg-surface-card focus:outline-none focus:ring-2 focus:ring-ubuntu-orange/30 disabled:opacity-60 disabled:cursor-not-allowed ${
                  errors.nim || lookupState === "notfound"
                    ? "border-[#C7162B] focus:border-[#C7162B]"
                    : lookupState === "found"
                    ? "border-[#0E8420] dark:border-[#26A269]"
                    : "border-line focus:border-ubuntu-orange"
                }`}
                style={{ minHeight: "48px" }}
              />
              <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2">
                {lookupState === "loading" && <Loader2 className="h-5 w-5 animate-spin text-ink-muted" />}
                {lookupState === "found" && <CheckCircle2 className="h-5 w-5 text-[#0E8420] dark:text-[#26A269]" />}
                {lookupState === "notfound" && <XCircle className="h-5 w-5 text-[#C7162B] dark:text-[#E01B24]" />}
              </span>
            </div>
            {lookupState === "notfound" ? (
              <p className="mt-1 text-xs font-medium text-[#C7162B] dark:text-[#f87171]">
                {lookupError}
              </p>
            ) : errors.nim ? (
              <p className="mt-1 text-xs font-medium text-[#C7162B] dark:text-[#f87171]">
                {errors.nim}
              </p>
            ) : lookupState === "found" ? (
              <p className="mt-1 text-xs font-medium text-[#0E8420] dark:text-[#26A269]">
                Terdaftar di kelas {selectedKelas}
              </p>
            ) : null}
          </div>

          {/* Field: Email Kampus */}
          <div>
            <label
              className="block text-sm font-bold text-ink-secondary mb-1.5"
              htmlFor="email"
            >
              Email Kampus
            </label>
            <input
              id="email"
              type="email"
              value={email}
              readOnly
              tabIndex={-1}
              placeholder="Terisi otomatis setelah NIM ditemukan"
              className="w-full cursor-not-allowed rounded-lg border border-line bg-surface-elevated/70 px-4 py-3 text-base font-mono text-ink-secondary placeholder:font-sans placeholder:text-ink-disabled focus:outline-none"
              style={{ minHeight: "48px" }}
            />
            <p className="mt-1 text-xs text-ink-muted">
              Hasil penilaian akan dikirim ke email ini.
            </p>
          </div>

          {/* Field: Nama Lengkap */}
          <div>
            <label
              className="block text-sm font-bold text-ink-secondary mb-1.5"
              htmlFor="nama"
            >
              Nama Lengkap
            </label>
            <input
              id="nama"
              type="text"
              value={nama}
              onChange={(e) => setNama(e.target.value)}
              disabled={uploadState === "uploading" || lookupState !== "found"}
              placeholder="Terisi otomatis setelah NIM ditemukan"
              className="w-full rounded-lg border border-line bg-surface-elevated px-4 py-3 text-base text-ink-primary placeholder:text-ink-disabled transition-all focus:border-ubuntu-orange focus:bg-surface-card focus:outline-none focus:ring-2 focus:ring-ubuntu-orange/30 disabled:cursor-not-allowed disabled:opacity-60"
              style={{ minHeight: "48px" }}
            />
          </div>

          {/* Field: File Upload */}
          <div>
            <label className="block text-sm font-bold text-ink-secondary mb-1.5">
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
              className={`flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed p-6 text-center transition-all bg-surface-elevated/60 ${
                errors.file
                  ? "border-[#C7162B] bg-[#C7162B]/5"
                  : file
                  ? "border-ubuntu-orange/60 bg-ubuntu-orange/5"
                  : "border-line hover:border-ubuntu-orange"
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
                  <div className="mb-2 flex h-10 w-10 items-center justify-center rounded-lg bg-ubuntu-orange/15 text-ubuntu-orange">
                    <FileText className="h-5 w-5" />
                  </div>
                  <span className="max-w-[220px] truncate text-sm font-medium text-ink-primary">
                    {file.name}
                  </span>
                  <span className="mt-1 font-mono text-xs text-ink-muted">
                    {(file.size / (1024 * 1024)).toFixed(2)} MB · Klik untuk ganti
                  </span>
                </div>
              ) : (
                <div className="flex flex-col items-center">
                  <div className="mb-2 text-ink-muted">
                    <UploadCloud className="h-8 w-8" />
                  </div>
                  <span className="text-sm font-bold text-ubuntu-orange">
                    Pilih File PDF
                  </span>
                  <span className="mt-1.5 font-mono text-xs text-ink-muted">
                    Maks. 2MB · Maks. 2 halaman
                  </span>
                </div>
              )}
            </div>
            {errors.file && (
              <p className="mt-1 text-xs font-medium text-[#C7162B] dark:text-[#f87171]">
                {errors.file}
              </p>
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
                <p className="mt-1 text-xs font-medium text-[#C7162B] dark:text-[#f87171] text-center">
                  {errors.turnstile}
                </p>
              )}
            </div>
          )}

          {/* Submit Button */}
          <button
            type="submit"
            disabled={uploadState === "uploading"}
            className="flex w-full items-center justify-center gap-2 rounded-lg bg-ubuntu-orange hover:bg-ubuntu-orangeHover active:bg-ubuntu-orangeActive px-6 py-3.5 font-bold text-white shadow-yaru-primary transition-all disabled:opacity-60"
            style={{ minHeight: "48px" }}
          >
            {uploadState === "uploading" ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Mengupload...
              </>
            ) : (
              "Kirim Lembar Jawaban"
            )}
          </button>
        </form>

        {/* Guidelines Link */}
        <div className="mt-6 border-t border-line pt-4 text-center">
          <Link
            href="/upload/panduan"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-ubuntu-orange hover:text-ubuntu-orangeHover"
          >
            <BookOpen className="h-4 w-4" />
            <span>Panduan Penulisan &amp; Scan</span>
          </Link>
        </div>
      </div>
    </main>
  );
}
