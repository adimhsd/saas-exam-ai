// app/dashboard/page.tsx — Overview Dashboard (Ubuntu Yaru Theme)
"use client";
import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { analyticsAPI, dashboardAPI } from "@/lib/api";
import { formatDateRelative, formatUSD } from "@/lib/utils";
import {
  Upload,
  CheckCircle,
  Mail,
  DollarSign,
  AlertTriangle,
  Wifi,
  WifiOff,
  Plus,
  Eye,
  UserPlus,
  ExternalLink,
} from "lucide-react";

interface Stats {
  total_today: number;
  status_breakdown: Record<string, number>;
  total_email_sent: number;
  token_cost_today: number;
  failed_ocr_count: number;
}

interface Submission {
  id: number;
  nim: string;
  nama_mahasiswa: string;
  nama_ujian: string;
  nama_mk: string;
  status: string;
  ocr_confidence: number | null;
  created_at: string;
}

interface ServiceHealth {
  name: string;
  status: "up" | "down" | "unknown";
}

interface OcrUsageAlertSummary {
  health_status: "OK" | "LIMIT_WARNING" | "CREDITS_EXHAUSTED";
  month_cost_usd: number;
  monthly_limit_usd: number;
  usage_percent: number;
  last_error_message: string | null;
}

export default function DashboardPage() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [recentSubmissions, setRecentSubmissions] = useState<Submission[]>([]);
  const [serviceHealth, setServiceHealth] = useState<ServiceHealth[]>([]);
  const [ocrUsageAlert, setOcrUsageAlert] = useState<OcrUsageAlertSummary | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchData = useCallback(async () => {
    try {
      const [statsRes, recentRes, healthRes, ocrRes] = await Promise.allSettled([
        dashboardAPI.getStats(),
        dashboardAPI.getRecentSubmissions(10),
        dashboardAPI.getServiceHealth(),
        analyticsAPI.getOcrUsage(),
      ]);

      if (statsRes.status === "fulfilled") setStats(statsRes.value.data);
      if (recentRes.status === "fulfilled")
        setRecentSubmissions(recentRes.value.data);
      if (healthRes.status === "fulfilled")
        setServiceHealth(healthRes.value.data);
      if (ocrRes.status === "fulfilled" && ocrRes.value.data?.summary)
        setOcrUsageAlert(ocrRes.value.data.summary);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const hasFailedOCR = (stats?.failed_ocr_count ?? 0) > 0;

  return (
    <DashboardLayout
      title="Overview"
      subtitle="Monitoring real-time sistem penilaian ujian"
      onRefresh={fetchData}
      autoRefreshSeconds={10}
    >
      {/* Alert FAILED_OCR */}
      {hasFailedOCR && (
        <div className="mb-6 flex items-center gap-3 px-5 py-4 bg-[#C7162B]/10 dark:bg-[#E01B24]/15 border border-[#C7162B]/30 dark:border-[#E01B24]/40 rounded-xl">
          <AlertTriangle
            className="text-[#C7162B] dark:text-[#f87171] shrink-0"
            size={20}
          />
          <p className="text-sm text-ink-primary">
            <span className="font-mono font-bold text-[#C7162B] dark:text-[#f87171]">
              {stats?.failed_ocr_count} submission
            </span>{" "}
            gagal OCR dan membutuhkan review manual.{" "}
            <Link
              href="/dashboard/review"
              className="underline font-bold text-ubuntu-orange hover:text-ubuntu-orangeHover"
            >
              Buka halaman Review
            </Link>
          </p>
        </div>
      )}

      {/* Alert Kuota / Spend Limit Datalab */}
      {ocrUsageAlert && ocrUsageAlert.health_status !== "OK" && (
        <div
          className={`mb-6 flex items-center gap-3 px-5 py-4 rounded-xl border ${
            ocrUsageAlert.health_status === "CREDITS_EXHAUSTED"
              ? "bg-[#C7162B]/10 dark:bg-[#E01B24]/15 border-[#C7162B]/30 dark:border-[#E01B24]/40"
              : "bg-[#E99B00]/12 dark:bg-[#F5C211]/15 border-[#E99B00]/35"
          }`}
        >
          <AlertTriangle
            className={
              ocrUsageAlert.health_status === "CREDITS_EXHAUSTED"
                ? "text-[#C7162B] dark:text-[#f87171] shrink-0"
                : "text-[#9a6700] dark:text-[#F5C211] shrink-0"
            }
            size={20}
          />
          <p className="text-sm text-ink-primary">
            {ocrUsageAlert.health_status === "CREDITS_EXHAUSTED" ? (
              <>
                <span className="font-bold text-[#C7162B] dark:text-[#f87171]">
                  Kredit OCR Datalab habis atau spend limit tercapai.
                </span>{" "}
              </>
            ) : (
              <>
                <span className="font-bold text-[#9a6700] dark:text-[#F5C211]">
                  Biaya OCR bulan ini mencapai {ocrUsageAlert.usage_percent.toFixed(1)}%
                </span>{" "}
                ({formatUSD(ocrUsageAlert.month_cost_usd)} / {formatUSD(ocrUsageAlert.monthly_limit_usd)}).{" "}
              </>
            )}
            <Link
              href="/dashboard/analytics?tab=ocr"
              className="underline font-bold text-ubuntu-orange hover:text-ubuntu-orangeHover"
            >
              Buka Monitoring OCR &amp; Biaya
            </Link>
          </p>
        </div>
      )}

      {/* ── Quick Actions Bar (Aksi Cepat Dosen) ── */}
      <div className="mb-6 bg-surface-card border border-line rounded-xl p-4 shadow-yaru">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-3">
          <div>
            <h2 className="text-sm font-bold text-ink-primary">Aksi Cepat</h2>
            <p className="text-xs text-ink-muted">
              Pintasan tindakan operasional utama sistem ujian
            </p>
          </div>
          {stats && stats.failed_ocr_count > 0 && (
            <span className="self-start sm:self-auto inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full font-mono text-xs font-bold bg-[#E99B00]/12 text-[#9a6700] dark:text-[#F5C211] border border-[#E99B00]/35">
              <span className="w-1.5 h-1.5 rounded-full bg-[#E99B00] dark:bg-[#F5C211] animate-pulse" />
              {stats.failed_ocr_count} berkas butuh review
            </span>
          )}
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
          <Link
            href="/dashboard/ujian/buat"
            className="flex items-center gap-2.5 p-3 rounded-lg border border-line bg-surface-elevated/60 hover:border-ubuntu-orange hover:bg-surface-hover text-ink-primary transition-all text-xs font-medium group"
          >
            <div className="w-7 h-7 rounded-md bg-ubuntu-orange/15 text-ubuntu-orange flex items-center justify-center shrink-0 group-hover:bg-ubuntu-orange group-hover:text-white transition-colors">
              <Plus size={15} />
            </div>
            <span className="truncate">Buat Ujian Baru</span>
          </Link>

          <Link
            href="/dashboard/review"
            className="flex items-center gap-2.5 p-3 rounded-lg border border-line bg-surface-elevated/60 hover:border-[#E99B00] hover:bg-surface-hover text-ink-primary transition-all text-xs font-medium group"
          >
            <div className="w-7 h-7 rounded-md bg-[#E99B00]/15 text-[#9a6700] dark:text-[#F5C211] flex items-center justify-center shrink-0 group-hover:bg-[#E99B00] group-hover:text-white transition-colors">
              <Eye size={15} />
            </div>
            <span className="truncate">Review Lembar Jawaban</span>
          </Link>

          <Link
            href="/dashboard/mahasiswa"
            className="flex items-center gap-2.5 p-3 rounded-lg border border-line bg-surface-elevated/60 hover:border-ubuntu-aubergine hover:bg-surface-hover text-ink-primary transition-all text-xs font-medium group"
          >
            <div className="w-7 h-7 rounded-md bg-ubuntu-aubergine/15 text-ubuntu-aubergine dark:text-[#E49CE0] flex items-center justify-center shrink-0 group-hover:bg-ubuntu-aubergine group-hover:text-white transition-colors">
              <UserPlus size={15} />
            </div>
            <span className="truncate">Kelola Data Mahasiswa</span>
          </Link>

          <a
            href="/upload"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-2.5 p-3 rounded-lg border border-line bg-surface-elevated/60 hover:border-ubuntu-orange/50 hover:bg-surface-hover text-ink-primary transition-all text-xs font-medium group"
          >
            <div className="w-7 h-7 rounded-md bg-surface-card border border-line text-ink-secondary flex items-center justify-center shrink-0 group-hover:bg-ubuntu-orange group-hover:border-ubuntu-orange group-hover:text-white transition-colors">
              <ExternalLink size={15} />
            </div>
            <span className="truncate">Portal Upload Mahasiswa</span>
          </a>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <StatCard
          icon={<Upload size={18} className="text-ubuntu-orange" />}
          iconBg="bg-ubuntu-orange/12 border-ubuntu-orange/30"
          label="Upload Hari Ini"
          value={loading ? "..." : String(stats?.total_today ?? 0)}
          highlight
        />
        <StatCard
          icon={<CheckCircle size={18} className="text-[#0E8420] dark:text-[#26A269]" />}
          iconBg="bg-[#0E8420]/12 dark:bg-[#26A269]/15 border-[#0E8420]/30 dark:border-[#26A269]/35"
          label="Selesai"
          value={loading ? "..." : String(stats?.status_breakdown?.DONE ?? 0)}
        />
        <StatCard
          icon={<Mail size={18} className="text-ubuntu-aubergine dark:text-[#E49CE0]" />}
          iconBg="bg-ubuntu-aubergine/14 border-ubuntu-aubergine/35"
          label="Email Terkirim"
          value={loading ? "..." : String(stats?.total_email_sent ?? 0)}
        />
        <StatCard
          icon={<DollarSign size={18} className="text-[#9a6700] dark:text-[#F5C211]" />}
          iconBg="bg-[#E99B00]/12 dark:bg-[#F5C211]/15 border-[#E99B00]/35"
          label="Estimasi Biaya"
          value={loading ? "..." : formatUSD(stats?.token_cost_today ?? 0)}
        />
      </div>

      {/* Status Breakdown */}
      {stats?.status_breakdown && (
        <div className="mb-6">
          <h2 className="text-sm font-bold text-ink-secondary mb-3">
            Breakdown Status
          </h2>
          <div className="flex flex-wrap gap-2">
            {Object.entries(stats.status_breakdown).map(([status, count]) => (
              <div
                key={status}
                className="flex items-center gap-2 px-3 py-2 rounded-lg border border-line bg-surface-card shadow-yaru text-sm"
              >
                <StatusBadge status={status} size="sm" />
                <span className="font-mono font-bold text-ink-primary">{count}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        {/* Recent Submissions Table */}
        <div className="xl:col-span-2 bg-surface-card rounded-xl border border-line shadow-yaru overflow-hidden">
          <div className="px-5 py-4 border-b border-line">
            <h2 className="text-sm font-bold text-ink-primary">
              10 Submission Terbaru
            </h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-line bg-surface-elevated">
                  <th className="px-4 py-3 text-left font-mono font-medium text-ink-muted text-xs">
                    Mahasiswa
                  </th>
                  <th className="px-4 py-3 text-left font-mono font-medium text-ink-muted text-xs">
                    Ujian
                  </th>
                  <th className="px-4 py-3 text-left font-mono font-medium text-ink-muted text-xs">
                    Status
                  </th>
                  <th className="px-4 py-3 text-left font-mono font-medium text-ink-muted text-xs">
                    Waktu
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {loading ? (
                  Array.from({ length: 5 }).map((_, i) => (
                    <tr key={i}>
                      {Array.from({ length: 4 }).map((_, j) => (
                        <td key={j} className="px-4 py-3">
                          <div className="h-4 bg-surface-elevated rounded animate-pulse" />
                        </td>
                      ))}
                    </tr>
                  ))
                ) : recentSubmissions.length === 0 ? (
                  <tr>
                    <td
                      colSpan={4}
                      className="px-4 py-8 text-center text-ink-muted text-sm"
                    >
                      Belum ada submission
                    </td>
                  </tr>
                ) : (
                  recentSubmissions.map((s) => (
                    <tr
                      key={s.id}
                      className="hover:bg-surface-hover transition-colors"
                    >
                      <td className="px-4 py-3">
                        <p className="font-medium text-ink-primary">
                          {s.nama_mahasiswa}
                        </p>
                        <p className="font-mono text-xs text-ink-muted">{s.nim}</p>
                      </td>
                      <td className="px-4 py-3">
                        <p className="text-ink-secondary truncate max-w-[160px]">
                          {s.nama_ujian}
                        </p>
                        <p className="text-xs text-ink-muted truncate max-w-[160px]">
                          {s.nama_mk}
                        </p>
                      </td>
                      <td className="px-4 py-3">
                        <StatusBadge status={s.status} size="sm" />
                      </td>
                      <td className="px-4 py-3 font-mono text-xs text-ink-muted whitespace-nowrap">
                        {formatDateRelative(s.created_at)}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Service Health */}
        <div className="bg-surface-card rounded-xl border border-line shadow-yaru overflow-hidden">
          <div className="px-5 py-4 border-b border-line">
            <h2 className="text-sm font-bold text-ink-primary">
              Status Layanan
            </h2>
          </div>
          <div className="p-4 space-y-2">
            {loading ? (
              Array.from({ length: 6 }).map((_, i) => (
                <div
                  key={i}
                  className="h-9 bg-surface-elevated rounded-lg animate-pulse"
                />
              ))
            ) : serviceHealth.length === 0 ? (
              <p className="text-sm text-ink-muted text-center py-4">
                Data layanan tidak tersedia
              </p>
            ) : (
              serviceHealth.map((svc) => (
                <div
                  key={svc.name}
                  className="flex items-center justify-between px-3 py-2 rounded-lg bg-surface-elevated border border-line"
                >
                  <span className="text-sm text-ink-primary font-medium">
                    {svc.name}
                  </span>
                  {svc.status === "up" ? (
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full font-mono text-[11px] font-bold bg-[#0E8420]/12 dark:bg-[#26A269]/15 text-[#0E8420] dark:text-[#26A269] border border-[#0E8420]/30 dark:border-[#26A269]/40">
                      <Wifi size={11} /> Online
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full font-mono text-[11px] font-bold bg-[#C7162B]/12 dark:bg-[#E01B24]/15 text-[#C7162B] dark:text-[#f87171] border border-[#C7162B]/30 dark:border-[#E01B24]/40">
                      <WifiOff size={11} /> Offline
                    </span>
                  )}
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}

function StatCard({
  icon,
  iconBg,
  label,
  value,
  highlight = false,
}: {
  icon: React.ReactNode;
  iconBg: string;
  label: string;
  value: string;
  highlight?: boolean;
}) {
  return (
    <div className="bg-surface-card rounded-xl p-4 border border-line shadow-yaru hover:border-ubuntu-orange/50 transition-colors">
      <div className="flex items-center justify-between gap-2 mb-3">
        <span className="text-xs text-ink-muted font-medium">{label}</span>
        <div
          className={`w-8 h-8 rounded-lg border flex items-center justify-center shrink-0 ${iconBg}`}
        >
          {icon}
        </div>
      </div>
      <p
        className={`text-2xl font-bold font-mono ${
          highlight ? "text-ubuntu-orange" : "text-ink-primary"
        }`}
      >
        {value}
      </p>
    </div>
  );
}
