// app/dashboard/analytics/page.tsx — Analytics & Biaya (Ubuntu Yaru Theme)
"use client";
import { useState, useEffect, useCallback, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { analyticsAPI, ujianAPI } from "@/lib/api";
import { formatDate, formatUSD, estimateTokenCost } from "@/lib/utils";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
} from "recharts";
import {
  TrendingUp,
  Award,
  TrendingDown,
  Activity,
  ScanText,
  AlertTriangle,
  CheckCircle2,
  RefreshCw,
  ExternalLink,
  FileText,
  Wallet,
} from "lucide-react";

const PIE_COLORS = ["#26A269", "#F5C211", "#E01B24", "#77216F"];
const IDR_PER_USD = 16000;

const TOOLTIP_STYLE = {
  fontSize: 12,
  borderRadius: 8,
  backgroundColor: "var(--bg-surface)",
  borderColor: "var(--border-subtle)",
  color: "var(--text-primary)",
};

interface OcrUsageSummary {
  month: string;
  active_mode: string;
  monthly_limit_usd: number;
  initial_credits_usd: number;
  month_cost_usd: number;
  month_pages: number;
  month_requests: number;
  month_success_count: number;
  month_failed_count: number;
  usage_percent: number;
  total_cost_usd: number;
  total_pages: number;
  estimated_remaining_credits_usd: number;
  health_status: "OK" | "LIMIT_WARNING" | "CREDITS_EXHAUSTED";
  last_error_message: string | null;
  last_error_at: string | null;
}

interface OcrUsageLogItem {
  id: number;
  submission_id: number | null;
  nim: string | null;
  nama_mahasiswa: string | null;
  nama_ujian: string | null;
  mode: string;
  pages: number;
  cost_usd: number;
  status: string;
  duration_ms: number | null;
  error_message: string | null;
  created_at: string;
}

interface OcrUsageData {
  summary: OcrUsageSummary;
  logs: OcrUsageLogItem[];
}

function getCurrentMonthStr(): string {
  const now = new Date();
  return `${now.getUTCFullYear()}-${String(now.getUTCMonth() + 1).padStart(2, "0")}`;
}

function formatIDR(usd: number): string {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(usd * IDR_PER_USD);
}

function AnalyticsPageContent() {
  const searchParams = useSearchParams();
  const initialTab = searchParams.get("tab") === "ocr" ? "ocr" : "ujian";

  const [activeTab, setActiveTab] = useState<"ujian" | "ocr">(initialTab);
  const [ujianList, setUjianList] = useState<Record<string, unknown>[]>([]);
  const [selectedUjian, setSelectedUjian] = useState("");
  const [analyticsData, setAnalyticsData] = useState<Record<string, unknown> | null>(null);
  const [loading, setLoading] = useState(false);

  const [selectedMonth, setSelectedMonth] = useState<string>(getCurrentMonthStr);
  const [ocrUsage, setOcrUsage] = useState<OcrUsageData | null>(null);
  const [loadingOcr, setLoadingOcr] = useState(false);
  const [ocrError, setOcrError] = useState("");

  useEffect(() => {
    if (searchParams.get("tab") === "ocr") {
      setActiveTab("ocr");
    }
  }, [searchParams]);

  useEffect(() => {
    ujianAPI.list().then((res) => {
      setUjianList(res.data || []);
    });
  }, []);

  useEffect(() => {
    if (!selectedUjian) return;
    setLoading(true);
    analyticsAPI
      .getByUjian(parseInt(selectedUjian))
      .then((res) => setAnalyticsData(res.data))
      .finally(() => setLoading(false));
  }, [selectedUjian]);

  const fetchOcrUsage = useCallback(async (month: string) => {
    setLoadingOcr(true);
    setOcrError("");
    try {
      const res = await analyticsAPI.getOcrUsage(month);
      setOcrUsage(res.data);
    } catch {
      setOcrError("Gagal memuat data penggunaan OCR Datalab. Periksa koneksi backend lalu coba lagi.");
    } finally {
      setLoadingOcr(false);
    }
  }, []);

  useEffect(() => {
    fetchOcrUsage(selectedMonth);
  }, [fetchOcrUsage, selectedMonth]);

  const stats = analyticsData?.statistik as Record<string, number> | null;
  const distribusiNilai = (analyticsData?.distribusi_nilai as Record<string, unknown>[]) || [];
  const performa_soal = (analyticsData?.performa_soal as Record<string, unknown>[]) || [];
  const ocrStatus = (analyticsData?.ocr_status_breakdown as Record<string, unknown>[]) || [];
  const tokenData = analyticsData?.token_usage as Record<string, number> | null;

  const estimatedCost = tokenData
    ? estimateTokenCost(
        tokenData.total_prompt_tokens || 0,
        tokenData.total_completion_tokens || 0
      )
    : 0;

  const ocrSummary = ocrUsage?.summary;
  const ocrLogs = ocrUsage?.logs ?? [];
  const usagePct = Math.min(100, ocrSummary?.usage_percent ?? 0);
  const progressBarClass =
    usagePct >= 90
      ? "bg-[#C7162B] dark:bg-[#E01B24]"
      : usagePct >= 70
      ? "bg-[#E99B00] dark:bg-[#F5C211]"
      : "bg-[#0E8420] dark:bg-[#26A269]";

  const healthMeta =
    ocrSummary?.health_status === "CREDITS_EXHAUSTED"
      ? {
          label: "Kredit Habis / Limit",
          badgeClass:
            "bg-[#C7162B]/12 dark:bg-[#E01B24]/15 text-[#C7162B] dark:text-[#f87171] border-[#C7162B]/35",
          icon: <AlertTriangle size={18} className="text-[#C7162B] dark:text-[#f87171]" />,
        }
      : ocrSummary?.health_status === "LIMIT_WARNING"
      ? {
          label: "Mendekati Batas",
          badgeClass:
            "bg-[#E99B00]/12 dark:bg-[#F5C211]/15 text-[#9a6700] dark:text-[#F5C211] border-[#E99B00]/35",
          icon: <AlertTriangle size={18} className="text-[#9a6700] dark:text-[#F5C211]" />,
        }
      : {
          label: "Normal",
          badgeClass:
            "bg-[#0E8420]/12 dark:bg-[#26A269]/15 text-[#0E8420] dark:text-[#26A269] border-[#0E8420]/30 dark:border-[#26A269]/35",
          icon: <CheckCircle2 size={18} className="text-[#0E8420] dark:text-[#26A269]" />,
        };

  return (
    <DashboardLayout
      title="Analytics & Biaya"
      subtitle="Statistik ujian serta pemantauan biaya dan kuota OCR Datalab"
    >
      {/* Tab Navigasi Utama */}
      <div className="mb-6 flex flex-wrap items-center gap-2 border-b border-line pb-3">
        <button
          type="button"
          onClick={() => setActiveTab("ujian")}
          className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold border transition-colors ${
            activeTab === "ujian"
              ? "bg-ubuntu-orange text-white border-ubuntu-orange shadow-yaru"
              : "bg-surface-card text-ink-secondary border-line hover:text-ink-primary hover:bg-surface-hover"
          }`}
        >
          <TrendingUp size={15} />
          Statistik Ujian
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("ocr")}
          className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold border transition-colors ${
            activeTab === "ocr"
              ? "bg-ubuntu-orange text-white border-ubuntu-orange shadow-yaru"
              : "bg-surface-card text-ink-secondary border-line hover:text-ink-primary hover:bg-surface-hover"
          }`}
        >
          <ScanText size={15} />
          Monitoring OCR &amp; Biaya Datalab
          {ocrSummary && ocrSummary.health_status !== "OK" && (
            <span
              className={`w-2 h-2 rounded-full ${
                ocrSummary.health_status === "CREDITS_EXHAUSTED"
                  ? "bg-[#E01B24]"
                  : "bg-[#F5C211]"
              }`}
              title={healthMeta.label}
            />
          )}
        </button>
      </div>

      {activeTab === "ujian" ? (
        <>
          {/* Pilih ujian */}
          <div className="mb-6">
            <select
              id="select-ujian-analytics"
              value={selectedUjian}
              onChange={(e) => setSelectedUjian(e.target.value)}
              className="px-4 py-2.5 border border-line rounded-lg text-sm bg-surface-card text-ink-primary focus:outline-none focus:border-ubuntu-orange focus:ring-2 focus:ring-ubuntu-orange/30 w-full sm:w-80 shadow-yaru"
            >
              <option value="">— Pilih Ujian —</option>
              {ujianList.map((u) => (
                <option key={u.id as number} value={String(u.id)}>
                  {u.nama as string} — {u.nama_mk as string}
                </option>
              ))}
            </select>
          </div>

          {!selectedUjian ? (
            <div className="flex flex-col items-center justify-center h-64 text-ink-muted bg-surface-card border border-line rounded-xl shadow-yaru">
              <TrendingUp size={44} className="text-ubuntu-orange/50 mb-3" />
              <p className="text-sm">Pilih ujian untuk melihat analytics</p>
            </div>
          ) : loading ? (
            <div className="flex items-center justify-center h-64">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-ubuntu-orange" />
            </div>
          ) : !analyticsData ? (
            <div className="text-center py-12 text-ink-muted bg-surface-card border border-line rounded-xl shadow-yaru">
              Data tidak tersedia
            </div>
          ) : (
            <div className="space-y-6">
              {/* Stat cards */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {[
                  {
                    icon: <Award size={18} className="text-ubuntu-orange" />,
                    iconBg: "bg-ubuntu-orange/12 border-ubuntu-orange/30",
                    label: "Rata-rata",
                    value: stats?.rata_rata?.toFixed(1) || "—",
                    highlight: true,
                  },
                  {
                    icon: <TrendingUp size={18} className="text-[#0E8420] dark:text-[#26A269]" />,
                    iconBg: "bg-[#0E8420]/12 dark:bg-[#26A269]/15 border-[#0E8420]/30 dark:border-[#26A269]/35",
                    label: "Nilai Tertinggi",
                    value: String(stats?.tertinggi || "—"),
                  },
                  {
                    icon: <TrendingDown size={18} className="text-[#C7162B] dark:text-[#f87171]" />,
                    iconBg: "bg-[#C7162B]/12 dark:bg-[#E01B24]/15 border-[#C7162B]/30 dark:border-[#E01B24]/35",
                    label: "Nilai Terendah",
                    value: String(stats?.terendah || "—"),
                  },
                  {
                    icon: <Activity size={18} className="text-ubuntu-aubergine dark:text-[#E49CE0]" />,
                    iconBg: "bg-ubuntu-aubergine/14 border-ubuntu-aubergine/35",
                    label: "Std. Deviasi",
                    value: stats?.std_deviasi?.toFixed(2) || "—",
                  },
                ].map((card) => (
                  <div
                    key={card.label}
                    className="bg-surface-card rounded-xl p-4 border border-line shadow-yaru"
                  >
                    <div className="flex items-center justify-between gap-2 mb-3">
                      <span className="text-xs text-ink-muted font-medium">{card.label}</span>
                      <div
                        className={`w-8 h-8 rounded-lg border flex items-center justify-center shrink-0 ${card.iconBg}`}
                      >
                        {card.icon}
                      </div>
                    </div>
                    <p
                      className={`text-3xl font-bold font-mono ${
                        card.highlight ? "text-ubuntu-orange" : "text-ink-primary"
                      }`}
                    >
                      {card.value}
                    </p>
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
                {/* Histogram distribusi nilai */}
                <div className="bg-surface-card rounded-xl border border-line shadow-yaru p-5">
                  <h3 className="font-bold text-sm text-ink-primary mb-4">
                    Distribusi Nilai
                  </h3>
                  {distribusiNilai.length > 0 ? (
                    <ResponsiveContainer width="100%" height={220}>
                      <BarChart data={distribusiNilai} barSize={28}>
                        <CartesianGrid strokeDasharray="3 3" stroke="var(--border-subtle)" />
                        <XAxis dataKey="range" tick={{ fontSize: 11, fill: "var(--text-muted)" }} />
                        <YAxis tick={{ fontSize: 11, fill: "var(--text-muted)" }} />
                        <Tooltip
                          contentStyle={TOOLTIP_STYLE}
                          formatter={(v: number) => [v, "Mahasiswa"]}
                        />
                        <Bar dataKey="count" fill="#E95420" radius={[4, 4, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  ) : (
                    <div className="h-[220px] flex items-center justify-center text-ink-muted text-sm">
                      Belum ada data
                    </div>
                  )}
                </div>

                {/* Performa per soal */}
                <div className="bg-surface-card rounded-xl border border-line shadow-yaru p-5">
                  <h3 className="font-bold text-sm text-ink-primary mb-4">
                    Rata-rata Skor Per Soal
                  </h3>
                  {performa_soal.length > 0 ? (
                    <ResponsiveContainer width="100%" height={220}>
                      <BarChart data={performa_soal} barSize={32}>
                        <CartesianGrid strokeDasharray="3 3" stroke="var(--border-subtle)" />
                        <XAxis
                          dataKey="nomor"
                          tickFormatter={(v) => `Soal ${v}`}
                          tick={{ fontSize: 11, fill: "var(--text-muted)" }}
                        />
                        <YAxis tick={{ fontSize: 11, fill: "var(--text-muted)" }} />
                        <Tooltip contentStyle={TOOLTIP_STYLE} />
                        <Bar dataKey="rata_rata" fill="#26A269" radius={[4, 4, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  ) : (
                    <div className="h-[220px] flex items-center justify-center text-ink-muted text-sm">
                      Belum ada data
                    </div>
                  )}
                </div>

                {/* Pie chart OCR status */}
                <div className="bg-surface-card rounded-xl border border-line shadow-yaru p-5">
                  <h3 className="font-bold text-sm text-ink-primary mb-4">
                    Distribusi Status OCR Confidence
                  </h3>
                  {ocrStatus.length > 0 ? (
                    <ResponsiveContainer width="100%" height={220}>
                      <PieChart>
                        <Pie
                          data={ocrStatus}
                          cx="50%"
                          cy="50%"
                          innerRadius={50}
                          outerRadius={85}
                          dataKey="count"
                          nameKey="status"
                          label={({ name, percent }) =>
                            `${name} ${(percent * 100).toFixed(0)}%`
                          }
                          labelLine={false}
                        >
                          {ocrStatus.map((_, i) => (
                            <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />
                          ))}
                        </Pie>
                        <Legend wrapperStyle={{ fontSize: 12, color: "var(--text-secondary)" }} />
                        <Tooltip contentStyle={TOOLTIP_STYLE} />
                      </PieChart>
                    </ResponsiveContainer>
                  ) : (
                    <div className="h-[220px] flex items-center justify-center text-ink-muted text-sm">
                      Belum ada data
                    </div>
                  )}
                </div>

                {/* Token usage & biaya */}
                <div className="bg-surface-card rounded-xl border border-line shadow-yaru p-5">
                  <h3 className="font-bold text-sm text-ink-primary mb-4">
                    Penggunaan Token &amp; Estimasi Biaya
                  </h3>
                  {tokenData ? (
                    <div className="space-y-2.5">
                      {[
                        {
                          label: "Total Prompt Tokens",
                          value: (tokenData.total_prompt_tokens || 0).toLocaleString(),
                        },
                        {
                          label: "Total Completion Tokens",
                          value: (tokenData.total_completion_tokens || 0).toLocaleString(),
                        },
                        {
                          label: "Total Token",
                          value: (tokenData.total_tokens || 0).toLocaleString(),
                        },
                        {
                          label: "Total Request",
                          value: String(tokenData.total_requests || 0),
                        },
                      ].map((row) => (
                        <div
                          key={row.label}
                          className="flex justify-between py-2 border-b border-line"
                        >
                          <span className="text-sm text-ink-muted">{row.label}</span>
                          <span className="font-mono text-sm font-bold text-ink-primary">
                            {row.value}
                          </span>
                        </div>
                      ))}
                      <div className="flex justify-between py-3 bg-ubuntu-orange/12 border border-ubuntu-orange/30 px-3.5 rounded-lg mt-2">
                        <span className="text-sm font-bold text-ubuntu-orange">
                          Estimasi Biaya (USD)
                        </span>
                        <span className="font-mono text-sm font-bold text-ubuntu-orange">
                          {formatUSD(estimatedCost)}
                        </span>
                      </div>
                    </div>
                  ) : (
                    <div className="h-[180px] flex items-center justify-center text-ink-muted text-sm">
                      Belum ada data token
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}
        </>
      ) : (
        /* Tab 2: Monitoring OCR & Biaya Datalab */
        <div className="space-y-6">
          {/* Toolbar Kontrol Bulan & Aksi */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-surface-card border border-line rounded-xl p-4 shadow-yaru">
            <div className="flex items-center gap-3">
              <label htmlFor="ocr-usage-month" className="text-xs font-semibold text-ink-secondary">
                Periode Bulan
              </label>
              <input
                id="ocr-usage-month"
                type="month"
                value={selectedMonth}
                onChange={(e) => setSelectedMonth(e.target.value)}
                className="px-3 py-1.5 border border-line rounded-lg text-sm font-mono bg-surface-elevated text-ink-primary focus:outline-none focus:border-ubuntu-orange"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => fetchOcrUsage(selectedMonth)}
                disabled={loadingOcr}
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold border border-line rounded-lg bg-surface-elevated hover:bg-surface-hover text-ink-primary disabled:opacity-50 transition-colors"
              >
                <RefreshCw size={14} className={loadingOcr ? "animate-spin" : ""} />
                Muat Ulang Data
              </button>
              <a
                href="https://www.datalab.to/app/subscription"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-lg bg-ubuntu-orange text-white hover:bg-ubuntu-orangeHover transition-colors"
              >
                <ExternalLink size={14} />
                Buka Billing Datalab
              </a>
            </div>
          </div>

          {ocrError && (
            <div className="flex items-center justify-between gap-3 px-5 py-4 bg-[#C7162B]/10 dark:bg-[#E01B24]/15 border border-[#C7162B]/30 rounded-xl">
              <div className="flex items-center gap-3">
                <AlertTriangle size={18} className="text-[#C7162B] dark:text-[#f87171] shrink-0" />
                <p className="text-sm text-ink-primary">{ocrError}</p>
              </div>
              <button
                type="button"
                onClick={() => fetchOcrUsage(selectedMonth)}
                className="px-3 py-1.5 text-xs font-semibold rounded-lg bg-[#C7162B] text-white hover:opacity-90 shrink-0"
              >
                Coba Lagi
              </button>
            </div>
          )}

          {loadingOcr && !ocrUsage ? (
            <div className="flex items-center justify-center h-64">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-ubuntu-orange" />
            </div>
          ) : ocrSummary ? (
            <>
              {/* Alert Status Kritis / Mendekati Batas */}
              {ocrSummary.health_status === "CREDITS_EXHAUSTED" && (
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-5 py-4 bg-[#C7162B]/10 dark:bg-[#E01B24]/15 border border-[#C7162B]/35 rounded-xl">
                  <div className="flex items-start gap-3">
                    <AlertTriangle size={20} className="text-[#C7162B] dark:text-[#f87171] shrink-0 mt-0.5" />
                    <div>
                      <p className="text-sm font-bold text-[#C7162B] dark:text-[#f87171]">
                        Kredit Datalab Habis atau Monthly Spend Limit Tercapai (HTTP 402)
                      </p>
                      <p className="text-xs text-ink-secondary mt-1">
                        {ocrSummary.last_error_message ||
                          "Permintaan OCR terakhir ditolak Datalab. Periksa saldo/limit di Datalab, lalu jalankan ulang antrian yang gagal."}
                      </p>
                    </div>
                  </div>
                  <a
                    href="https://www.datalab.to/app/api-keys"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-lg bg-[#C7162B] text-white hover:opacity-90 shrink-0 self-start sm:self-center"
                  >
                    <ExternalLink size={13} />
                    Cek Spend Limit
                  </a>
                </div>
              )}

              {ocrSummary.health_status === "LIMIT_WARNING" && (
                <div className="flex items-start gap-3 px-5 py-4 bg-[#E99B00]/12 dark:bg-[#F5C211]/15 border border-[#E99B00]/35 rounded-xl">
                  <AlertTriangle size={20} className="text-[#9a6700] dark:text-[#F5C211] shrink-0 mt-0.5" />
                  <div>
                    <p className="text-sm font-bold text-[#9a6700] dark:text-[#F5C211]">
                      Pemakaian OCR Mendekati Batas Bulanan ({ocrSummary.usage_percent.toFixed(1)}%)
                    </p>
                    <p className="text-xs text-ink-secondary mt-1">
                      Total biaya bulan {ocrSummary.month} sudah mencapai {formatUSD(ocrSummary.month_cost_usd)} dari batas{" "}
                      {formatUSD(ocrSummary.monthly_limit_usd)}. Pertimbangkan menaikkan limit di Datalab sebelum ujian massal.
                    </p>
                  </div>
                </div>
              )}

              {/* Panel Progress Monthly Spend Limit */}
              <div className="bg-surface-card rounded-xl border border-line shadow-yaru p-5">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="font-bold text-sm text-ink-primary">
                        Penggunaan terhadap Monthly Spend Limit
                      </h3>
                      <span className="px-2 py-0.5 text-xs font-mono font-semibold rounded border border-line bg-surface-elevated text-ink-secondary">
                        Mode: {ocrSummary.active_mode.toUpperCase()}
                      </span>
                    </div>
                    <p className="text-xs text-ink-muted mt-0.5">
                      Pemakaian tercatat dari respons API Datalab bulan {ocrSummary.month}
                    </p>
                  </div>

                  <div className="text-left sm:text-right">
                    <p className="font-mono text-base font-bold text-ink-primary">
                      {formatUSD(ocrSummary.month_cost_usd)}{" "}
                      <span className="text-xs font-normal text-ink-muted">
                        / {formatUSD(ocrSummary.monthly_limit_usd)} ({ocrSummary.usage_percent.toFixed(1)}%)
                      </span>
                    </p>
                    <p className="text-xs text-ink-muted font-mono">
                      ≈ {formatIDR(ocrSummary.month_cost_usd)} dari batas {formatIDR(ocrSummary.monthly_limit_usd)}
                    </p>
                  </div>
                </div>

                <div className="w-full h-3 bg-surface-elevated border border-line rounded-full overflow-hidden">
                  <div
                    className={`h-full transition-all duration-300 ${progressBarClass}`}
                    style={{ width: `${usagePct}%` }}
                  />
                </div>
              </div>

              {/* 4 Kartu Metrik Utama */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="bg-surface-card rounded-xl p-4 border border-line shadow-yaru">
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <span className="text-xs text-ink-muted font-medium">Biaya OCR Bulan Ini</span>
                    <div className="w-8 h-8 rounded-lg border bg-ubuntu-orange/12 border-ubuntu-orange/30 flex items-center justify-center">
                      <Wallet size={17} className="text-ubuntu-orange" />
                    </div>
                  </div>
                  <p className="text-2xl font-bold font-mono text-ubuntu-orange">
                    {formatUSD(ocrSummary.month_cost_usd)}
                  </p>
                  <p className="text-xs text-ink-muted font-mono mt-1">
                    ≈ {formatIDR(ocrSummary.month_cost_usd)}
                  </p>
                </div>

                <div className="bg-surface-card rounded-xl p-4 border border-line shadow-yaru">
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <span className="text-xs text-ink-muted font-medium">Halaman Diproses</span>
                    <div className="w-8 h-8 rounded-lg border bg-surface-elevated border-line flex items-center justify-center">
                      <FileText size={17} className="text-ink-primary" />
                    </div>
                  </div>
                  <p className="text-2xl font-bold font-mono text-ink-primary">
                    {ocrSummary.month_pages.toLocaleString("id-ID")} hal
                  </p>
                  <p className="text-xs text-ink-muted mt-1">
                    {ocrSummary.month_success_count} sukses &bull; {ocrSummary.month_failed_count} gagal ({ocrSummary.month_requests} request)
                  </p>
                </div>

                <div className="bg-surface-card rounded-xl p-4 border border-line shadow-yaru">
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <span className="text-xs text-ink-muted font-medium">Estimasi Sisa Kredit Gratis</span>
                    <div className="w-8 h-8 rounded-lg border bg-[#0E8420]/12 dark:bg-[#26A269]/15 border-[#0E8420]/30 flex items-center justify-center">
                      <TrendingUp size={17} className="text-[#0E8420] dark:text-[#26A269]" />
                    </div>
                  </div>
                  <p className="text-2xl font-bold font-mono text-ink-primary">
                    {formatUSD(ocrSummary.estimated_remaining_credits_usd)}
                  </p>
                  <p className="text-xs text-ink-muted mt-1">
                    Dari alokasi awal {formatUSD(ocrSummary.initial_credits_usd)} (terpakai {formatUSD(ocrSummary.total_cost_usd)})
                  </p>
                </div>

                <div className="bg-surface-card rounded-xl p-4 border border-line shadow-yaru">
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <span className="text-xs text-ink-muted font-medium">Status Layanan Datalab</span>
                    <div className={`w-8 h-8 rounded-lg border flex items-center justify-center ${healthMeta.badgeClass}`}>
                      {healthMeta.icon}
                    </div>
                  </div>
                  <span className={`inline-block px-2.5 py-1 text-xs font-bold rounded-md border ${healthMeta.badgeClass}`}>
                    {healthMeta.label}
                  </span>
                  <p className="text-xs text-ink-muted mt-2">
                    Total historis: {ocrSummary.total_pages.toLocaleString("id-ID")} halaman
                  </p>
                </div>
              </div>

              {/* Tabel Riwayat Pemakaian OCR */}
              <div className="bg-surface-card rounded-xl border border-line shadow-yaru overflow-hidden">
                <div className="px-5 py-4 border-b border-line flex items-center justify-between">
                  <div>
                    <h3 className="font-bold text-sm text-ink-primary">
                      Riwayat Pemakaian OCR Terbaru
                    </h3>
                    <p className="text-xs text-ink-muted">
                      50 proses OCR terakhir yang dijalankan oleh worker sistem
                    </p>
                  </div>
                </div>

                {ocrLogs.length === 0 ? (
                  <div className="p-10 text-center text-ink-muted">
                    <ScanText size={36} className="mx-auto mb-3 text-ink-muted/50" />
                    <p className="text-sm font-semibold text-ink-primary">
                      Belum ada riwayat OCR tercatat
                    </p>
                    <p className="text-xs text-ink-muted mt-1 max-w-md mx-auto">
                      Setiap lembar jawaban yang diproses mulai sekarang akan mencatat jumlah halaman, mode OCR, durasi, dan biaya aktual Datalab di tabel ini.
                    </p>
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="border-b border-line bg-surface-elevated text-xs font-semibold text-ink-secondary">
                          <th className="py-3 px-4">Waktu</th>
                          <th className="py-3 px-4">Mahasiswa / Ujian</th>
                          <th className="py-3 px-4">Mode</th>
                          <th className="py-3 px-4 text-right">Halaman</th>
                          <th className="py-3 px-4 text-right">Durasi</th>
                          <th className="py-3 px-4 text-right">Biaya (USD)</th>
                          <th className="py-3 px-4">Status</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-line text-xs">
                        {ocrLogs.map((log) => (
                          <tr key={log.id} className="hover:bg-surface-hover transition-colors">
                            <td className="py-3 px-4 font-mono text-ink-secondary whitespace-nowrap">
                              {formatDate(log.created_at)}
                            </td>
                            <td className="py-3 px-4">
                              <div className="font-semibold text-ink-primary">
                                {log.nama_mahasiswa || (log.submission_id ? `Submission #${log.submission_id}` : "—")}
                                {log.nim ? (
                                  <span className="ml-1.5 font-mono text-ink-muted font-normal">
                                    ({log.nim})
                                  </span>
                                ) : null}
                              </div>
                              {log.nama_ujian ? (
                                <div className="text-ink-muted mt-0.5">{log.nama_ujian}</div>
                              ) : null}
                            </td>
                            <td className="py-3 px-4">
                              <span className="px-2 py-0.5 rounded border border-line bg-surface-elevated font-mono font-semibold text-ink-primary">
                                {log.mode}
                              </span>
                            </td>
                            <td className="py-3 px-4 text-right font-mono text-ink-primary">
                              {log.pages}
                            </td>
                            <td className="py-3 px-4 text-right font-mono text-ink-secondary">
                              {log.duration_ms ? `${(log.duration_ms / 1000).toFixed(2)}s` : "—"}
                            </td>
                            <td className="py-3 px-4 text-right font-mono font-semibold text-ink-primary">
                              {formatUSD(log.cost_usd)}
                            </td>
                            <td className="py-3 px-4">
                              {log.status === "SUCCESS" ? (
                                <span className="inline-flex px-2 py-0.5 rounded border border-[#0E8420]/30 bg-[#0E8420]/12 text-[#0E8420] dark:text-[#26A269] font-semibold">
                                  Sukses
                                </span>
                              ) : log.status === "CREDITS_EXHAUSTED" ? (
                                <span
                                  className="inline-flex px-2 py-0.5 rounded border border-[#C7162B]/35 bg-[#C7162B]/12 text-[#C7162B] dark:text-[#f87171] font-semibold"
                                  title={log.error_message || undefined}
                                >
                                  Kredit Habis (402)
                                </span>
                              ) : (
                                <span
                                  className="inline-flex px-2 py-0.5 rounded border border-[#C7162B]/35 bg-[#C7162B]/12 text-[#C7162B] dark:text-[#f87171] font-semibold"
                                  title={log.error_message || undefined}
                                >
                                  Gagal
                                </span>
                              )}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </>
          ) : null}
        </div>
      )}
    </DashboardLayout>
  );
}

export default function AnalyticsPage() {
  return (
    <Suspense
      fallback={
        <DashboardLayout title="Analytics & Biaya">
          <div className="flex items-center justify-center h-64">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-ubuntu-orange" />
          </div>
        </DashboardLayout>
      }
    >
      <AnalyticsPageContent />
    </Suspense>
  );
}
