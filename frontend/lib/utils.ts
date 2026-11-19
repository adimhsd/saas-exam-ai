// lib/utils.ts — Utility functions untuk seluruh frontend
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

// ---- Status badge config ----
export const STATUS_CONFIG: Record<
  string,
  { label: string; color: string; bg: string; pulse?: boolean }
> = {
  QUEUED: {
    label: "Antri",
    color: "text-gray-600",
    bg: "bg-gray-100",
  },
  PROCESSING: {
    label: "Diproses",
    color: "text-blue-700",
    bg: "bg-blue-100",
    pulse: true,
  },
  OCR_SUCCESS: {
    label: "OCR Sukses",
    color: "text-emerald-700",
    bg: "bg-emerald-100",
  },
  NEEDS_REVIEW: {
    label: "Perlu Review",
    color: "text-yellow-700",
    bg: "bg-yellow-100",
  },
  FAILED_OCR: {
    label: "Gagal OCR",
    color: "text-red-700",
    bg: "bg-red-100",
  },
  SCORED: {
    label: "Dinilai",
    color: "text-green-700",
    bg: "bg-green-100",
  },
  DONE: {
    label: "Selesai",
    color: "text-emerald-800",
    bg: "bg-emerald-200",
  },
  FAILED_SCORING: {
    label: "Gagal Scoring",
    color: "text-red-800",
    bg: "bg-red-200",
  },
  FAILED_EMAIL: {
    label: "Gagal Email",
    color: "text-orange-700",
    bg: "bg-orange-100",
  },
  FAILED: {
    label: "Gagal",
    color: "text-red-900",
    bg: "bg-red-300",
  },
};

// ---- Nilai predikat (Huruf Mutu) ----
export function getNilaiPredikat(persen: number): {
  label: string;
  color: string;
  bg: string;
} {
  const p = Math.round(persen * 10000) / 10000;
  if (p >= 81.0) return { label: "A", color: "text-emerald-700", bg: "bg-emerald-50 border-emerald-200" };
  if (p >= 75.0) return { label: "AB", color: "text-emerald-600", bg: "bg-emerald-50/70 border-emerald-200" };
  if (p >= 69.0) return { label: "B", color: "text-blue-700", bg: "bg-blue-50 border-blue-200" };
  if (p >= 63.0) return { label: "BC", color: "text-blue-600", bg: "bg-blue-50/70 border-blue-200" };
  if (p >= 57.0) return { label: "C", color: "text-yellow-700", bg: "bg-yellow-50 border-yellow-200" };
  if (p >= 51.0) return { label: "CD", color: "text-amber-700", bg: "bg-amber-50 border-amber-200" };
  if (p >= 45.0) return { label: "D", color: "text-orange-700", bg: "bg-orange-50 border-orange-200" };
  return { label: "E", color: "text-red-700", bg: "bg-red-50 border-red-200" };
}

// ---- OCR confidence color ----
export function getConfidenceColor(conf: number): string {
  if (conf >= 0.8) return "text-emerald-600";
  if (conf >= 0.6) return "text-yellow-600";
  return "text-red-600";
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
