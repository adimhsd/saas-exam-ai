// app/dashboard/ujian/page.tsx — Manajemen Ujian & QR Code Kelas
"use client";

import { useState, useEffect, useCallback, useMemo } from "react";
import Link from "next/link";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { ConfirmModal } from "@/components/ui/ConfirmModal";
import { ujianAPI } from "@/lib/api";
import { formatDate } from "@/lib/utils";
import { QRCodeModal, UjianQRData } from "@/components/ujian/QRCodeModal";
import {
  Plus,
  ClipboardList,
  QrCode,
  Copy,
  Check,
  Lock,
  Unlock,
  Zap,
  Clock,
} from "lucide-react";

interface UjianItem {
  id: number;
  nama: string;
  nama_mk: string;
  kelas?: string;
  status: string;
  upload_url_token: string;
  batas_waktu?: string;
  batas_upload_selesai?: string;
}

export default function UjianPage() {
  const [ujianList, setUjianList] = useState<UjianItem[]>([]);
  const [statusFilter, setStatusFilter] = useState<string>("ALL");
  const [loading, setLoading] = useState(true);

  // State untuk QR Code Modal
  const [qrModalTarget, setQrModalTarget] = useState<UjianQRData | null>(null);

  // State untuk feedback salin link
  const [copiedId, setCopiedId] = useState<number | null>(null);

  // State untuk quick toggle status (pop-up konfirmasi seragam)
  const [toggleTarget, setToggleTarget] = useState<UjianItem | null>(null);
  const [statusChangingId, setStatusChangingId] = useState<number | null>(null);
  const [toggleError, setToggleError] = useState("");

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

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const filteredUjian = useMemo(() => {
    if (statusFilter === "ALL") return ujianList;
    return ujianList.filter((u) => u.status === statusFilter);
  }, [ujianList, statusFilter]);

  const countAktif = useMemo(
    () => ujianList.filter((u) => u.status === "AKTIF").length,
    [ujianList]
  );
  const countDraft = useMemo(
    () => ujianList.filter((u) => u.status === "DRAFT").length,
    [ujianList]
  );
  const countDitutup = useMemo(
    () => ujianList.filter((u) => u.status === "DITUTUP").length,
    [ujianList]
  );

  const handleCopyLink = (u: UjianItem) => {
    const origin = typeof window !== "undefined" ? window.location.origin : "";
    const url = `${origin}/upload`;
    navigator.clipboard.writeText(url);
    setCopiedId(u.id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleToggleStatus = (u: UjianItem) => {
    setToggleError("");
    setToggleTarget(u);
  };

  const handleToggleConfirm = async () => {
    if (!toggleTarget) return;
    setStatusChangingId(toggleTarget.id);
    setToggleError("");
    try {
      if (toggleTarget.status === "AKTIF") {
        await ujianAPI.update(toggleTarget.id, { status: "DITUTUP" });
      } else if (toggleTarget.status === "DITUTUP" || toggleTarget.status === "DRAFT") {
        await ujianAPI.activate(toggleTarget.id);
      }
      setToggleTarget(null);
      await fetchData();
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { detail?: string } } })?.response?.data
          ?.detail || "Gagal mengubah status ujian.";
      setToggleError(msg);
    } finally {
      setStatusChangingId(null);
    }
  };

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
        (err as { response?: { data?: { detail?: string } } })?.response?.data
          ?.detail || "Gagal menghapus ujian.";
      setDeleteError(msg);
    } finally {
      setDeleting(false);
    }
  };

  const STATUS_CONFIG: Record<
    string,
    { label: string; badge: string; pulse?: boolean }
  > = {
    AKTIF: {
      label: "Aktif",
      badge: "bg-emerald-50 text-emerald-700 border-emerald-200",
      pulse: true,
    },
    DRAFT: {
      label: "Draft",
      badge: "bg-gray-100 text-gray-600 border-gray-200",
    },
    SELESAI: {
      label: "Selesai",
      badge: "bg-blue-50 text-blue-700 border-blue-200",
    },
    DITUTUP: {
      label: "Ditutup",
      badge: "bg-red-50 text-red-700 border-red-200",
    },
  };

  return (
    <DashboardLayout
      title="Manajemen Ujian"
      subtitle={`${ujianList.length} sesi ujian terdaftar`}
    >
      {/* ── Modal Konfirmasi Aktifkan / Tutup / Buka Kembali Ujian ── */}
      <ConfirmModal
        isOpen={!!toggleTarget}
        onClose={() => {
          setToggleTarget(null);
          setToggleError("");
        }}
        onConfirm={handleToggleConfirm}
        title={
          toggleTarget?.status === "AKTIF"
            ? "Tutup Ujian Sementara?"
            : toggleTarget?.status === "DITUTUP"
            ? "Aktifkan Kembali Ujian?"
            : "Aktifkan Sesi Ujian?"
        }
        description={
          toggleTarget ? (
            toggleTarget.status === "AKTIF" ? (
              <>
                Ujian <strong className="text-gray-800">{toggleTarget.nama}</strong> akan ditutup sementara. Mahasiswa tidak akan dapat mengakses form upload selama status ditutup.
              </>
            ) : toggleTarget.status === "DITUTUP" ? (
              <>
                Form upload untuk ujian <strong className="text-gray-800">{toggleTarget.nama}</strong> akan dibuka kembali dan dapat diakses oleh mahasiswa.
              </>
            ) : (
              <>
                Ujian <strong className="text-gray-800">{toggleTarget.nama}</strong> akan diaktifkan sekarang. Pastikan butir soal, rubrik penilaian, dan batas waktu telah lengkap.
              </>
            )
          ) : null
        }
        confirmText={
          toggleTarget?.status === "AKTIF"
            ? "Ya, Tutup Ujian"
            : toggleTarget?.status === "DITUTUP"
            ? "Ya, Buka Kembali"
            : "Ya, Aktifkan Ujian"
        }
        cancelText="Batal"
        variant={
          toggleTarget?.status === "AKTIF"
            ? "danger"
            : toggleTarget?.status === "DITUTUP"
            ? "success"
            : "primary"
        }
        icon={
          toggleTarget?.status === "AKTIF"
            ? "lock"
            : toggleTarget?.status === "DITUTUP"
            ? "unlock"
            : "zap"
        }
        loading={statusChangingId === toggleTarget?.id}
        loadingText="Memproses..."
        errorText={toggleError}
      />

      {/* ── Modal Konfirmasi Hapus Ujian ── */}
      <ConfirmModal
        isOpen={!!deleteTarget}
        onClose={() => {
          setDeleteTarget(null);
          setDeleteError("");
        }}
        onConfirm={handleDeleteConfirm}
        title="Hapus Sesi Ujian?"
        description={
          deleteTarget ? (
            <>
              Ujian <strong className="text-gray-800">&ldquo;{deleteTarget.nama}&rdquo;</strong> akan dihapus secara permanen beserta seluruh butir soalnya. Tindakan ini tidak dapat dibatalkan.
            </>
          ) : null
        }
        confirmText="Ya, Hapus Ujian"
        cancelText="Batal"
        variant="danger"
        icon="trash"
        loading={deleting}
        loadingText="Menghapus..."
        errorText={deleteError}
      />

      {/* ── QR Code & Projector Modal ── */}
      <QRCodeModal
        ujian={qrModalTarget}
        isOpen={!!qrModalTarget}
        onClose={() => setQrModalTarget(null)}
      />

      {/* Top Bar: Filters & Actions */}
      <div className="mb-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
        {/* Filter Pills */}
        <div className="flex items-center gap-1.5 p-1 bg-gray-100 rounded-lg text-xs font-semibold">
          <button
            onClick={() => setStatusFilter("ALL")}
            className={`px-3 py-1.5 rounded-md transition-colors ${
              statusFilter === "ALL"
                ? "bg-white text-gray-900 shadow-2xs"
                : "text-gray-600 hover:text-gray-900"
            }`}
          >
            Semua ({ujianList.length})
          </button>
          <button
            onClick={() => setStatusFilter("AKTIF")}
            className={`px-3 py-1.5 rounded-md transition-colors ${
              statusFilter === "AKTIF"
                ? "bg-white text-emerald-700 shadow-2xs"
                : "text-gray-600 hover:text-emerald-700"
            }`}
          >
            Aktif ({countAktif})
          </button>
          <button
            onClick={() => setStatusFilter("DRAFT")}
            className={`px-3 py-1.5 rounded-md transition-colors ${
              statusFilter === "DRAFT"
                ? "bg-white text-gray-700 shadow-2xs"
                : "text-gray-600 hover:text-gray-800"
            }`}
          >
            Draft ({countDraft})
          </button>
          <button
            onClick={() => setStatusFilter("DITUTUP")}
            className={`px-3 py-1.5 rounded-md transition-colors ${
              statusFilter === "DITUTUP"
                ? "bg-white text-red-700 shadow-2xs"
                : "text-gray-600 hover:text-red-700"
            }`}
          >
            Ditutup ({countDitutup})
          </button>
        </div>

        <Link
          href="/dashboard/ujian/buat"
          className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 text-white text-sm rounded-lg hover:bg-blue-700 font-semibold shadow-2xs transition-colors shrink-0"
        >
          <Plus size={16} />
          Buat Ujian Baru
        </Link>
      </div>

      {/* Cards Grid */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {Array.from({ length: 6 }).map((_, i) => (
            <div
              key={i}
              className="bg-white rounded-xl border border-gray-200 p-5 animate-pulse"
            >
              <div className="h-4 bg-gray-100 rounded w-3/4 mb-3" />
              <div className="h-3 bg-gray-100 rounded w-1/2 mb-2" />
              <div className="h-3 bg-gray-100 rounded w-2/3" />
            </div>
          ))}
        </div>
      ) : filteredUjian.length === 0 ? (
        <div className="flex flex-col items-center justify-center h-64 text-gray-400 bg-white rounded-xl border border-gray-200 p-8">
          <ClipboardList size={44} className="mb-3 text-gray-300" />
          <p className="font-semibold text-gray-700 text-sm">
            {statusFilter === "ALL"
              ? "Belum ada sesi ujian"
              : `Tidak ada ujian berstatus "${statusFilter}"`}
          </p>
          <p className="text-xs text-gray-400 mt-0.5">
            Buat sesi ujian baru untuk memulai asesmen penilaian mahasiswa.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filteredUjian.map((u) => {
            const status = u.status || "DRAFT";
            const cfg = STATUS_CONFIG[status] || STATUS_CONFIG.DRAFT;
            const deadline = u.batas_upload_selesai || u.batas_waktu;
            const isToggling = statusChangingId === u.id;

            return (
              <div
                key={u.id}
                className="bg-white rounded-xl border border-gray-200 p-5 hover:border-gray-300 hover:shadow-xs transition-all flex flex-col justify-between"
              >
                <div>
                  {/* Card Header: Status & Quick Status Toggle */}
                  <div className="flex items-center justify-between mb-3">
                    <span
                      className={`inline-flex items-center gap-1.5 text-xs px-2.5 py-1 rounded-full font-bold border ${cfg.badge}`}
                    >
                      {cfg.pulse && (
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                      )}
                      {cfg.label}
                    </span>

                    {/* Quick Status Toggle Button */}
                    <div className="flex items-center gap-1">
                      {status === "AKTIF" && (
                        <button
                          onClick={() => handleToggleStatus(u)}
                          disabled={isToggling}
                          className="flex items-center gap-1 text-xs px-2.5 py-1 rounded-md text-red-600 bg-red-50 hover:bg-red-100 border border-red-200 font-semibold transition-colors disabled:opacity-50"
                          title="Tutup ujian sementara"
                        >
                          <Lock size={12} />
                          {isToggling ? "..." : "Tutup"}
                        </button>
                      )}
                      {status === "DITUTUP" && (
                        <button
                          onClick={() => handleToggleStatus(u)}
                          disabled={isToggling}
                          className="flex items-center gap-1 text-xs px-2.5 py-1 rounded-md text-emerald-700 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 font-semibold transition-colors disabled:opacity-50"
                          title="Buka kembali form upload"
                        >
                          <Unlock size={12} />
                          {isToggling ? "..." : "Buka"}
                        </button>
                      )}
                      {status === "DRAFT" && (
                        <button
                          onClick={() => handleToggleStatus(u)}
                          disabled={isToggling}
                          className="flex items-center gap-1 text-xs px-2.5 py-1 rounded-md text-blue-700 bg-blue-50 hover:bg-blue-100 border border-blue-200 font-semibold transition-colors disabled:opacity-50"
                          title="Aktifkan sesi ujian ini"
                        >
                          <Zap size={12} />
                          {isToggling ? "..." : "Aktifkan"}
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Title & Course */}
                  <h3 className="font-bold text-base text-gray-900 leading-tight mb-1">
                    {u.nama}
                  </h3>
                  <p className="text-xs text-gray-500 font-medium mb-2.5">
                    {u.nama_mk}
                  </p>

                  {/* Classes & Deadline Meta */}
                  <div className="space-y-1.5 mb-4 text-xs">
                    {u.kelas ? (
                      <div className="flex items-center gap-1 flex-wrap">
                        <span className="text-gray-400">Kelas:</span>
                        {u.kelas.split(",").map((k) => (
                          <span
                            key={k.trim()}
                            className="px-2 py-0.5 bg-slate-100 text-slate-700 rounded font-semibold text-2xs"
                          >
                            {k.trim()}
                          </span>
                        ))}
                      </div>
                    ) : (
                      <p className="text-gray-400 italic">Kelas belum diatur</p>
                    )}

                    {deadline && (
                      <div className="flex items-center gap-1.5 text-gray-500 font-mono">
                        <Clock size={12} className="text-gray-400" />
                        <span>Batas: {formatDate(deadline)}</span>
                      </div>
                    )}
                  </div>
                </div>

                {/* Card Footer: Quick Actions */}
                <div className="pt-3 border-t border-gray-100 space-y-2.5">
                  {/* Primary Tools: QR Code & Copy Link */}
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => setQrModalTarget(u)}
                      className="flex-1 flex items-center justify-center gap-1.5 px-3 py-1.5 bg-blue-50 hover:bg-blue-100 text-blue-700 border border-blue-200 rounded-lg text-xs font-bold transition-colors shadow-2xs"
                      title="Buka QR Code & Mode Proyektor Kelas"
                    >
                      <QrCode size={13} />
                      QR Code Kelas
                    </button>

                    <button
                      onClick={() => handleCopyLink(u)}
                      className="flex items-center justify-center gap-1 px-2.5 py-1.5 bg-gray-50 hover:bg-gray-100 text-gray-700 border border-gray-200 rounded-lg text-xs font-semibold transition-colors"
                      title="Salin link upload mahasiswa"
                    >
                      {copiedId === u.id ? (
                        <>
                          <Check size={13} className="text-emerald-600" />
                          <span className="text-emerald-600 font-bold">Tersalin</span>
                        </>
                      ) : (
                        <>
                          <Copy size={13} />
                          <span>Salin Link</span>
                        </>
                      )}
                    </button>
                  </div>

                  {/* Navigation Links */}
                  <div className="flex items-center justify-between text-xs text-gray-500 pt-1">
                    <div className="flex items-center gap-2">
                      <Link
                        href={`/dashboard/ujian/${u.id}/soal`}
                        className="text-blue-600 hover:text-blue-800 font-semibold"
                      >
                        Kelola Soal
                      </Link>
                      <span className="text-gray-300">&bull;</span>
                      <Link
                        href={`/dashboard/ujian/${u.id}`}
                        className="hover:text-gray-800 font-medium"
                      >
                        Detail
                      </Link>
                    </div>

                    {status === "DRAFT" ? (
                      <button
                        onClick={() => {
                          setDeleteTarget(u);
                          setDeleteError("");
                        }}
                        className="text-red-500 hover:text-red-700 font-medium"
                        title="Hapus ujian draft"
                      >
                        Hapus
                      </button>
                    ) : (
                      <Link
                        href={`/dashboard/hasil?ujian_id=${u.id}`}
                        className="text-gray-400 hover:text-gray-700 font-medium"
                      >
                        Hasil
                      </Link>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </DashboardLayout>
  );
}
