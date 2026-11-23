// lib/utils.ts — Utility functions untuk seluruh frontend (Ubuntu Yaru Semantic Colors)
import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";
import { format, formatDistanceToNow } from "date-fns";
import { id } from "date-fns/locale";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// ---- Date formatting ----
export function formatDate(date: string | Date): string {
  return format(new Date(date), "dd MMM yyyy, HH:mm", { locale: id });
}

export function formatDateRelative(date: string | Date): string {
  return formatDistanceToNow(new Date(date), { addSuffix: true, locale: id });
}

// ---- Status badge config (Ubuntu Yaru Light & Dark) ----
export const STATUS_CONFIG: Record<
  string,
  { label: string; color: string; bg: string; pulse?: boolean }
> = {
  QUEUED: {
    label: "Antri",
    color: "text-ink-secondary",
    bg: "bg-surface-elevated border border-line",
  },
  PROCESSING: {
    label: "Diproses",
    color: "text-ubuntu-orange",
    bg: "bg-ubuntu-orange/12 border border-ubuntu-orange/30",
    pulse: true,
  },
  OCR_SUCCESS: {
    label: "OCR Sukses",
    color: "text-[#0E8420] dark:text-[#26A269]",
    bg: "bg-[#0E8420]/12 dark:bg-[#26A269]/15 border border-[#0E8420]/30 dark:border-[#26A269]/35",
  },
  NEEDS_REVIEW: {
    label: "Perlu Review",
    color: "text-[#9a6700] dark:text-[#F5C211]",
    bg: "bg-[#E99B00]/12 dark:bg-[#F5C211]/15 border border-[#E99B00]/35 dark:border-[#F5C211]/35",
  },
  FAILED_OCR: {
    label: "Gagal OCR",
    color: "text-[#C7162B] dark:text-[#f87171]",
    bg: "bg-[#C7162B]/12 dark:bg-[#E01B24]/15 border border-[#C7162B]/30 dark:border-[#E01B24]/35",
  },
  SCORED: {
    label: "Dinilai",
    color: "text-[#77216F] dark:text-[#E49CE0]",
    bg: "bg-[#77216F]/12 dark:bg-[#77216F]/25 border border-[#77216F]/35",
  },
  DONE: {
    label: "Selesai",
    color: "text-[#0E8420] dark:text-[#26A269]",
    bg: "bg-[#0E8420]/15 dark:bg-[#26A269]/20 border border-[#0E8420]/35 dark:border-[#26A269]/40",
  },
  FAILED_SCORING: {
    label: "Gagal Scoring",
    color: "text-[#C7162B] dark:text-[#f87171]",
    bg: "bg-[#C7162B]/15 dark:bg-[#E01B24]/20 border border-[#C7162B]/35",
  },
  FAILED_EMAIL: {
    label: "Gagal Email",
    color: "text-ubuntu-orange",
    bg: "bg-ubuntu-orange/15 border border-ubuntu-orange/35",
  },
  FAILED: {
    label: "Gagal",
    color: "text-[#C7162B] dark:text-[#f87171]",
    bg: "bg-[#C7162B]/15 dark:bg-[#E01B24]/20 border border-[#C7162B]/35",
  },
};

// ---- Nilai predikat (Huruf Mutu) ----
export function getNilaiPredikat(persen: number): {
  label: string;
  color: string;
  bg: string;
} {
  const p = Math.round(persen * 10000) / 10000;
  if (p >= 81.0)
    return {
      label: "A",
      color: "text-[#0E8420] dark:text-[#26A269]",
      bg: "bg-[#0E8420]/12 dark:bg-[#26A269]/15 border-[#0E8420]/30 dark:border-[#26A269]/35",
    };
  if (p >= 75.0)
    return {
      label: "AB",
      color: "text-[#0E8420] dark:text-[#26A269]",
      bg: "bg-[#0E8420]/10 dark:bg-[#26A269]/12 border-[#0E8420]/25 dark:border-[#26A269]/30",
    };
  if (p >= 69.0)
    return {
      label: "B",
      color: "text-[#77216F] dark:text-[#E49CE0]",
      bg: "bg-[#77216F]/12 dark:bg-[#77216F]/25 border-[#77216F]/30",
    };
  if (p >= 63.0)
    return {
      label: "BC",
      color: "text-[#77216F] dark:text-[#E49CE0]",
      bg: "bg-[#77216F]/10 dark:bg-[#77216F]/20 border-[#77216F]/25",
    };
  if (p >= 57.0)
    return {
      label: "C",
      color: "text-[#9a6700] dark:text-[#F5C211]",
      bg: "bg-[#E99B00]/12 dark:bg-[#F5C211]/15 border-[#E99B00]/30",
    };
  if (p >= 51.0)
    return {
      label: "CD",
      color: "text-[#9a6700] dark:text-[#F5C211]",
      bg: "bg-[#E99B00]/10 dark:bg-[#F5C211]/12 border-[#E99B00]/25",
    };
  if (p >= 45.0)
    return {
      label: "D",
      color: "text-ubuntu-orange",
      bg: "bg-ubuntu-orange/12 border-ubuntu-orange/30",
    };
  return {
    label: "E",
    color: "text-[#C7162B] dark:text-[#f87171]",
    bg: "bg-[#C7162B]/12 dark:bg-[#E01B24]/15 border-[#C7162B]/30",
  };
}

// ---- OCR confidence color ----
export function getConfidenceColor(conf: number): string {
  if (conf >= 0.8) return "text-[#0E8420] dark:text-[#26A269]";
  if (conf >= 0.6) return "text-[#9a6700] dark:text-[#F5C211]";
  return "text-[#C7162B] dark:text-[#f87171]";
}

// ---- Currency / number formatter ----
export function formatUSD(amount: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 4,
  }).format(amount);
}

// Estimasi biaya GPT-4.1 mini (USD per 1M tokens, Jan 2025)
// Input: $0.40/1M, Output: $1.60/1M
export function estimateTokenCost(
  promptTokens: number,
  completionTokens: number
): number {
  return promptTokens * 0.0000004 + completionTokens * 0.0000016;
}

// ---- Download blob as file ----
export function downloadBlob(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}
