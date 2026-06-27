// app/dashboard/queue/page.tsx — Monitoring Antrian Real-time
"use client";
import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { submissionAPI } from "@/lib/api";
import { formatDate, getConfidenceColor } from "@/lib/utils";
import { RefreshCw, RotateCcw, XCircle } from "lucide-react";

const PAGE_SIZE = 20;

const STATUS_FILTER_OPTIONS = [
  "Semua", "QUEUED", "PROCESSING", "OCR_SUCCESS", "NEEDS_REVIEW",
  "FAILED_OCR", "SCORED", "DONE", "FAILED",
];

export default function QueuePage() {
  const [submissions, setSubmissions] = useState<Record<string, unknown>[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [size, setSize] = useState(20);
  const [total, setTotal] = useState(0);
  const [statusFilter, setStatusFilter] = useState("Semua");
  const [actionLoading, setActionLoading] = useState<number | null>(null);

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const params: Record<string, string | number> = { page, size };
      if (statusFilter !== "Semua") params.status = statusFilter;
      const res = await submissionAPI.list(params);
      setSubmissions(res.data.items || []);
      setTotal(res.data.total || 0);
    } finally {
      setLoading(false);
    }
  }, [page, size, statusFilter]);

  useEffect(() => { fetchData(); }, [fetchData]);

  const handleAction = async (
    id: number,
    action: "retry" | "cancel"
  ) => {
    setActionLoading(id);
    try {
      if (action === "retry") await submissionAPI.retryOCR(id);
      else await submissionAPI.markFailed(id);
      await fetchData();
    } finally {
      setActionLoading(null);
    }
  };

  const totalPages = Math.ceil(total / size);

  return (
    <DashboardLayout
      title="Monitoring Antrian"
      subtitle={`${total} submission total`}
      onRefresh={fetchData}
      autoRefreshSeconds={10}
    >
      {/* Filter bar */}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap gap-2">
          {STATUS_FILTER_OPTIONS.map((opt) => (
            <button
              key={opt}
              onClick={() => { setPage(1); setStatusFilter(opt); }}
              className={`px-3 py-1.5 rounded-full text-xs font-semibold transition-all ${
                statusFilter === opt
                  ? "bg-blue-600 text-white shadow-sm"
                  : "bg-white border border-gray-200 text-gray-600 hover:border-blue-300"
              }`}
            >
              {opt}
            </button>
          ))}
        </div>

        <div>
          <select
            value={size}
            onChange={(e) => { setSize(Number(e.target.value)); setPage(1); }}
            className="px-3 py-1.5 border border-gray-200 rounded-lg text-xs bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 font-semibold text-gray-600"
          >
            <option value={10}>10 per Halaman</option>
            <option value={20}>20 per Halaman</option>
            <option value={50}>50 per Halaman</option>
            <option value={100}>100 per Halaman</option>
          </select>
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-100 bg-gray-50">
                {["NIM / Nama", "Mata Kuliah / Ujian", "Waktu Upload", "Status", "Confidence", "Aksi"].map((h) => (
                  <th key={h} className="px-4 py-3 text-left font-medium text-gray-500 text-xs whitespace-nowrap">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {loading ? (
                Array.from({ length: 8 }).map((_, i) => (
                  <tr key={i}>
                    {Array.from({ length: 6 }).map((_, j) => (
                      <td key={j} className="px-4 py-3">
                        <div className="h-4 bg-gray-100 rounded animate-pulse" />
                      </td>
                    ))}
                  </tr>
                ))
              ) : submissions.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-4 py-12 text-center text-gray-400">
                    Tidak ada submission yang sesuai filter
                  </td>
                </tr>
              ) : (
                submissions.map((s: Record<string, unknown>) => {
                  const id = s.id as number;
                  const status = s.status as string;
                  const conf = s.ocr_confidence as number | null;
                  return (
                    <tr key={id} className="hover:bg-gray-50 transition-colors">
                      <td className="px-4 py-3">
                        <Link href={`/dashboard/hasil/${id}`} className="group block">
                          <p className="font-medium text-blue-600 group-hover:text-blue-800 hover:underline">{s.nim as string}</p>
                          <p className="text-xs text-gray-400 group-hover:text-gray-600">{s.nama_mahasiswa as string}</p>
                        </Link>
                      </td>
                      <td className="px-4 py-3">
                        <p className="text-gray-700 truncate max-w-[150px]">{s.nama_mk as string}</p>
                        <p className="text-xs text-gray-400 truncate max-w-[150px]">{s.nama_ujian as string}</p>
                      </td>
                      <td className="px-4 py-3 text-xs text-gray-500 whitespace-nowrap">
                        {formatDate(s.created_at as string)}
                      </td>
                      <td className="px-4 py-3">
                        <StatusBadge status={status} />
                      </td>
                      <td className="px-4 py-3">
                        {conf !== null && conf !== undefined ? (
                          <span className={`font-mono text-sm font-semibold ${getConfidenceColor(conf)}`}>
                            {(conf * 100).toFixed(0)}%
                          </span>
                        ) : (
                          <span className="text-gray-300">—</span>
                        )}
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-1.5">
                          {["FAILED_OCR", "FAILED", "FAILED_SCORING"].includes(status) && (
                            <button
                              onClick={() => handleAction(id, "retry")}
                              disabled={actionLoading === id}
                              title="Retry OCR"
                              className="p-1.5 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors disabled:opacity-50"
                            >
                              <RotateCcw size={14} className={actionLoading === id ? "animate-spin" : ""} />
                            </button>
                          )}
                          {!["DONE", "FAILED"].includes(status) && (
                            <button
                              onClick={() => handleAction(id, "cancel")}
                              disabled={actionLoading === id}
                              title="Tandai Gagal"
                              className="p-1.5 text-red-500 hover:bg-red-50 rounded-lg transition-colors disabled:opacity-50"
                            >
                              <XCircle size={14} />
                            </button>
                          )}
                          {["NEEDS_REVIEW", "FAILED_OCR"].includes(status) && (
                            <a
                              href={`/dashboard/review?id=${id}`}
                              className="px-2 py-1 text-xs text-amber-700 bg-amber-50 hover:bg-amber-100 rounded-lg font-medium transition-colors"
                            >
                              Review
                            </a>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="px-4 py-3 border-t border-gray-100 flex items-center justify-between">
            <p className="text-xs text-gray-500">
              Halaman {page} dari {totalPages} ({total} total)
            </p>
            <div className="flex gap-2">
              <button
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={page === 1}
                className="px-3 py-1.5 text-xs bg-white border border-gray-200 rounded-lg disabled:opacity-40 hover:bg-gray-50"
              >
                ← Prev
              </button>
              <button
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                disabled={page === totalPages}
                className="px-3 py-1.5 text-xs bg-white border border-gray-200 rounded-lg disabled:opacity-40 hover:bg-gray-50"
              >
                Next →
              </button>
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
