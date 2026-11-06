// app/dashboard/page.tsx — Overview Dashboard (halaman utama)
"use client";
import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { dashboardAPI } from "@/lib/api";
import { formatDate, formatDateRelative, formatUSD } from "@/lib/utils";
import {
  Upload, Clock, CheckCircle, Mail, DollarSign,
  AlertTriangle, Activity, Wifi, WifiOff,
  Plus, Eye, UserPlus, ExternalLink,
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

// Warna background per status card
const STATUS_COLORS: Record<string, string> = {
  DONE: "bg-emerald-50 border-emerald-200",
  NEEDS_REVIEW: "bg-yellow-50 border-yellow-200",
  FAILED_OCR: "bg-red-50 border-red-200",
  PROCESSING: "bg-blue-50 border-blue-200",
  QUEUED: "bg-gray-50 border-gray-200",
  SCORED: "bg-green-50 border-green-200",
};

export default function DashboardPage() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [recentSubmissions, setRecentSubmissions] = useState<Submission[]>([]);
  const [serviceHealth, setServiceHealth] = useState<ServiceHealth[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchData = useCallback(async () => {
    try {
      const [statsRes, recentRes, healthRes] = await Promise.allSettled([
        dashboardAPI.getStats(),
        dashboardAPI.getRecentSubmissions(10),
        dashboardAPI.getServiceHealth(),
      ]);

      if (statsRes.status === "fulfilled") setStats(statsRes.value.data);
      if (recentRes.status === "fulfilled")
        setRecentSubmissions(recentRes.value.data);
      if (healthRes.status === "fulfilled")
        setServiceHealth(healthRes.value.data);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchData(); }, [fetchData]);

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
        <div className="mb-6 flex items-center gap-3 px-5 py-4 bg-red-50 border border-red-200 rounded-xl">
          <AlertTriangle className="text-red-500 shrink-0" size={20} />
          <p className="text-sm text-red-700">
            <span className="font-bold">{stats?.failed_ocr_count} submission</span>{" "}
            gagal OCR dan membutuhkan review manual.{" "}
            <Link href="/dashboard/review" className="underline font-medium hover:text-red-900">
              Buka halaman Review →
            </Link>
          </p>
        </div>
      )}

      {/* ── Quick Actions Bar (Aksi Cepat Dosen) ── */}
      <div className="mb-6 bg-white border border-gray-200 rounded-xl p-4 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-3">
          <div>
            <h2 className="text-sm font-bold text-gray-900">Aksi Cepat</h2>
            <p className="text-xs text-gray-500">Pintasan tindakan operasional utama sistem ujian</p>
          </div>
          {stats && stats.failed_ocr_count > 0 && (
            <span className="self-start sm:self-auto inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-amber-50 text-amber-700 border border-amber-200">
              <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse" />
              {stats.failed_ocr_count} berkas butuh review
            </span>
          )}
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
          <Link
            href="/dashboard/ujian/buat"
            className="flex items-center gap-2.5 p-3 rounded-lg border border-gray-200 hover:border-blue-500 hover:bg-blue-50/40 text-gray-700 hover:text-blue-700 transition-all text-xs font-medium group"
          >
            <div className="w-7 h-7 rounded-md bg-blue-100 text-blue-600 flex items-center justify-center shrink-0 group-hover:bg-blue-600 group-hover:text-white transition-colors">
              <Plus size={15} />
            </div>
            <span className="truncate">Buat Ujian Baru</span>
          </Link>

          <Link
            href="/dashboard/review"
            className="flex items-center gap-2.5 p-3 rounded-lg border border-gray-200 hover:border-amber-500 hover:bg-amber-50/40 text-gray-700 hover:text-amber-700 transition-all text-xs font-medium group"
          >
            <div className="w-7 h-7 rounded-md bg-amber-100 text-amber-600 flex items-center justify-center shrink-0 group-hover:bg-amber-600 group-hover:text-white transition-colors">
              <Eye size={15} />
            </div>
            <span className="truncate">Review Lembar Jawaban</span>
          </Link>

          <Link
            href="/dashboard/mahasiswa"
            className="flex items-center gap-2.5 p-3 rounded-lg border border-gray-200 hover:border-indigo-500 hover:bg-indigo-50/40 text-gray-700 hover:text-indigo-700 transition-all text-xs font-medium group"
          >
            <div className="w-7 h-7 rounded-md bg-indigo-100 text-indigo-600 flex items-center justify-center shrink-0 group-hover:bg-indigo-600 group-hover:text-white transition-colors">
              <UserPlus size={15} />
            </div>
            <span className="truncate">Kelola Data Mahasiswa</span>
          </Link>

          <a
            href="/upload"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-2.5 p-3 rounded-lg border border-gray-200 hover:border-gray-400 hover:bg-gray-50 text-gray-700 transition-all text-xs font-medium group"
          >
            <div className="w-7 h-7 rounded-md bg-gray-100 text-gray-600 flex items-center justify-center shrink-0 group-hover:bg-gray-800 group-hover:text-white transition-colors">
              <ExternalLink size={15} />
            </div>
            <span className="truncate">Portal Upload Mahasiswa</span>
          </a>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <StatCard
          icon={<Upload size={20} className="text-blue-600" />}
          label="Upload Hari Ini"
          value={loading ? "..." : String(stats?.total_today ?? 0)}
          bg="bg-blue-50"
        />
        <StatCard
          icon={<CheckCircle size={20} className="text-emerald-600" />}
          label="Selesai"
          value={loading ? "..." : String(stats?.status_breakdown?.DONE ?? 0)}
          bg="bg-emerald-50"
        />
        <StatCard
          icon={<Mail size={20} className="text-indigo-600" />}
          label="Email Terkirim"
          value={loading ? "..." : String(stats?.total_email_sent ?? 0)}
          bg="bg-indigo-50"
        />
        <StatCard
          icon={<DollarSign size={20} className="text-amber-600" />}
          label="Estimasi Biaya"
          value={loading ? "..." : formatUSD(stats?.token_cost_today ?? 0)}
          bg="bg-amber-50"
        />
      </div>

      {/* Status Breakdown */}
      {stats?.status_breakdown && (
        <div className="mb-6">
          <h2 className="text-sm font-semibold text-gray-700 mb-3">
            Breakdown Status
          </h2>
          <div className="flex flex-wrap gap-2">
            {Object.entries(stats.status_breakdown).map(([status, count]) => (
              <div
                key={status}
                className={`flex items-center gap-2 px-3 py-2 rounded-lg border text-sm ${STATUS_COLORS[status] || "bg-gray-50 border-gray-200"}`}
              >
                <StatusBadge status={status} size="sm" />
                <span className="font-semibold text-gray-800">{count}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        {/* Recent Submissions Table */}
        <div className="xl:col-span-2 bg-white rounded-xl border border-gray-200 overflow-hidden">
          <div className="px-5 py-4 border-b border-gray-100">
            <h2 className="text-sm font-semibold text-gray-900">
              10 Submission Terbaru
            </h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-100 bg-gray-50">
                  <th className="px-4 py-3 text-left font-medium text-gray-500 text-xs">Mahasiswa</th>
                  <th className="px-4 py-3 text-left font-medium text-gray-500 text-xs">Ujian</th>
                  <th className="px-4 py-3 text-left font-medium text-gray-500 text-xs">Status</th>
                  <th className="px-4 py-3 text-left font-medium text-gray-500 text-xs">Waktu</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {loading ? (
                  Array.from({ length: 5 }).map((_, i) => (
                    <tr key={i}>
                      {Array.from({ length: 4 }).map((_, j) => (
                        <td key={j} className="px-4 py-3">
                          <div className="h-4 bg-gray-100 rounded animate-pulse" />
                        </td>
                      ))}
                    </tr>
                  ))
                ) : recentSubmissions.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="px-4 py-8 text-center text-gray-400 text-sm">
                      Belum ada submission
                    </td>
                  </tr>
                ) : (
                  recentSubmissions.map((s) => (
                    <tr key={s.id} className="hover:bg-gray-50 transition-colors">
                      <td className="px-4 py-3">
                        <p className="font-medium text-gray-900">{s.nama_mahasiswa}</p>
                        <p className="text-xs text-gray-400">{s.nim}</p>
                      </td>
                      <td className="px-4 py-3">
                        <p className="text-gray-700 truncate max-w-[140px]">{s.nama_ujian}</p>
                        <p className="text-xs text-gray-400 truncate max-w-[140px]">{s.nama_mk}</p>
                      </td>
                      <td className="px-4 py-3">
                        <StatusBadge status={s.status} size="sm" />
                      </td>
                      <td className="px-4 py-3 text-xs text-gray-400 whitespace-nowrap">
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
        <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
          <div className="px-5 py-4 border-b border-gray-100">
            <h2 className="text-sm font-semibold text-gray-900">
              Status Layanan
            </h2>
          </div>
          <div className="p-4 space-y-2">
            {loading
              ? Array.from({ length: 6 }).map((_, i) => (
                  <div key={i} className="h-8 bg-gray-100 rounded animate-pulse" />
                ))
              : serviceHealth.length === 0
              ? (
                <p className="text-sm text-gray-400 text-center py-4">
                  Data layanan tidak tersedia
                </p>
              )
              : serviceHealth.map((svc) => (
                  <div
                    key={svc.name}
                    className="flex items-center justify-between px-3 py-2 rounded-lg bg-gray-50"
                  >
                    <span className="text-sm text-gray-700 font-medium">
                      {svc.name}
                    </span>
                    {svc.status === "up" ? (
                      <span className="flex items-center gap-1.5 text-xs text-emerald-600 font-semibold">
                        <Wifi size={12} /> Online
                      </span>
                    ) : (
                      <span className="flex items-center gap-1.5 text-xs text-red-500 font-semibold">
                        <WifiOff size={12} /> Offline
                      </span>
                    )}
                  </div>
                ))}
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}

function StatCard({
  icon, label, value, bg,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  bg: string;
}) {
  return (
    <div className={`${bg} rounded-xl p-4 border border-white`}>
      <div className="flex items-center gap-2 mb-2">
        {icon}
        <span className="text-xs text-gray-500 font-medium">{label}</span>
      </div>
      <p className="text-2xl font-bold text-gray-900">{value}</p>
    </div>
  );
}
