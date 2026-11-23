// app/upload/offline.tsx — React Offline Fallback (Ubuntu Yaru Theme)
"use client";

import React from "react";
import { WifiOff, RotateCw } from "lucide-react";

export default function OfflinePage() {
  const handleRetry = () => {
    window.location.reload();
  };

  return (
    <main className="flex min-h-screen flex-col items-center justify-center px-4 py-8">
      <div className="w-full max-w-md rounded-xl border border-line bg-surface-card p-8 text-center shadow-yaru">
        <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-[#C7162B]/30 bg-[#C7162B]/10 px-3.5 py-1 font-mono text-xs font-bold text-[#C7162B] dark:border-[#E01B24]/40 dark:bg-[#E01B24]/15 dark:text-[#f87171]">
          <span className="relative flex h-2 w-2">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#E01B24] opacity-75"></span>
            <span className="relative inline-flex h-2 w-2 rounded-full bg-[#E01B24]"></span>
          </span>
          Offline
        </div>

        <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-ubuntu-orange/12 border border-ubuntu-orange/30 text-ubuntu-orange">
          <WifiOff className="h-10 w-10 stroke-[1.5]" />
        </div>

        <h1 className="mb-3 text-xl font-bold tracking-tight text-ink-primary sm:text-2xl">
          Koneksi Terputus
        </h1>

        <p className="mb-8 text-sm leading-relaxed text-ink-muted">
          Anda sedang offline. Pastikan koneksi internet aktif sebelum mengunggah lembar jawaban.
        </p>

        <button
          onClick={handleRetry}
          className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-ubuntu-orange hover:bg-ubuntu-orangeHover active:bg-ubuntu-orangeActive px-6 py-3 font-bold text-white shadow-yaru-primary transition-all"
        >
          <RotateCw className="h-4 w-4" />
          Coba Lagi
        </button>
      </div>
    </main>
  );
}
