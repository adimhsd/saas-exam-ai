// app/dashboard/hasil/page.tsx — Daftar Hasil Penilaian
"use client";
import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { hasilAPI, ujianAPI } from "@/lib/api";
import { getNilaiPredikat, downloadBlob } from "@/lib/utils";
import { Download, Eye, Mail } from "lucide-react";

export default function HasilPage() {
  const [hasil, setHasil] = useState<Record<string, unknown>[]>([]);
  const [ujianList, setUjianList] = useState<Record<string, unknown>[]>([]);
  const [selectedUjian, setSelectedUjian] = useState("");
  const [loading, setLoading] = useState(true);
  const [exporting, setExporting] = useState(false);
  const [page, setPage] = useState(1);
  const [size, setSize] = useState(20);
  const [total, setTotal] = useState(0);

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const params: Record<string, string | number> = { page, size };
      if (selectedUjian) params.ujian_id = selectedUjian;
      const [hasilRes, ujianRes] = await Promise.allSettled([
        hasilAPI.list(params),
        ujianAPI.list(),
      ]);
      if (hasilRes.status === "fulfilled") {
        setHasil(hasilRes.value.data.items || []);
        setTotal(hasilRes.value.data.total || 0);
      }
      if (ujianRes.status === "fulfilled") setUjianList(ujianRes.value.data || []);
    } finally {
      setLoading(false);
    }
  }, [page, size, selectedUjian]);

  useEffect(() => { fetchData(); }, [fetchData]);

  const exportCSV = async () => {
    if (!selectedUjian) return alert("Pilih ujian terlebih dahulu untuk export");
    setExporting(true);
    try {
      const res = await hasilAPI.exportCSV(parseInt(selectedUjian));
      downloadBlob(new Blob([res.data]), `hasil_ujian_${selectedUjian}.csv`);
    } finally {
      setExporting(false);
    }
  };

  const totalPages = Math.ceil(total / size);

  return (
    <DashboardLayout
      title="Hasil Penilaian"
      subtitle="Semua hasil penilaian ujian"
    >
      {/* Filter + Export */}
      <div className="mb-4 flex items-center justify-between flex-wrap gap-3">
        <div className="flex items-center gap-3">
          <select
            value={selectedUjian}
            onChange={(e) => { setSelectedUjian(e.target.value); setPage(1); }}
            className="px-3 py-2 border border-gray-200 rounded-lg text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="">Semua Ujian</option>
            {ujianList.map((u) => (
              <option key={u.id as number} value={String(u.id)}>
                {u.nama as string} — {u.nama_mk as string}
              </option>
            ))}
          </select>

          <select
            value={size}
            onChange={(e) => { setSize(Number(e.target.value)); setPage(1); }}
            className="px-3 py-2 border border-gray-200 rounded-lg text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value={10}>10 per Halaman</option>
            <option value={20}>20 per Halaman</option>
            <option value={50}>50 per Halaman</option>
            <option value={100}>100 per Halaman</option>
          </select>
        </div>

        <button
          onClick={exportCSV}
          disabled={exporting || !selectedUjian}
          className="flex items-center gap-1.5 px-3 py-2 text-sm bg-white border border-gray-200 rounded-lg hover:bg-gray-50 disabled:opacity-40"
        >
          <Download size={14} />
          {exporting ? "Mengexport..." : "Export CSV"}
        </button>
      </div>

      {/* Table */}
      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-gray-100 bg-gray-50">
              {["NIM / Nama", "Ujian", "Total Skor", "Predikat", "Status", "Email", "Aksi"].map((h) => (
                <th key={h} className="px-4 py-3 text-left font-medium text-gray-500 text-xs">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50">
            {loading ? (
              Array.from({ length: 6 }).map((_, i) => (
                <tr key={i}>
                  {Array.from({ length: 7 }).map((_, j) => (
                    <td key={j} className="px-4 py-3">
                      <div className="h-4 bg-gray-100 rounded animate-pulse" />
                    </td>
                  ))}
                </tr>
              ))
            ) : hasil.length === 0 ? (
              <tr>
                <td colSpan={7} className="px-4 py-12 text-center text-gray-400">
                  Belum ada hasil penilaian
                </td>
              </tr>
            ) : (
              hasil.map((h) => {
                const totalSkor = h.total_skor as number;
                const totalMaks = (h.total_skor_maksimal as number) || 100;
                const persen = (totalSkor / totalMaks) * 100;
                const predikat = getNilaiPredikat(persen);
                return (
                  <tr key={h.submission_id as number} className="hover:bg-gray-50">
                    <td className="px-4 py-3">
                      <p className="font-medium text-gray-900">{h.nim as string}</p>
                      <p className="text-xs text-gray-400">{h.nama_mahasiswa as string}</p>
                    </td>
                    <td className="px-4 py-3">
                      <p className="text-gray-700 truncate max-w-[140px]">{h.nama_ujian as string}</p>
                    </td>
                    <td className="px-4 py-3">
                      <span className="font-bold text-gray-900">
                        {totalSkor}
                      </span>
                      <span className="text-gray-400 text-xs">/{totalMaks}</span>
                    </td>
                    <td className="px-4 py-3">
                      <span className={`font-semibold text-sm ${predikat.color}`}>
                        {predikat.label}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      {h.is_sementara ? (
                        <span className="text-xs px-2 py-1 bg-yellow-100 text-yellow-700 rounded-full font-medium">
                          Sementara
                        </span>
                      ) : (
                        <span className="text-xs px-2 py-1 bg-emerald-100 text-emerald-700 rounded-full font-medium">
                          Final
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <span className={`text-xs font-medium ${
                        h.email_status === "SENT" ? "text-emerald-600" :
                        h.email_status === "FAILED" ? "text-red-500" : "text-gray-400"
                      }`}>
                        {h.email_status === "SENT" ? "✓ Terkirim" :
                         h.email_status === "FAILED" ? "✗ Gagal" : "—"}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <Link
                        href={`/dashboard/hasil/${h.submission_id}`}
                        className="inline-flex items-center gap-1 text-xs text-blue-600 hover:text-blue-700 font-medium"
                      >
                        <Eye size={12} />
                        Detail
                      </Link>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="px-4 py-3 border-t border-gray-100 flex items-center justify-between bg-white">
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
