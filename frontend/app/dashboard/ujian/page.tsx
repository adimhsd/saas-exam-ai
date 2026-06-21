// app/dashboard/ujian/page.tsx — Daftar Ujian
"use client";
import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { ujianAPI } from "@/lib/api";
import { formatDate } from "@/lib/utils";
import { Plus, ClipboardList, CheckCircle, Trash2, AlertTriangle } from "lucide-react";

interface UjianItem {
  id: number;
  nama: string;
  nama_mk: string;
  kelas?: string;
  status: string;
  upload_url_token: string;
  batas_waktu?: string;
}

export default function UjianPage() {
  const [ujianList, setUjianList] = useState<UjianItem[]>([]);
  const [loading, setLoading] = useState(true);

  // State untuk konfirmasi hapus
  const [deleteTarget, setDeleteTarget] = useState<UjianItem | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState("");

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const res = await ujianAPI.list();
      setUjianList((res.data as UjianItem[]) || []);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchData(); }, [fetchData]);



  const handleDeleteConfirm = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    setDeleteError("");
    try {
      await ujianAPI.delete(deleteTarget.id);
      setDeleteTarget(null);
      await fetchData();
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { detail?: string } } })?.response?.data?.detail ||
        "Gagal menghapus ujian.";
      setDeleteError(msg);
    } finally {
      setDeleting(false);
    }
  };

  const STATUS_COLOR: Record<string, string> = {
    AKTIF: "bg-emerald-100 text-emerald-700",
    DRAFT: "bg-gray-100 text-gray-600",
    SELESAI: "bg-blue-100 text-blue-700",
    DITUTUP: "bg-red-100 text-red-600",
  };

  return (
    <DashboardLayout
      title="Manajemen Ujian"
      subtitle={`${ujianList.length} ujian terdaftar`}
    >
      {/* ── Modal Konfirmasi Hapus ── */}
      {deleteTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-sm mx-4 p-6">
            <div className="flex items-start gap-4 mb-5">
              <div className="w-10 h-10 rounded-full bg-red-100 flex items-center justify-center shrink-0">
                <AlertTriangle size={20} className="text-red-500" />
              </div>
              <div>
                <h3 className="font-bold text-gray-900 mb-1">Hapus Ujian?</h3>
                <p className="text-sm text-gray-500 leading-relaxed">
                  Ujian{" "}
                  <span className="font-semibold text-gray-800">
                    &ldquo;{deleteTarget.nama}&rdquo;
                  </span>{" "}
                  akan dihapus permanen beserta semua soalnya. Tindakan ini tidak bisa dibatalkan.
                </p>
                {deleteError && (
                  <p className="mt-3 text-xs text-red-600 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
                    {deleteError}
                  </p>
                )}
              </div>
            </div>
            <div className="flex gap-3">
              <button
                onClick={() => { setDeleteTarget(null); setDeleteError(""); }}
                disabled={deleting}
                className="flex-1 py-2.5 text-sm font-medium text-gray-600 bg-gray-100 rounded-lg hover:bg-gray-200 disabled:opacity-50"
              >
                Batal
              </button>
              <button
                onClick={handleDeleteConfirm}
                disabled={deleting}
                className="flex-1 py-2.5 text-sm font-semibold text-white bg-red-500 rounded-lg hover:bg-red-600 disabled:opacity-50 flex items-center justify-center gap-2"
              >
                {deleting ? (
                  <span className="animate-pulse">Menghapus...</span>
                ) : (
                  <><Trash2 size={14} /> Ya, Hapus</>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Header action */}
      <div className="mb-5 flex justify-end">
        <Link
          href="/dashboard/ujian/buat"
          className="inline-flex items-center gap-2 px-4 py-2.5 bg-blue-600 text-white text-sm rounded-lg hover:bg-blue-500 font-medium shadow-sm shadow-blue-200"
        >
          <Plus size={16} />
          Buat Ujian Baru
        </Link>
      </div>

      {/* Cards grid */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="bg-white rounded-xl border border-gray-200 p-5 animate-pulse">
              <div className="h-4 bg-gray-100 rounded w-3/4 mb-3" />
              <div className="h-3 bg-gray-100 rounded w-1/2 mb-2" />
              <div className="h-3 bg-gray-100 rounded w-2/3" />
            </div>
          ))}
        </div>
      ) : ujianList.length === 0 ? (
        <div className="flex flex-col items-center justify-center h-64 text-gray-400">
          <ClipboardList size={48} className="mb-3 text-gray-200" />
          <p className="font-medium">Belum ada ujian</p>
          <p className="text-sm">Buat ujian baru untuk memulai</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {ujianList.map((u) => {
            const status = u.status || "DRAFT";
            return (
              <div
                key={u.id}
                className="bg-white rounded-xl border border-gray-200 p-5 hover:border-blue-200 hover:shadow-sm transition-all"
              >
                <div className="flex items-start justify-between mb-3">
                  <span
                    className={`text-xs px-2.5 py-1 rounded-full font-semibold ${STATUS_COLOR[status] || "bg-gray-100 text-gray-600"}`}
                  >
                    {status}
                  </span>
                  {!!u.batas_waktu && (
                    <span className="text-xs text-gray-400">
                      {formatDate(u.batas_waktu)}
                    </span>
                  )}
                </div>

                <h3 className="font-bold text-gray-900 mb-1 leading-tight">{u.nama}</h3>
                <p className="text-sm text-gray-500 mb-1">{u.nama_mk}</p>
                {!!u.kelas && (
                  <p className="text-xs text-gray-400">Kelas {u.kelas}</p>
                )}

                <div className="mt-3 pt-3 border-t border-gray-100 flex items-center gap-2 flex-wrap">
                  <Link
                    href={`/dashboard/ujian/${u.id}/soal`}
                    className="text-xs text-blue-600 hover:underline font-medium"
                  >
                    Kelola Soal
                  </Link>
                  <span className="text-gray-200">·</span>
                  <Link
                    href={`/dashboard/ujian/${u.id}`}
                    className="text-xs text-gray-500 hover:underline"
                  >
                    Detail
                  </Link>
                  <span className="text-gray-200">·</span>
                  {/* Tombol Hapus — hanya DRAFT */}
                  {status === "DRAFT" ? (
                    <button
                      onClick={() => { setDeleteTarget(u); setDeleteError(""); }}
                      className="flex items-center gap-1 text-xs text-red-400 hover:text-red-600 font-medium"
                      title="Hapus ujian"
                    >
                      <Trash2 size={11} /> Hapus
                    </button>
                  ) : (
                    <span className="text-xs text-gray-300 cursor-not-allowed" title="Hanya ujian DRAFT yang bisa dihapus">
                      Hapus
                    </span>
                  )}

                </div>
              </div>
            );
          })}
        </div>
      )}
    </DashboardLayout>
  );
}
