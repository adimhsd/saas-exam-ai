// app/dashboard/mahasiswa/page.tsx — Manajemen Mahasiswa + Import CSV
"use client";
import { useState, useEffect, useCallback, useRef } from "react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { ConfirmModal } from "@/components/ui/ConfirmModal";
import { mahasiswaAPI } from "@/lib/api";
import { downloadBlob } from "@/lib/utils";
import Papa from "papaparse";
import { Upload, Download, FileSpreadsheet, Search, Trash2, Plus, X, Edit } from "lucide-react";

interface Mahasiswa {
  id: number;
  nim: string;
  nama: string;
  email: string;
  kelas?: string;
  prodi?: string;
}

export default function MahasiswaPage() {
  const [mahasiswaList, setMahasiswaList] = useState<Mahasiswa[]>([]);
  const [search, setSearch] = useState("");
  const [kelasFilter, setKelasFilter] = useState("");
  const [prodiFilter, setProdiFilter] = useState("");
  const [page, setPage] = useState(1);
  const [size, setSize] = useState(20);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [csvPreview, setCsvPreview] = useState<Record<string, string>[] | null>(null);
  const [selectedImportFile, setSelectedImportFile] = useState<File | null>(null);
  const [importing, setImporting] = useState(false);
  const [showAddForm, setShowAddForm] = useState(false);
  const [newMhs, setNewMhs] = useState({ nim: "", nama: "", email: "", kelas: "", prodi: "" });
  const [isCustomKelas, setIsCustomKelas] = useState(false);
  const [isCustomProdi, setIsCustomProdi] = useState(false);
  const [existingKelas, setExistingKelas] = useState<string[]>([]);
  const [existingProdi, setExistingProdi] = useState<string[]>([]);
  const [editingMhs, setEditingMhs] = useState<Mahasiswa | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Mahasiswa | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [isCustomKelasEdit, setIsCustomKelasEdit] = useState(false);
  const [isCustomProdiEdit, setIsCustomProdiEdit] = useState(false);
  const [sortBy, setSortBy] = useState("nim");
  const [sortOrder, setSortOrder] = useState("asc");
  const [msg, setMsg] = useState("");
  const [importErrors, setImportErrors] = useState<{ baris: number; error: string }[]>([]);
  const fileRef = useRef<HTMLInputElement>(null);

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const res = await mahasiswaAPI.list({
        page,
        size,
        search,
        kelas: kelasFilter,
        prodi: prodiFilter,
        sort_by: sortBy,
        sort_order: sortOrder,
      });
      setMahasiswaList(res.data.items || []);
      setTotal(res.data.total || 0);
    } finally {
      setLoading(false);
    }
  }, [page, size, search, kelasFilter, prodiFilter, sortBy, sortOrder]);

  const fetchKelasAndProdiList = useCallback(async () => {
    try {
      const [kelasRes, prodiRes] = await Promise.allSettled([
        mahasiswaAPI.kelasList(),
        mahasiswaAPI.prodiList(),
      ]);
      if (kelasRes.status === "fulfilled") setExistingKelas(kelasRes.value.data || []);
      if (prodiRes.status === "fulfilled") setExistingProdi(prodiRes.value.data || []);
    } catch (err) {
      console.error("Gagal memuat list kelas dan prodi", err);
    }
  }, []);

  useEffect(() => { fetchData(); }, [fetchData]);

  useEffect(() => {
    fetchKelasAndProdiList();
  }, [fetchKelasAndProdiList, showAddForm]);

  const handleCSVUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setSelectedImportFile(file);
    if (file.name.toLowerCase().endsWith(".xlsx")) {
      setCsvPreview([]);
      return;
    }
    Papa.parse<Record<string, string>>(file, {
      header: true,
      skipEmptyLines: true,
      complete: (results) => {
        setCsvPreview(results.data.slice(0, 5)); // Preview 5 baris
      },
    });
  };

  const confirmImport = async () => {
    const file = selectedImportFile || fileRef.current?.files?.[0];
    if (!file) return;
    setImporting(true);
    setImportErrors([]);
    try {
      const formData = new FormData();
      formData.append("file", file);
      const res = await mahasiswaAPI.importCSV(formData);
      const data = res.data || {};
      const errs = Array.isArray(data.errors) ? data.errors : [];
      setImportErrors(errs);
      const prefix =
        (data.gagal ?? 0) > 0
          ? (data.berhasil ?? 0) === 0 && (data.diperbarui ?? 0) === 0
            ? "❌"
            : "⚠️"
          : "✅";
      setMsg(`${prefix} ${data.message || `${data.berhasil ?? 0} mahasiswa berhasil diimport`}`);
      setCsvPreview(null);
      setSelectedImportFile(null);
      if (fileRef.current) fileRef.current.value = "";
      await Promise.all([fetchData(), fetchKelasAndProdiList()]);
    } catch (err: unknown) {
      const detail = (err as { response?: { data?: { detail?: string } } })?.response?.data?.detail;
      setMsg(`❌ ${detail || "Gagal import data. Pastikan format kolom: nim, nama, email, kelas, prodi"}`);
    } finally {
      setImporting(false);
    }
  };

  const handleDownloadTemplate = async () => {
    try {
      const res = await mahasiswaAPI.downloadTemplate();
      downloadBlob(
        new Blob([res.data], {
          type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        }),
        "template_import_mahasiswa.xlsx"
      );
    } catch {
      setMsg("❌ Gagal mengunduh template Excel");
    }
  };

  const handleExport = async () => {
    try {
      const res = await mahasiswaAPI.exportCSV();
      downloadBlob(new Blob([res.data]), "mahasiswa_export.csv");
    } catch {
      setMsg("❌ Gagal export CSV");
    }
  };

  const handleDeleteConfirm = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await mahasiswaAPI.delete(deleteTarget.id);
      setMsg(`✅ Mahasiswa "${deleteTarget.nama}" berhasil dihapus`);
      setDeleteTarget(null);
      await Promise.all([fetchData(), fetchKelasAndProdiList()]);
    } catch (err: unknown) {
      const detail = (err as { response?: { data?: { detail?: string } } })?.response?.data?.detail;
      setMsg(`❌ ${detail || "Gagal menghapus mahasiswa"}`);
      setDeleteTarget(null);
    } finally {
      setDeleting(false);
    }
  };

  const handleAdd = async () => {
    if (!newMhs.nim || !newMhs.nama || !newMhs.email) {
      setMsg("❌ NIM, Nama, dan Email wajib diisi");
      return;
    }
    try {
      await mahasiswaAPI.create(newMhs);
      setMsg(`✅ Mahasiswa "${newMhs.nama}" berhasil ditambahkan`);
      setNewMhs({ nim: "", nama: "", email: "", kelas: "", prodi: "" });
      setIsCustomKelas(false);
      setIsCustomProdi(false);
      setShowAddForm(false);
      await Promise.all([fetchData(), fetchKelasAndProdiList()]);
    } catch {
      setMsg("❌ Gagal menambah mahasiswa. NIM atau Email mungkin sudah terdaftar.");
    }
  };

  const totalPages = Math.ceil(total / size);

  return (
    <DashboardLayout
      title="Manajemen Mahasiswa"
      subtitle={`${total} mahasiswa terdaftar`}
    >
      {/* Action bar — Rata Kiri */}
      <div className="mb-3 flex flex-wrap items-center gap-2">
        <button
          onClick={() => setShowAddForm(!showAddForm)}
          className="flex items-center gap-1.5 px-3 py-2 text-sm bg-blue-600 text-white rounded-lg hover:bg-blue-500 font-medium transition-colors"
        >
          <Plus size={14} />
          Tambah
        </button>

        <button
          onClick={handleDownloadTemplate}
          className="flex items-center gap-1.5 px-3 py-2 text-sm bg-emerald-50 text-emerald-700 border border-emerald-200 rounded-lg hover:bg-emerald-100 font-medium transition-colors"
          title="Unduh template Excel (.xlsx) untuk import data mahasiswa"
        >
          <FileSpreadsheet size={14} />
          Template Excel
        </button>

        <label className="flex items-center gap-1.5 px-3 py-2 text-sm bg-white border border-gray-200 rounded-lg hover:bg-gray-50 cursor-pointer font-medium transition-colors">
          <Upload size={14} />
          Import Excel / CSV
          <input
            ref={fileRef}
            type="file"
            accept=".xlsx,.csv"
            className="hidden"
            onChange={handleCSVUpload}
          />
        </label>

        <button
          onClick={handleExport}
          className="flex items-center gap-1.5 px-3 py-2 text-sm bg-white border border-gray-200 rounded-lg hover:bg-gray-50 font-medium transition-colors"
        >
          <Download size={14} />
          Export CSV
        </button>
      </div>

      {/* Filter & Search bar — Rata Kiri tepat di atas tabel */}
      <div className="mb-4 flex flex-wrap items-center gap-2.5">
        {/* Search */}
        <div className="relative">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(1); }}
            placeholder="Cari NIM, nama, dll..."
            className="pl-8 pr-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 w-52 bg-white"
          />
        </div>

        {/* Filter Kelas */}
        <div>
          <input
            type="text"
            value={kelasFilter}
            onChange={(e) => { setKelasFilter(e.target.value); setPage(1); }}
            placeholder="Filter Kelas..."
            className="px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 w-36 bg-white"
          />
        </div>

        {/* Filter Prodi */}
        <div>
          <input
            type="text"
            value={prodiFilter}
            onChange={(e) => { setProdiFilter(e.target.value); setPage(1); }}
            placeholder="Filter Prodi..."
            className="px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 w-44 bg-white"
          />
        </div>

        {/* Page Size Selector */}
        <div>
          <select
            value={size}
            onChange={(e) => { setSize(Number(e.target.value)); setPage(1); }}
            className="px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
          >
            <option value={10}>10 per Halaman</option>
            <option value={20}>20 per Halaman</option>
            <option value={50}>50 per Halaman</option>
            <option value={100}>100 per Halaman</option>
          </select>
        </div>
      </div>

      {/* Message */}
      {msg && (
        <div
          className={`mb-4 px-4 py-3 rounded-lg text-sm border ${
            msg.startsWith("✅")
              ? "bg-emerald-50 text-emerald-700 border-emerald-200"
              : msg.startsWith("⚠️")
              ? "bg-amber-50 text-amber-800 border-amber-200"
              : "bg-red-50 text-red-600 border-red-200"
          }`}
        >
          <div className="flex items-center justify-between font-medium">
            <span>{msg}</span>
            <button
              onClick={() => {
                setMsg("");
                setImportErrors([]);
              }}
              className="ml-2 opacity-60 hover:opacity-100"
            >
              ✕
            </button>
          </div>
          {importErrors.length > 0 && (
            <div className="mt-2.5 pt-2.5 border-t border-red-200/70">
              <p className="text-xs font-semibold mb-1.5">
                Rincian alasan gagal import ({importErrors.length} baris):
              </p>
              <ul className="max-h-40 overflow-y-auto space-y-1 text-xs font-mono bg-white/80 rounded-lg p-2.5 border border-red-100">
                {importErrors.map((errItem, idx) => (
                  <li key={idx} className="text-red-700">
                    • {errItem.error}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}

      {/* Add form */}
      {showAddForm && (
        <div className="mb-4 bg-white rounded-xl border border-blue-200 p-5">
          <h3 className="font-semibold text-sm text-gray-900 mb-3">Tambah Mahasiswa Baru</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {/* NIM */}
            <div>
              <label className="block text-xs font-medium text-gray-500 mb-1">NIM *</label>
              <input
                type="text"
                value={newMhs.nim}
                onChange={(e) => setNewMhs({ ...newMhs, nim: e.target.value })}
                placeholder="2110631170xxx"
                className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
              />
            </div>
            
            {/* Nama */}
            <div>
              <label className="block text-xs font-medium text-gray-500 mb-1">Nama Lengkap *</label>
              <input
                type="text"
                value={newMhs.nama}
                onChange={(e) => setNewMhs({ ...newMhs, nama: e.target.value })}
                placeholder="Nama mahasiswa"
                className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
              />
            </div>

            {/* Email */}
            <div>
              <label className="block text-xs font-medium text-gray-500 mb-1">Email *</label>
              <input
                type="email"
                value={newMhs.email}
                onChange={(e) => setNewMhs({ ...newMhs, email: e.target.value })}
                placeholder="nim@mahasiswa.uniku.ac.id"
                className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
              />
            </div>

            {/* Kelas */}
            <div>
              <label className="block text-xs font-medium text-gray-500 mb-1">Kelas</label>
              {isCustomKelas ? (
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={newMhs.kelas}
                    onChange={(e) => setNewMhs({ ...newMhs, kelas: e.target.value })}
                    placeholder="Ketik kelas baru..."
                    className="flex-1 px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      setIsCustomKelas(false);
                      setNewMhs({ ...newMhs, kelas: "" });
                    }}
                    className="px-2.5 py-2 text-xs bg-gray-100 hover:bg-gray-200 text-gray-600 rounded-lg font-medium transition-colors shrink-0"
                  >
                    Batal
                  </button>
                </div>
              ) : (
                <select
                  value={newMhs.kelas}
                  onChange={(e) => {
                    if (e.target.value === "__NEW__") {
                      setIsCustomKelas(true);
                      setNewMhs({ ...newMhs, kelas: "" });
                    } else {
                      setNewMhs({ ...newMhs, kelas: e.target.value });
                    }
                  }}
                  className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
                >
                  <option value="">-- Pilih Kelas --</option>
                  {existingKelas.map((k) => (
                    <option key={k} value={k}>
                      Kelas {k}
                    </option>
                  ))}
                  <option value="__NEW__" className="text-blue-600 font-medium">+ Tambah Kelas Baru...</option>
                </select>
              )}
            </div>

            {/* Prodi */}
            <div className="md:col-span-2">
              <label className="block text-xs font-medium text-gray-500 mb-1">Program Studi</label>
              {isCustomProdi ? (
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={newMhs.prodi}
                    onChange={(e) => setNewMhs({ ...newMhs, prodi: e.target.value })}
                    placeholder="Ketik program studi baru..."
                    className="flex-1 px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      setIsCustomProdi(false);
                      setNewMhs({ ...newMhs, prodi: "" });
                    }}
                    className="px-2.5 py-2 text-xs bg-gray-100 hover:bg-gray-200 text-gray-600 rounded-lg font-medium transition-colors shrink-0"
                  >
                    Batal
                  </button>
                </div>
              ) : (
                <select
                  value={newMhs.prodi}
                  onChange={(e) => {
                    if (e.target.value === "__NEW__") {
                      setIsCustomProdi(true);
                      setNewMhs({ ...newMhs, prodi: "" });
                    } else {
                      setNewMhs({ ...newMhs, prodi: e.target.value });
                    }
                  }}
                  className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
                >
                  <option value="">-- Pilih Program Studi --</option>
                  {existingProdi.map((p) => (
                    <option key={p} value={p}>
                      {p}
                    </option>
                  ))}
                  <option value="__NEW__" className="text-blue-600 font-medium">+ Tambah Prodi Baru...</option>
                </select>
              )}
            </div>
          </div>
          <div className="flex gap-2 mt-4">
            <button onClick={handleAdd} className="px-4 py-2 text-sm bg-blue-600 text-white rounded-lg hover:bg-blue-500 font-semibold transition-colors">
              Simpan
            </button>
            <button onClick={() => { setShowAddForm(false); setIsCustomKelas(false); setIsCustomProdi(false); }} className="px-4 py-2 text-sm bg-gray-100 text-gray-600 rounded-lg hover:bg-gray-200 font-semibold transition-colors">
              Batal
            </button>
          </div>
        </div>
      )}

      {/* Edit modal */}
      {editingMhs && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
          <div className="bg-white rounded-xl border border-gray-200 shadow-2xl p-6 w-full max-w-lg animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between border-b border-gray-100 pb-3 mb-4">
              <h3 className="font-bold text-base text-gray-900">Edit Data Mahasiswa</h3>
              <button
                onClick={() => setEditingMhs(null)}
                className="p-1 hover:bg-gray-100 rounded-lg text-gray-400 hover:text-gray-600 transition-colors"
              >
                <X size={18} />
              </button>
            </div>
            
            <div className="space-y-4">
              {/* NIM */}
              <div>
                <label className="block text-xs font-semibold text-gray-500 mb-1">NIM *</label>
                <input
                  type="text"
                  disabled
                  value={editingMhs.nim}
                  className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm bg-gray-50 text-gray-500 cursor-not-allowed"
                />
              </div>

              {/* Nama */}
              <div>
                <label className="block text-xs font-semibold text-gray-500 mb-1">Nama Lengkap *</label>
                <input
                  type="text"
                  value={editingMhs.nama}
                  onChange={(e) => setEditingMhs({ ...editingMhs, nama: e.target.value })}
                  placeholder="Nama mahasiswa"
                  className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
                />
              </div>

              {/* Email */}
              <div>
                <label className="block text-xs font-semibold text-gray-500 mb-1">Email *</label>
                <input
                  type="email"
                  value={editingMhs.email}
                  onChange={(e) => setEditingMhs({ ...editingMhs, email: e.target.value })}
                  placeholder="nim@mahasiswa.uniku.ac.id"
                  className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
                />
              </div>

              {/* Kelas */}
              <div>
                <label className="block text-xs font-semibold text-gray-500 mb-1">Kelas</label>
                {isCustomKelasEdit ? (
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={editingMhs.kelas || ""}
                      onChange={(e) => setEditingMhs({ ...editingMhs, kelas: e.target.value })}
                      placeholder="Ketik kelas baru..."
                      className="flex-1 px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        setIsCustomKelasEdit(false);
                        setEditingMhs({ ...editingMhs, kelas: "" });
                      }}
                      className="px-2.5 py-2 text-xs bg-gray-100 hover:bg-gray-200 text-gray-600 rounded-lg font-medium transition-colors shrink-0"
                    >
                      Batal
                    </button>
                  </div>
                ) : (
                  <select
                    value={editingMhs.kelas || ""}
                    onChange={(e) => {
                      if (e.target.value === "__NEW__") {
                        setIsCustomKelasEdit(true);
                        setEditingMhs({ ...editingMhs, kelas: "" });
                      } else {
                        setEditingMhs({ ...editingMhs, kelas: e.target.value });
                      }
                    }}
                    className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
                  >
                    <option value="">-- Pilih Kelas --</option>
                    {existingKelas.map((k) => (
                      <option key={k} value={k}>
                        Kelas {k}
                      </option>
                    ))}
                    <option value="__NEW__" className="text-blue-600 font-medium">+ Tambah Kelas Baru...</option>
                  </select>
                )}
              </div>

              {/* Prodi */}
              <div>
                <label className="block text-xs font-semibold text-gray-500 mb-1">Program Studi</label>
                {isCustomProdiEdit ? (
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={editingMhs.prodi || ""}
                      onChange={(e) => setEditingMhs({ ...editingMhs, prodi: e.target.value })}
                      placeholder="Ketik program studi baru..."
                      className="flex-1 px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        setIsCustomProdiEdit(false);
                        setEditingMhs({ ...editingMhs, prodi: "" });
                      }}
                      className="px-2.5 py-2 text-xs bg-gray-100 hover:bg-gray-200 text-gray-600 rounded-lg font-medium transition-colors shrink-0"
                    >
                      Batal
                    </button>
                  </div>
                ) : (
                  <select
                    value={editingMhs.prodi || ""}
                    onChange={(e) => {
                      if (e.target.value === "__NEW__") {
                        setIsCustomProdiEdit(true);
                        setEditingMhs({ ...editingMhs, prodi: "" });
                      } else {
                        setEditingMhs({ ...editingMhs, prodi: e.target.value });
                      }
                    }}
                    className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
                  >
                    <option value="">-- Pilih Program Studi --</option>
                    {existingProdi.map((p) => (
                      <option key={p} value={p}>
                        {p}
                      </option>
                    ))}
                    <option value="__NEW__" className="text-blue-600 font-medium">+ Tambah Prodi Baru...</option>
                  </select>
                )}
              </div>
            </div>

            <div className="flex gap-2 justify-end mt-6 border-t border-gray-100 pt-4">
              <button
                onClick={async () => {
                  if (!editingMhs.nama || !editingMhs.email) {
                    setMsg("❌ Nama dan Email wajib diisi");
                    return;
                  }
                  try {
                    await mahasiswaAPI.update(editingMhs.id, {
                      nama: editingMhs.nama,
                      email: editingMhs.email,
                      kelas: editingMhs.kelas,
                      prodi: editingMhs.prodi,
                    });
                    setMsg(`✅ Mahasiswa "${editingMhs.nama}" berhasil diperbarui`);
                    setEditingMhs(null);
                    await Promise.all([fetchData(), fetchKelasAndProdiList()]);
                  } catch {
                    setMsg("❌ Gagal memperbarui data mahasiswa");
                  }
                }}
                className="px-4 py-2 text-sm bg-blue-600 text-white rounded-lg hover:bg-blue-500 font-semibold transition-colors"
              >
                Simpan Perubahan
              </button>
              <button
                onClick={() => setEditingMhs(null)}
                className="px-4 py-2 text-sm bg-gray-100 text-gray-600 rounded-lg hover:bg-gray-200 font-semibold transition-colors"
              >
                Batal
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Import Preview (Excel / CSV) */}
      {csvPreview && (
        <div className="mb-4 bg-white rounded-xl border border-amber-200 p-5">
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-semibold text-sm text-gray-900">
              {selectedImportFile?.name.toLowerCase().endsWith(".xlsx")
                ? `File Excel Siap Diimport: ${selectedImportFile.name}`
                : "Preview CSV (5 baris pertama)"}
            </h3>
            <button onClick={() => { setCsvPreview(null); setSelectedImportFile(null); if (fileRef.current) fileRef.current.value = ""; }}>
              <X size={16} className="text-gray-400" />
            </button>
          </div>
          {csvPreview.length > 0 ? (
            <div className="overflow-x-auto rounded-lg border border-gray-100">
              <table className="text-xs w-full">
                <thead>
                  <tr className="bg-gray-50">
                    {Object.keys(csvPreview[0] || {}).map((k) => (
                      <th key={k} className="px-3 py-2 text-left font-medium text-gray-500">{k}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {csvPreview.map((row, i) => (
                    <tr key={i}>
                      {Object.values(row).map((v, j) => (
                        <td key={j} className="px-3 py-2 text-gray-700">{v}</td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p className="text-xs text-gray-600 bg-amber-50/60 border border-amber-100 rounded-lg px-3 py-2">
              Pastikan kolom sesuai dengan Template Excel: <strong>nim, nama, email, kelas, prodi</strong>. Klik tombol di bawah untuk memproses import.
            </p>
          )}
          <div className="flex gap-2 mt-3">
            <button
              onClick={confirmImport}
              disabled={importing}
              className="px-4 py-2 text-sm bg-blue-600 text-white rounded-lg hover:bg-blue-500 disabled:opacity-50"
            >
              {importing ? "Mengimport..." : "Konfirmasi Import"}
            </button>
            <button
              onClick={() => { setCsvPreview(null); setSelectedImportFile(null); if (fileRef.current) fileRef.current.value = ""; }}
              className="px-4 py-2 text-sm bg-gray-100 text-gray-600 rounded-lg"
            >
              Batal
            </button>
          </div>
        </div>
      )}

      {/* Table */}
      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-gray-100 bg-gray-50">
              {["NIM", "Nama", "Email", "Kelas", "Prodi"].map((col) => {
                const fieldMap: Record<string, string> = {
                  NIM: "nim",
                  Nama: "nama",
                  Email: "email",
                  Kelas: "kelas",
                  Prodi: "prodi"
                };
                const field = fieldMap[col];
                const isSorted = sortBy === field;
                return (
                  <th
                    key={col}
                    onClick={() => {
                      if (isSorted) {
                        setSortOrder(sortOrder === "asc" ? "desc" : "asc");
                      } else {
                        setSortBy(field);
                        setSortOrder("asc");
                      }
                      setPage(1);
                    }}
                    className="px-4 py-3 text-left font-medium text-gray-500 text-xs cursor-pointer hover:bg-gray-100 transition-colors select-none whitespace-nowrap"
                  >
                    <div className="flex items-center gap-1">
                      <span>{col}</span>
                      {isSorted ? (
                        sortOrder === "asc" ? "▲" : "▼"
                      ) : (
                        <span className="text-gray-300">↕</span>
                      )}
                    </div>
                  </th>
                );
              })}
              <th className="px-4 py-3 text-left font-medium text-gray-500 text-xs">Aksi</th>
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
            ) : mahasiswaList.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-4 py-12 text-center text-gray-400">
                  Belum ada data mahasiswa
                </td>
              </tr>
            ) : (
              mahasiswaList.map((m) => (
                <tr key={m.id} className="hover:bg-gray-50">
                  <td className="px-4 py-3 font-mono text-xs text-gray-600">{m.nim}</td>
                  <td className="px-4 py-3 font-medium text-gray-900">{m.nama}</td>
                  <td className="px-4 py-3 text-gray-500 text-xs">{m.email}</td>
                  <td className="px-4 py-3 text-gray-500">{m.kelas || "—"}</td>
                  <td className="px-4 py-3 text-gray-500 truncate max-w-[120px]">{m.prodi || "—"}</td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => {
                          setEditingMhs(m);
                          setIsCustomKelasEdit(false);
                          setIsCustomProdiEdit(false);
                        }}
                        className="p-1.5 text-blue-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg"
                        title="Edit"
                      >
                        <Edit size={13} />
                      </button>
                      <button
                        onClick={() => setDeleteTarget(m)}
                        className="p-1.5 text-red-400 hover:text-red-600 hover:bg-red-50 rounded-lg"
                        title="Hapus"
                      >
                        <Trash2 size={13} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="px-4 py-3 border-t border-gray-100 flex items-center justify-between bg-white">
            <p className="text-xs text-gray-500">Halaman {page} dari {totalPages} ({total} total)</p>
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

      {/* Modal Konfirmasi Hapus Mahasiswa */}
      <ConfirmModal
        isOpen={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDeleteConfirm}
        title="Hapus Data Mahasiswa?"
        description={
          deleteTarget ? (
            <>
              Data mahasiswa <strong className="text-gray-800">{deleteTarget.nama}</strong> ({deleteTarget.nim}) akan dihapus secara permanen dari sistem. Tindakan ini tidak dapat dibatalkan.
            </>
          ) : null
        }
        confirmText="Ya, Hapus Mahasiswa"
        cancelText="Batal"
        variant="danger"
        icon="trash"
        loading={deleting}
        loadingText="Menghapus..."
      />
    </DashboardLayout>
  );
}
