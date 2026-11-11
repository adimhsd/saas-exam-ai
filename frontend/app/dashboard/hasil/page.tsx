// app/dashboard/hasil/page.tsx — Daftar Hasil Penilaian
"use client";
import { useState, useEffect, useCallback, Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { ConfirmModal } from "@/components/ui/ConfirmModal";
import { hasilAPI, ujianAPI, mahasiswaAPI } from "@/lib/api";
import { getNilaiPredikat, downloadBlob } from "@/lib/utils";
import { Download, Eye, FileSpreadsheet, FileText } from "lucide-react";

function HasilContent() {
  const searchParams = useSearchParams();
  const initialUjianId = searchParams.get("ujian_id") || "";

  const [hasil, setHasil] = useState<Record<string, unknown>[]>([]);
  const [ujianList, setUjianList] = useState<Record<string, unknown>[]>([]);
  const [selectedUjian, setSelectedUjian] = useState(initialUjianId);
  const [kelasFilter, setKelasFilter] = useState("");
  const [prodiFilter, setProdiFilter] = useState("");
  const [existingKelas, setExistingKelas] = useState<string[]>([]);
  const [existingProdi, setExistingProdi] = useState<string[]>([]);
  const [sortBy, setSortBy] = useState("");
  const [sortOrder, setSortOrder] = useState("asc");
  const [loading, setLoading] = useState(true);
  const [exporting, setExporting] = useState(false);
  const [exportingExcel, setExportingExcel] = useState(false);
  const [alertMessage, setAlertMessage] = useState("");
  const [page, setPage] = useState(1);
  const [size, setSize] = useState(20);
  const [total, setTotal] = useState(0);

  useEffect(() => {
    const paramId = searchParams.get("ujian_id");
    if (paramId && paramId !== selectedUjian) {
      setSelectedUjian(paramId);
      setPage(1);
    }
  }, [searchParams]);

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const params: Record<string, string | number> = { page, size };
      if (selectedUjian) params.ujian_id = selectedUjian;
      if (kelasFilter) params.kelas = kelasFilter;
      if (prodiFilter) params.prodi = prodiFilter;
      if (sortBy) {
        params.sort_by = sortBy;
        params.sort_order = sortOrder;
      }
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
  }, [page, size, selectedUjian, kelasFilter, prodiFilter, sortBy, sortOrder]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  // Load dropdown filters on mount
  useEffect(() => {
    (async () => {
      try {
        const [kelasRes, prodiRes] = await Promise.allSettled([
          mahasiswaAPI.kelasList(),
          mahasiswaAPI.prodiList(),
        ]);
        if (kelasRes.status === "fulfilled") setExistingKelas(kelasRes.value.data || []);
        if (prodiRes.status === "fulfilled") setExistingProdi(prodiRes.value.data || []);
      } catch (err) {
        console.error("Gagal load filters", err);
      }
    })();
  }, []);

  const handleSort = (field: string) => {
    if (sortBy === field) {
      setSortOrder(sortOrder === "asc" ? "desc" : "asc");
    } else {
      setSortBy(field);
      setSortOrder("asc");
    }
    setPage(1);
  };

  const exportCSV = async () => {
    if (!selectedUjian) {
      setAlertMessage("Pilih ujian terlebih dahulu pada filter untuk mengunduh hasil penilaian.");
      return;
    }
    setExporting(true);
    try {
      const res = await hasilAPI.exportCSV(parseInt(selectedUjian));
      downloadBlob(new Blob([res.data]), `hasil_ujian_${selectedUjian}.csv`);
    } finally {
      setExporting(false);
    }
  };

  const exportExcel = async () => {
    if (!selectedUjian) {
      setAlertMessage("Pilih ujian terlebih dahulu pada filter untuk mengunduh rekap Excel.");
      return;
    }
    setExportingExcel(true);
    try {
      const res = await hasilAPI.exportExcel(parseInt(selectedUjian));
      const blob = new Blob([res.data], {
        type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      });
      const ujianObj = ujianList.find((u) => String(u.id) === selectedUjian);
      const cleanName = ujianObj?.nama
        ? String(ujianObj.nama).replace(/\s+/g, "_").toLowerCase()
        : selectedUjian;
      downloadBlob(blob, `rekap_nilai_${cleanName}.xlsx`);
    } catch (err) {
      console.error("Gagal export Excel", err);
      setAlertMessage("Gagal mengexport file Excel. Pastikan ujian memiliki data hasil penilaian.");
    } finally {
      setExportingExcel(false);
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
        <div className="flex items-center gap-3 flex-wrap">
          {/* Filter Ujian */}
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

          {/* Filter Program Studi */}
          <select
            value={prodiFilter}
            onChange={(e) => { setProdiFilter(e.target.value); setPage(1); }}
            className="px-3 py-2 border border-gray-200 rounded-lg text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="">Semua Program Studi</option>
            {existingProdi.map((p) => (
              <option key={p} value={p}>
                {p}
              </option>
            ))}
          </select>

          {/* Filter Kelas */}
          <select
            value={kelasFilter}
            onChange={(e) => { setKelasFilter(e.target.value); setPage(1); }}
            className="px-3 py-2 border border-gray-200 rounded-lg text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="">Semua Kelas</option>
            {existingKelas.map((k) => (
              <option key={k} value={k}>
                Kelas {k}
              </option>
            ))}
          </select>

          {/* Page Size */}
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

        <div className="flex items-center gap-2">
          <button
            onClick={exportCSV}
            disabled={exporting || !selectedUjian}
            className="flex items-center gap-1.5 px-3 py-2 text-sm bg-white border border-gray-200 text-gray-700 rounded-lg hover:bg-gray-50 disabled:opacity-40 font-medium transition-colors"
            title={!selectedUjian ? "Pilih ujian terlebih dahulu untuk export" : "Download data mentah CSV"}
          >
            <FileText size={14} className="text-gray-500" />
            {exporting ? "Mengexport..." : "Export CSV"}
          </button>

          <button
            onClick={exportExcel}
            disabled={exportingExcel || !selectedUjian}
            className="flex items-center gap-1.5 px-3 py-2 text-sm bg-emerald-700 text-white border border-emerald-800 rounded-lg hover:bg-emerald-800 disabled:opacity-40 font-medium shadow-sm transition-colors"
            title={!selectedUjian ? "Pilih ujian terlebih dahulu untuk export" : "Download Rekap Nilai Akademik (.xlsx)"}
          >
            <FileSpreadsheet size={14} />
            {exportingExcel ? "Mengexport..." : "Export Excel (.xlsx)"}
          </button>
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden shadow-sm">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-gray-100 bg-gray-50">
              {/* NIM / Nama */}
              <th
                onClick={() => handleSort("nama")}
                className="px-4 py-3 text-left font-semibold text-gray-500 text-xs cursor-pointer hover:bg-gray-100 transition-colors select-none whitespace-nowrap"
              >
                <div className="flex items-center gap-1">
                  <span>NIM / Nama</span>
                  {sortBy === "nama" || sortBy === "nim" ? (
                    sortOrder === "asc" ? "▲" : "▼"
                  ) : (
                    <span className="text-gray-300">↕</span>
                  )}
                </div>
              </th>

              {/* Ujian */}
              <th
                onClick={() => handleSort("ujian")}
                className="px-4 py-3 text-left font-semibold text-gray-500 text-xs cursor-pointer hover:bg-gray-100 transition-colors select-none whitespace-nowrap"
              >
                <div className="flex items-center gap-1">
                  <span>Ujian</span>
                  {sortBy === "ujian" ? (
                    sortOrder === "asc" ? "▲" : "▼"
                  ) : (
                    <span className="text-gray-300">↕</span>
                  )}
                </div>
              </th>

              {/* Total Skor */}
              <th
                onClick={() => handleSort("total_skor")}
                className="px-4 py-3 text-left font-semibold text-gray-500 text-xs cursor-pointer hover:bg-gray-100 transition-colors select-none whitespace-nowrap"
              >
                <div className="flex items-center gap-1">
                  <span>Total Skor</span>
                  {sortBy === "total_skor" ? (
                    sortOrder === "asc" ? "▲" : "▼"
                  ) : (
                    <span className="text-gray-300">↕</span>
                  )}
                </div>
              </th>

              {/* Predikat */}
              <th
                onClick={() => handleSort("predikat")}
                className="px-4 py-3 text-left font-semibold text-gray-500 text-xs cursor-pointer hover:bg-gray-100 transition-colors select-none whitespace-nowrap"
              >
                <div className="flex items-center gap-1">
                  <span>Predikat</span>
                  {sortBy === "predikat" ? (
                    sortOrder === "asc" ? "▲" : "▼"
                  ) : (
                    <span className="text-gray-300">↕</span>
                  )}
                </div>
              </th>

              <th className="px-4 py-3 text-left font-semibold text-gray-500 text-xs select-none">Status</th>
              <th className="px-4 py-3 text-left font-semibold text-gray-500 text-xs select-none">Email</th>
              <th className="px-4 py-3 text-left font-semibold text-gray-500 text-xs select-none">Aksi</th>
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
                      <p className="font-mono font-semibold text-xs text-gray-500">{h.nim as string}</p>
                      <p className="font-semibold text-gray-900">{h.nama_mahasiswa as string}</p>
                    </td>
                    <td className="px-4 py-3">
                      <p className="text-gray-700 truncate max-w-[140px] font-medium">{h.nama_ujian as string}</p>
                    </td>
                    <td className="px-4 py-3">
                      <span className="font-black text-gray-900">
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
                        <span className="text-xs px-2.5 py-1 bg-yellow-50 text-yellow-700 rounded-full font-semibold border border-yellow-100">
                          Sementara
                        </span>
                      ) : (
                        <span className="text-xs px-2.5 py-1 bg-emerald-50 text-emerald-700 rounded-full font-semibold border border-emerald-100">
                          Final
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <span className={`text-xs font-semibold ${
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
                        className="inline-flex items-center gap-1 text-xs text-blue-600 hover:text-blue-700 font-bold"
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
                className="px-3 py-1.5 text-xs bg-white border border-gray-200 rounded-lg disabled:opacity-40 hover:bg-gray-50 transition-colors"
              >
                ← Prev
              </button>
              <button
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                disabled={page === totalPages}
                className="px-3 py-1.5 text-xs bg-white border border-gray-200 rounded-lg disabled:opacity-40 hover:bg-gray-50 transition-colors"
              >
                Next →
              </button>
            </div>
          </div>
        )}
      </div>

      <ConfirmModal
        isOpen={!!alertMessage}
        onClose={() => setAlertMessage("")}
        onConfirm={() => setAlertMessage("")}
        title="Pemberitahuan Export"
        description={alertMessage}
        confirmText="Mengerti"
        hideCancel
        variant="warning"
        icon="warning"
      />
    </DashboardLayout>
  );
}

export default function HasilPage() {
  return (
    <Suspense
      fallback={
        <DashboardLayout title="Hasil Penilaian" subtitle="Memuat hasil penilaian...">
          <div className="h-64 bg-white rounded-xl border border-gray-200 animate-pulse" />
        </DashboardLayout>
      }
    >
      <HasilContent />
    </Suspense>
  );
}
