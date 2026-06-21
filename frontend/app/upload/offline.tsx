// app/upload/offline.tsx — React Offline Fallback
"use client";

import React from "react";
import { WifiOff, RotateCw } from "lucide-react";

export default function OfflinePage() {
  const handleRetry = () => {
    window.location.reload();
  };

  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-slate-50 px-4 py-8 dark:bg-slate-950">
      <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-lg dark:border-slate-800 dark:bg-slate-900">
        <div className="mb-4 inline-flex items-center gap-2 rounded-full bg-red-50 px-3.5 py-1.5 text-xs font-semibold uppercase tracking-wider text-red-600 dark:bg-red-950/50 dark:text-red-400">
          <span className="relative flex h-2 w-2">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-red-400 opacity-75"></span>
            <span className="relative inline-flex h-2 w-2 rounded-full bg-red-500"></span>
          </span>
          Offline
        </div>

        <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-blue-50 text-blue-600 dark:bg-blue-950/35 dark:text-blue-400">
          <WifiOff className="h-10 w-10 stroke-[1.5]" />
        </div>

        <h1 className="mb-3 text-xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-2xl">
          Koneksi Terputus
        </h1>
        
        <p className="mb-8 text-sm leading-relaxed text-slate-500 dark:text-slate-400">
          Anda sedang offline. Pastikan koneksi internet aktif sebelum mengupload lembar jawaban.
        </p>

        <button
          onClick={handleRetry}
          className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-6 py-3.5 font-semibold text-white transition-all hover:bg-blue-700 active:scale-[0.98]"
        >
          <RotateCw className="h-4 w-4" />
          Coba Lagi
        </button>
      </div>
    </main>
  );
}
