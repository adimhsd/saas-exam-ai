// app/dashboard/ujian/[id]/page.tsx — Halaman Detail Ujian
"use client";
import { useState, useEffect, useCallback } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { ConfirmModal } from "@/components/ui/ConfirmModal";
import { ujianAPI, mahasiswaAPI } from "@/lib/api";
import {
  ArrowLeft,
  CheckCircle,
  Copy,
  BookOpen,
  Clock,
  Users,
  Tag,
  Zap,
  XCircle,
  Edit3,
  ClipboardList,
  Pencil,
  Check,
  X,
  Lock,
  Unlock,
  QrCode,
} from "lucide-react";
import { QRCodeModal } from "@/components/ujian/QRCodeModal";

interface Soal {
  id: number;
  nomor: number;
  pertanyaan: string;
  bobot: number;
  kunci_jawaban?: string;
  rubrik?: string;
  keyword_penting?: string[];
}

interface Ujian {
  id: number;
  nama: string;
  nama_mk: string;
  kelas?: string;
  status: string;
  upload_url_token: string;
  batas_upload_mulai?: string;
  batas_upload_selesai?: string;
  created_at: string;
}

const STATUS_CONFIG: Record<string, { label: string; color: string; icon: React.ReactNode }> = {
  DRAFT: {
    label: "Draft",
    color: "bg-gray-100 text-gray-600 border-gray-200",
    icon: <Edit3 size={13} />,
  },
  AKTIF: {
    label: "Aktif",
    color: "bg-emerald-100 text-emerald-700 border-emerald-200",
    icon: <CheckCircle size={13} />,
  },
  SELESAI: {
    label: "Selesai",
    color: "bg-blue-100 text-blue-700 border-blue-200",
    icon: <ClipboardList size={13} />,
  },
  DITUTUP: {
    label: "Ditutup",
    color: "bg-red-100 text-red-600 border-red-200",
    icon: <XCircle size={13} />,
  },
};

function toLocalDatetimeInput(isoStr?: string): string {
  if (!isoStr) return "";
  const d = new Date(isoStr);
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

function formatDateTime(dt?: string) {
  if (!dt) return "—";
  return new Date(dt).toLocaleString("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export default function UjianDetailPage() {
  const params = useParams();
  const router = useRouter();
  const id = Number(params.id);

  const [ujian, setUjian] = useState<Ujian | null>(null);
  const [soalList, setSoalList] = useState<Soal[]>([]);
  const [loading, setLoading] = useState(true);
  const [activating, setActivating] = useState(false);
  const [statusChanging, setStatusChanging] = useState(false);
  const [showStatusModal, setShowStatusModal] = useState(false);
  const [showQRModal, setShowQRModal] = useState(false);
  const [error, setError] = useState("");


  // ── Edit Kelas — multi-select state ──
  const [editingKelas, setEditingKelas] = useState(false);
  const [kelasList, setKelasList] = useState<string[]>([]);   // dari mahasiswa
  const [selectedKelas, setSelectedKelas] = useState<string[]>([]);
  const [kelasInput, setKelasInput] = useState("");

  // ── Edit Batas Waktu state ──
  const [editingBatas, setEditingBatas] = useState(false);
  const [batasVal, setBatasVal] = useState("");

  // ── Edit Nama Ujian state ──
  const [editingNama, setEditingNama] = useState(false);
  const [namaVal, setNamaVal] = useState("");

  const [saving, setSaving] = useState(false);
  const [saveMsg, setSaveMsg] = useState("");

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const [ujianRes, soalRes] = await Promise.all([
        ujianAPI.getById(id),
        ujianAPI.getSoal(id),
      ]);
      const data = ujianRes.data as Ujian;
      setUjian(data);
      // Inisialisasi selectedKelas dari nilai kelas yang tersimpan (split by ", ")
      setSelectedKelas(
        data.kelas
          ? data.kelas.split(",").map((k) => k.trim()).filter(Boolean)
          : []
      );
      setBatasVal(toLocalDatetimeInput(data.batas_upload_selesai));
      setNamaVal(data.nama);
      setSoalList((soalRes.data as Soal[]) || []);
    } catch {
      setError("Gagal memuat data ujian. Ujian mungkin tidak ditemukan.");
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => { fetchData(); }, [fetchData]);

  // Ambil daftar kelas dari mahasiswa saat mode edit kelas dibuka
  useEffect(() => {
    if (editingKelas && kelasList.length === 0) {
      mahasiswaAPI.kelasList()
        .then((res) => setKelasList(res.data || []))
        .catch(() => {});
    }
  }, [editingKelas, kelasList.length]);



  const handleActivate = async () => {
    if (!ujian) return;
    setActivating(true);
    setError("");
    try {
      await ujianAPI.activate(ujian.id);
      setShowStatusModal(false);
      await fetchData();
      setSaveMsg("✅ Sesi ujian berhasil diaktifkan");
      setTimeout(() => setSaveMsg(""), 3000);
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { detail?: string } } })?.response?.data?.detail ||
        "Gagal mengaktifkan ujian. Pastikan semua soal, rubrik, dan mahasiswa sudah lengkap.";
      setError(msg);
      setShowStatusModal(false);
    } finally {
      setActivating(false);
    }
  };

  const toggleStatus = async () => {
    if (!ujian) return;
    const newStatus = ujian.status === "AKTIF" ? "DITUTUP" : "AKTIF";

    setStatusChanging(true);
    setError("");
    try {
      if (newStatus === "AKTIF") {
        await ujianAPI.activate(ujian.id);
      } else {
        await ujianAPI.update(ujian.id, { status: "DITUTUP" });
      }
      setShowStatusModal(false);
      await fetchData();
      setSaveMsg(`✅ Status ujian berhasil diubah menjadi ${newStatus === "AKTIF" ? "Aktif" : "Ditutup"}`);
      setTimeout(() => setSaveMsg(""), 3000);
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { detail?: string } } })?.response?.data?.detail ||
        "Gagal mengubah status ujian.";
      setError(msg);
      setShowStatusModal(false);
    } finally {
      setStatusChanging(false);
    }
  };

  // ── Toggle pilihan kelas ──
  const toggleKelas = (k: string) => {
    setSelectedKelas((prev) =>
      prev.includes(k) ? prev.filter((x) => x !== k) : [...prev, k]
    );
  };

  // ── Tambah kelas manual ──
  const addManualKelas = () => {
    const trimmed = kelasInput.trim();
    if (trimmed && !selectedKelas.includes(trimmed)) {
      setSelectedKelas((prev) => [...prev, trimmed]);
    }
    setKelasInput("");
  };

  // ── Simpan perubahan kelas ──
  const saveKelas = async () => {
    if (!ujian) return;
    if (selectedKelas.length === 0) {
      setSaveMsg("❌ Kelas wajib diisi");
      setTimeout(() => setSaveMsg(""), 3000);
      return;
    }
    setSaving(true);
    setSaveMsg("");
    try {
      await ujianAPI.update(ujian.id, {
        kelas: selectedKelas.join(", "),
      });
      await fetchData();
      setEditingKelas(false);
      setSaveMsg("✅ Kelas berhasil disimpan");
      setTimeout(() => setSaveMsg(""), 3000);
    } catch {
      setSaveMsg("❌ Gagal menyimpan kelas");
      setTimeout(() => setSaveMsg(""), 3000);
    } finally {
      setSaving(false);
    }
  };

  const cancelEditKelas = () => {
    // Reset ke nilai dari server
    setSelectedKelas(
      ujian?.kelas
        ? ujian.kelas.split(",").map((k) => k.trim()).filter(Boolean)
        : []
    );
    setKelasInput("");
    setEditingKelas(false);
  };

  // ── Simpan perubahan batas waktu ──
  const saveBatas = async () => {
    if (!ujian) return;
    setSaving(true);
    setSaveMsg("");
    try {
      await ujianAPI.update(ujian.id, {
        batas_upload_selesai: batasVal ? new Date(batasVal).toISOString() : null,
      });
      await fetchData();
      setEditingBatas(false);
      setSaveMsg("✅ Batas waktu berhasil disimpan");
      setTimeout(() => setSaveMsg(""), 3000);
    } catch {
      setSaveMsg("❌ Gagal menyimpan batas waktu");
      setTimeout(() => setSaveMsg(""), 3000);
    } finally {
      setSaving(false);
    }
  };

  const cancelEditBatas = () => {
    setBatasVal(toLocalDatetimeInput(ujian?.batas_upload_selesai));
    setEditingBatas(false);
  };

  // ── Simpan perubahan nama ujian ──
  const saveNama = async () => {
    if (!ujian) return;
    const trimmed = namaVal.trim();
    if (!trimmed) {
      setSaveMsg("❌ Nama ujian tidak boleh kosong");
      setTimeout(() => setSaveMsg(""), 3000);
      return;
    }
    setSaving(true);
    setSaveMsg("");
    try {
      await ujianAPI.update(ujian.id, {
        nama: trimmed,
      });
      await fetchData();
      setEditingNama(false);
      setSaveMsg("✅ Nama ujian berhasil disimpan");
      setTimeout(() => setSaveMsg(""), 3000);
    } catch {
      setSaveMsg("❌ Gagal menyimpan nama ujian");
      setTimeout(() => setSaveMsg(""), 3000);
    } finally {
      setSaving(false);
    }
  };

  const cancelEditNama = () => {
    setNamaVal(ujian?.nama || "");
    setEditingNama(false);
  };

  const totalBobot = soalList.reduce((sum, s) => sum + s.bobot, 0);

  if (loading) {
    return (
      <DashboardLayout title="Detail Ujian">
        <div className="max-w-3xl animate-pulse space-y-4">
          <div className="h-8 bg-gray-100 rounded w-1/2" />
          <div className="h-40 bg-gray-100 rounded-xl" />
          <div className="h-64 bg-gray-100 rounded-xl" />
        </div>
      </DashboardLayout>
    );
  }

  if (error && !ujian) {
    return (
      <DashboardLayout title="Detail Ujian">
        <div className="max-w-3xl">
          <button
            onClick={() => router.back()}
            className="inline-flex items-center gap-1.5 text-sm text-gray-500 hover:text-gray-800 mb-5"
          >
            <ArrowLeft size={14} /> Kembali
          </button>
          <div className="bg-red-50 border border-red-200 rounded-xl p-8 text-center">
            <XCircle size={40} className="text-red-300 mx-auto mb-3" />
            <p className="font-semibold text-red-700 mb-1">Ujian tidak ditemukan</p>
            <p className="text-sm text-red-500">{error}</p>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  if (!ujian) return null;

  const statusCfg = STATUS_CONFIG[ujian.status] || STATUS_CONFIG.DRAFT;

  return (
    <DashboardLayout title="Detail Ujian">
      <button
        onClick={() => router.back()}
        className="inline-flex items-center gap-1.5 text-sm text-gray-500 hover:text-gray-800 mb-5"
      >
        <ArrowLeft size={14} /> Kembali ke Daftar Ujian
      </button>

      <div className="max-w-3xl space-y-5">
        {/* Error banner */}
        {error && (
          <div className="px-4 py-3 bg-red-50 border border-red-200 rounded-lg text-sm text-red-600 flex items-start gap-2">
            <XCircle size={16} className="mt-0.5 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* Save feedback */}
        {saveMsg && (
          <div className={`px-4 py-3 rounded-lg text-sm font-medium ${saveMsg.startsWith("✅") ? "bg-emerald-50 text-emerald-700 border border-emerald-200" : "bg-red-50 text-red-600 border border-red-200"}`}>
            {saveMsg}
          </div>
        )}

        {/* ── Info Card ── */}
        <div className="bg-white rounded-xl border border-gray-200 p-6">
          <div className="flex items-start justify-between gap-4 mb-5">
            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between mb-1">
                <p className="text-xs text-gray-400">Nama Ujian</p>
                {!editingNama && (
                  <button
                    onClick={() => setEditingNama(true)}
                    className="inline-flex items-center gap-1 text-xs text-blue-500 hover:text-blue-700 font-medium"
                  >
                    <Pencil size={11} /> Edit Nama
                  </button>
                )}
              </div>
              {editingNama ? (
                <div className="flex items-center gap-2 mb-2">
                  <input
                    type="text"
                    value={namaVal}
                    onChange={(e) => setNamaVal(e.target.value)}
                    className="flex-1 px-3 py-1.5 border border-blue-300 rounded-lg text-sm font-medium text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
                    autoFocus
                  />
                  <button
                    onClick={saveNama}
                    disabled={saving}
                    className="p-1.5 bg-emerald-500 text-white rounded-lg hover:bg-emerald-600 disabled:opacity-50"
                    title="Simpan"
                  >
                    <Check size={14} />
                  </button>
                  <button
                    onClick={cancelEditNama}
                    className="p-1.5 bg-gray-100 text-gray-500 rounded-lg hover:bg-gray-200"
                    title="Batal"
                  >
                    <X size={14} />
                  </button>
                </div>
              ) : (
                <h1 className="text-xl font-bold text-gray-900 leading-tight mb-1">{ujian.nama}</h1>
              )}
              <p className="text-sm text-gray-500">{ujian.nama_mk}</p>
            </div>
            <span className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-full border shrink-0 ${statusCfg.color}`}>
              {statusCfg.icon}
              {statusCfg.label}
            </span>
          </div>

          <div className="space-y-5">
            {/* ── Kelas (multi-select editable) ── */}
            <div className="flex items-start gap-3">
              <Tag size={15} className="text-gray-400 shrink-0 mt-1" />
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between mb-1">
                  <p className="text-xs text-gray-400">Kelas</p>
                  {!editingKelas && (
                    <button
                      onClick={() => setEditingKelas(true)}
                      className="inline-flex items-center gap-1 text-xs text-blue-500 hover:text-blue-700 font-medium"
                    >
                      <Pencil size={11} /> Edit
                    </button>
                  )}
                </div>

                {editingKelas ? (
                  /* ── Panel edit multi-select kelas ── */
                  <div className="border border-blue-200 rounded-xl p-4 bg-blue-50/30 space-y-3">
                    <p className="text-xs font-medium text-gray-600">
                      Kelas *
                    </p>

                    {/* Chip kelas terpilih */}
                    {selectedKelas.length > 0 && (
                      <div className="flex flex-wrap gap-1.5 p-2.5 bg-blue-50 rounded-lg border border-blue-100">
                        {selectedKelas.map((k) => (
                          <span
                            key={k}
                            className="inline-flex items-center gap-1 px-2.5 py-1 bg-blue-600 text-white text-xs font-medium rounded-full"
                          >
                            {k}
                            <button
                              type="button"
                              onClick={() => toggleKelas(k)}
                              className="hover:opacity-70"
                            >
                              <X size={10} />
                            </button>
                          </span>
                        ))}
                      </div>
                    )}

                    {/* Daftar kelas dari mahasiswa */}
                    {kelasList.length > 0 ? (
                      <div>
                        <p className="text-xs text-gray-400 mb-1.5">Kelas dari data mahasiswa:</p>
                        <div className="flex flex-wrap gap-1.5">
                          {kelasList.map((k) => (
                            <button
                              key={k}
                              type="button"
                              onClick={() => toggleKelas(k)}
                              className={`px-3 py-1.5 rounded-full text-xs border font-medium transition-all ${
                                selectedKelas.includes(k)
                                  ? "bg-blue-600 text-white border-blue-600 shadow-sm"
                                  : "bg-white text-gray-600 border-gray-300 hover:border-blue-400 hover:text-blue-600 hover:bg-blue-50"
                              }`}
                            >
                              {selectedKelas.includes(k) ? "✓ " : ""}{k}
                            </button>
                          ))}
                        </div>
                      </div>
                    ) : (
                      <p className="text-xs text-amber-600 bg-amber-50 border border-amber-200 rounded-lg px-3 py-2">
                        ⚠ Belum ada data kelas dari mahasiswa. Harap import data mahasiswa terlebih dahulu di menu Mahasiswa.
                      </p>
                    )}

                    {/* Tombol simpan/batal */}
                    <div className="flex gap-2 pt-1">
                      <button
                        onClick={saveKelas}
                        disabled={saving}
                        className="inline-flex items-center gap-1.5 px-4 py-2 text-sm bg-emerald-600 text-white rounded-lg hover:bg-emerald-500 font-medium disabled:opacity-50"
                      >
                        <Check size={13} />
                        {saving ? "Menyimpan..." : "Simpan Kelas"}
                      </button>
                      <button
                        onClick={cancelEditKelas}
                        className="px-4 py-2 text-sm bg-gray-100 text-gray-600 rounded-lg hover:bg-gray-200"
                      >
                        Batal
                      </button>
                    </div>
                  </div>
                ) : (
                  /* Tampilan read-only kelas */
                  <div>
                    {ujian.kelas ? (
                      <div className="flex flex-wrap gap-1.5">
                        {ujian.kelas.split(",").map((k) => k.trim()).filter(Boolean).map((k) => (
                          <span
                            key={k}
                            className="px-2.5 py-1 bg-blue-100 text-blue-800 text-xs font-medium rounded-full"
                          >
                            {k}
                          </span>
                        ))}
                      </div>
                    ) : (
                      <p className="text-sm text-gray-400 italic">Belum diatur</p>
                    )}
                  </div>
                )}
              </div>
            </div>

            {/* ── Batas Waktu (inline editable) ── */}
            <div className="flex items-start gap-3">
              <Clock size={15} className="text-gray-400 shrink-0 mt-0.5" />
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between mb-1">
                  <p className="text-xs text-gray-400">Batas Waktu Upload</p>
                  {!editingBatas && (
                    <button
                      onClick={() => setEditingBatas(true)}
                      className="inline-flex items-center gap-1 text-xs text-blue-500 hover:text-blue-700 font-medium"
                    >
                      <Pencil size={11} /> Edit
                    </button>
                  )}
                </div>
                {editingBatas ? (
                  <div className="flex items-center gap-2">
                    <input
                      type="datetime-local"
                      value={batasVal}
                      onChange={(e) => setBatasVal(e.target.value)}
                      className="flex-1 px-3 py-1.5 border border-blue-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                      autoFocus
                    />
                    <button
                      onClick={saveBatas}
                      disabled={saving}
                      className="p-1.5 bg-emerald-500 text-white rounded-lg hover:bg-emerald-600 disabled:opacity-50"
                      title="Simpan"
                    >
                      <Check size={14} />
                    </button>
                    <button
                      onClick={cancelEditBatas}
                      className="p-1.5 bg-gray-100 text-gray-500 rounded-lg hover:bg-gray-200"
                      title="Batal"
                    >
                      <X size={14} />
                    </button>
                  </div>
                ) : (
                  <p className="text-sm font-medium text-gray-700">
                    {formatDateTime(ujian.batas_upload_selesai)}
                  </p>
                )}
              </div>
            </div>

            {/* Jumlah soal — read only */}
            <div className="flex items-center gap-3">
              <BookOpen size={15} className="text-gray-400 shrink-0" />
              <div>
                <p className="text-xs text-gray-400 mb-1">Jumlah Soal</p>
                <p className="text-sm font-medium text-gray-700">
                  {soalList.length} soal
                  <span className={`ml-1.5 text-xs font-semibold ${totalBobot === 100 ? "text-emerald-600" : "text-red-500"}`}>
                    ({totalBobot}%)
                  </span>
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* ── Aksi ── */}
        <div className="flex flex-wrap gap-3">
          <button
            onClick={() => setShowQRModal(true)}
            className="inline-flex items-center gap-2 px-4 py-2.5 bg-blue-50 border border-blue-200 text-blue-700 text-sm rounded-lg hover:bg-blue-100 font-bold shadow-2xs transition-colors"
            title="Buka QR Code & Mode Proyektor Kelas"
          >
            <QrCode size={15} />
            QR Code &amp; Mode Proyektor
          </button>

          <Link
            href={`/dashboard/ujian/${ujian.id}/soal`}
            className="inline-flex items-center gap-2 px-4 py-2.5 bg-blue-600 text-white text-sm rounded-lg hover:bg-blue-500 font-medium"
          >
            <Edit3 size={14} />
            Kelola Soal
          </Link>

          {ujian.status === "AKTIF" && (
            <button
              onClick={() => setShowStatusModal(true)}
              disabled={statusChanging}
              className="inline-flex items-center gap-2 px-4 py-2.5 bg-red-50 border border-red-200 text-red-600 text-sm rounded-lg hover:bg-red-100 font-medium disabled:opacity-50 transition-colors"
            >
              <Lock size={14} />
              {statusChanging ? "Menutup..." : "Tutup Sementara"}
            </button>
          )}

          {ujian.status === "DITUTUP" && (
            <button
              onClick={() => setShowStatusModal(true)}
              disabled={statusChanging}
              className="inline-flex items-center gap-2 px-4 py-2.5 bg-emerald-600 text-white text-sm rounded-lg hover:bg-emerald-500 font-medium disabled:opacity-50 transition-colors"
            >
              <Unlock size={14} />
              {statusChanging ? "Mengaktifkan..." : "Aktifkan Kembali"}
            </button>
          )}

          {ujian.status === "DRAFT" && (
            <button
              onClick={() => setShowStatusModal(true)}
              disabled={activating}
              className="inline-flex items-center gap-2 px-4 py-2.5 bg-emerald-600 text-white text-sm rounded-lg hover:bg-emerald-500 font-medium disabled:opacity-50"
            >
              <Zap size={14} />
              {activating ? "Mengaktifkan..." : "Aktifkan Ujian"}
            </button>
          )}

          <Link
            href={`/dashboard/hasil?ujian_id=${ujian.id}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-4 py-2.5 bg-white border border-gray-200 text-gray-700 text-sm rounded-lg hover:bg-gray-50 font-medium"
          >
            <Users size={14} />
            Lihat Hasil
          </Link>
        </div>



        {/* ── Daftar Soal ── */}
        <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
            <h2 className="font-semibold text-gray-900 text-sm flex items-center gap-2">
              <BookOpen size={15} className="text-blue-500" />
              Daftar Soal ({soalList.length})
            </h2>
            {totalBobot !== 100 && soalList.length > 0 && (
              <span className="text-xs text-red-500 font-medium">
                Total bobot: {totalBobot}% (harus 100%)
              </span>
            )}
            {totalBobot === 100 && (
              <span className="text-xs text-emerald-600 font-medium flex items-center gap-1">
                <CheckCircle size={12} /> Total bobot 100%
              </span>
            )}
          </div>

          {soalList.length === 0 ? (
            <div className="px-6 py-12 text-center">
              <BookOpen size={36} className="text-gray-200 mx-auto mb-3" />
              <p className="text-sm text-gray-400 mb-3">Belum ada soal untuk ujian ini.</p>
              <Link
                href={`/dashboard/ujian/${ujian.id}/soal`}
                className="inline-flex items-center gap-1.5 px-4 py-2 bg-blue-600 text-white text-sm rounded-lg hover:bg-blue-500 font-medium"
              >
                <Edit3 size={13} />
                Input Soal Sekarang
              </Link>
            </div>
          ) : (
            <div className="divide-y divide-gray-50">
              {soalList.map((soal) => (
                <div key={soal.id} className="px-6 py-5">
                  <div className="flex items-start gap-4">
                    <div className="w-8 h-8 rounded-full bg-blue-100 text-blue-700 text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">
                      {soal.nomor}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm text-gray-800 font-medium leading-relaxed mb-3">
                        {soal.pertanyaan}
                      </p>
                      <div className="flex flex-wrap gap-x-6 gap-y-2 text-xs">
                        <span className="inline-flex items-center gap-1 text-blue-600 font-semibold">
                          <Tag size={11} />
                          Bobot: {soal.bobot}%
                        </span>
                        {soal.kunci_jawaban && (
                          <details className="cursor-pointer">
                            <summary className="text-gray-400 hover:text-gray-600 list-none flex items-center gap-1">
                              <CheckCircle size={11} />
                              Kunci Jawaban
                            </summary>
                            <p className="mt-1.5 text-gray-600 text-xs leading-relaxed bg-gray-50 rounded-lg p-2.5 max-w-lg whitespace-pre-line">
                              {soal.kunci_jawaban}
                            </p>
                          </details>
                        )}
                        {soal.rubrik && (
                          <details className="cursor-pointer">
                            <summary className="text-gray-400 hover:text-gray-600 list-none flex items-center gap-1">
                              <ClipboardList size={11} />
                              Rubrik
                            </summary>
                            <p className="mt-1.5 text-gray-600 text-xs leading-relaxed bg-gray-50 rounded-lg p-2.5 max-w-lg whitespace-pre-line">
                              {soal.rubrik}
                            </p>
                          </details>
                        )}
                      </div>
                      {soal.keyword_penting && soal.keyword_penting.length > 0 && (
                        <div className="mt-2 flex flex-wrap gap-1">
                          {soal.keyword_penting.map((kw, i) => (
                            <span
                              key={i}
                              className="px-2 py-0.5 bg-amber-50 text-amber-700 border border-amber-200 text-xs rounded-full"
                            >
                              {kw}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <QRCodeModal
        ujian={ujian}
        isOpen={showQRModal}
        onClose={() => setShowQRModal(false)}
      />

      <ConfirmModal
        isOpen={showStatusModal}
        onClose={() => setShowStatusModal(false)}
        onConfirm={ujian.status === "DRAFT" ? handleActivate : toggleStatus}
        title={
          ujian.status === "AKTIF"
            ? "Tutup Ujian Sementara?"
            : ujian.status === "DITUTUP"
            ? "Aktifkan Kembali Ujian?"
            : "Aktifkan Sesi Ujian?"
        }
        description={
          ujian.status === "AKTIF" ? (
            <>
              Ujian <strong className="text-gray-800">{ujian.nama}</strong> akan ditutup sementara. Mahasiswa tidak akan dapat mengakses form upload selama status ditutup.
            </>
          ) : ujian.status === "DITUTUP" ? (
            <>
              Form upload untuk ujian <strong className="text-gray-800">{ujian.nama}</strong> akan dibuka kembali dan dapat diakses oleh mahasiswa.
            </>
          ) : (
            <>
              Ujian <strong className="text-gray-800">{ujian.nama}</strong> akan diaktifkan sekarang. Pastikan seluruh butir soal, rubrik penilaian, dan batas waktu sudah lengkap.
            </>
          )
        }
        confirmText={
          ujian.status === "AKTIF"
            ? "Ya, Tutup Ujian"
            : ujian.status === "DITUTUP"
            ? "Ya, Buka Kembali"
            : "Ya, Aktifkan Ujian"
        }
        cancelText="Batal"
        variant={
          ujian.status === "AKTIF"
            ? "danger"
            : ujian.status === "DITUTUP"
            ? "success"
            : "primary"
        }
        icon={
          ujian.status === "AKTIF"
            ? "lock"
            : ujian.status === "DITUTUP"
            ? "unlock"
            : "zap"
        }
        loading={activating || statusChanging}
        loadingText="Memproses..."
      />
    </DashboardLayout>
  );
}
