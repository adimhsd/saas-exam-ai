// app/dashboard/mata-kuliah/page.tsx — Manajemen Mata Kuliah
"use client";
import { useState, useEffect, useCallback } from "react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { mataKuliahAPI } from "@/lib/api";
import { Search, Plus, Edit2, Trash2, X, BookOpen, User, Calendar, Layers } from "lucide-react";

interface MataKuliah {
  id: number;
  kode: string;
  nama: string;
  semester?: string;
  tahun_akademik?: string;
  dosen_pengampu?: string;
}

export default function MataKuliahPage() {
  const [mataKuliahList, setMataKuliahList] = useState<MataKuliah[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingMK, setEditingMK] = useState<MataKuliah | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<MataKuliah | null>(null);
  const [deleting, setDeleting] = useState(false);
  
  const [newMK, setNewMK] = useState({
    kode: "",
    nama: "",
    semester: "",
    tahun_akademik: "",
    dosen_pengampu: "",
  });
  
  const [editForm, setEditForm] = useState({
    kode: "",
    nama: "",
    semester: "",
    tahun_akademik: "",
    dosen_pengampu: "",
  });

  const [msg, setMsg] = useState("");

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const res = await mataKuliahAPI.list();
      setMataKuliahList(res.data || []);
    } catch {
      setMsg("❌ Gagal mengambil data mata kuliah.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleAdd = async () => {
    if (!newMK.kode || !newMK.nama) {
      setMsg("❌ Kode dan Nama Mata Kuliah wajib diisi");
      return;
    }
    try {
      await mataKuliahAPI.create(newMK);
      setMsg(`✅ Mata Kuliah "${newMK.nama}" berhasil ditambahkan`);
      setNewMK({ kode: "", nama: "", semester: "", tahun_akademik: "", dosen_pengampu: "" });
      setShowAddForm(false);
      await fetchData();
    } catch (err: any) {
      setMsg(err.response?.data?.detail || "❌ Gagal menambahkan mata kuliah.");
    }
  };

  const handleEditClick = (mk: MataKuliah) => {
    setEditingMK(mk);
    setEditForm({
      kode: mk.kode,
      nama: mk.nama,
      semester: mk.semester || "",
      tahun_akademik: mk.tahun_akademik || "",
      dosen_pengampu: mk.dosen_pengampu || "",
    });
  };

  const handleUpdate = async () => {
    if (!editingMK) return;
    if (!editForm.kode || !editForm.nama) {
      setMsg("❌ Kode dan Nama Mata Kuliah wajib diisi");
      return;
    }
    try {
      await mataKuliahAPI.update(editingMK.id, editForm);
      setMsg(`✅ Mata Kuliah "${editForm.nama}" berhasil diperbarui`);
      setEditingMK(null);
      await fetchData();
    } catch (err: any) {
      setMsg(err.response?.data?.detail || "❌ Gagal memperbarui mata kuliah.");
    }
  };

  const handleDeleteConfirm = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await mataKuliahAPI.delete(deleteTarget.id);
      setMsg(`✅ Mata Kuliah "${deleteTarget.nama}" (${deleteTarget.kode}) berhasil dihapus`);
      if (editingMK?.id === deleteTarget.id) setEditingMK(null);
      setDeleteTarget(null);
      await fetchData();
    } catch (err: any) {
      const detail = err.response?.data?.detail;
      setMsg(`❌ ${detail || "Gagal menghapus mata kuliah."}`);
      setDeleteTarget(null);
    } finally {
      setDeleting(false);
    }
  };

  // Client-side filtering
  const filteredList = mataKuliahList.filter(
    (mk) =>
      mk.kode.toLowerCase().includes(search.toLowerCase()) ||
      mk.nama.toLowerCase().includes(search.toLowerCase()) ||
      (mk.dosen_pengampu && mk.dosen_pengampu.toLowerCase().includes(search.toLowerCase()))
  );

  return (
    <DashboardLayout
      title="Manajemen Mata Kuliah"
      subtitle={`${mataKuliahList.length} mata kuliah terdaftar`}
    >
      {/* Action bar */}
      <div className="mb-4 flex flex-wrap items-center gap-3">
        {/* Search */}
        <div className="relative">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari kode atau nama mk..."
            className="pl-8 pr-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 w-56 bg-white"
          />
        </div>

        <button
          onClick={() => {
            setShowAddForm(!showAddForm);
            setEditingMK(null);
          }}
          className="flex items-center gap-1.5 px-3 py-2 text-sm bg-blue-600 text-white rounded-lg hover:bg-blue-500 ml-auto"
        >
          <Plus size={14} />
          Tambah Mata Kuliah
        </button>
      </div>

      {/* Message */}
      {msg && (
        <div className={`mb-4 px-4 py-3 rounded-lg text-sm font-medium flex justify-between items-center ${
          msg.startsWith("✅") ? "bg-emerald-50 text-emerald-700 border border-emerald-100" : "bg-red-50 text-red-600 border border-red-100"
        }`}>
          <span>{msg}</span>
          <button onClick={() => setMsg("")} className="opacity-50 hover:opacity-100 font-bold">✕</button>
        </div>
      )}

      {/* Add form */}
      {showAddForm && (
        <div className="mb-6 bg-white rounded-xl border border-blue-200 p-5 shadow-sm">
          <h3 className="font-semibold text-sm text-gray-900 mb-3">Tambah Mata Kuliah Baru</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {[
              { key: "kode", label: "Kode Mata Kuliah *", placeholder: "IF-101" },
              { key: "nama", label: "Nama Mata Kuliah *", placeholder: "Pemrograman Web" },
              { key: "dosen_pengampu", label: "Dosen Pengampu", placeholder: "Nama Dosen" },
              { key: "semester", label: "Semester", placeholder: "Ganjil / Genap / 4" },
              { key: "tahun_akademik", label: "Tahun Akademik", placeholder: "2025/2026" },
            ].map((f) => (
              <div key={f.key}>
                <label className="block text-xs font-medium text-gray-500 mb-1">{f.label}</label>
                <input
                  type="text"
                  value={newMK[f.key as keyof typeof newMK]}
                  onChange={(e) => setNewMK({ ...newMK, [f.key]: e.target.value })}
                  placeholder={f.placeholder}
                  className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            ))}
          </div>
          <div className="flex gap-2 mt-4">
            <button onClick={handleAdd} className="px-4 py-2 text-sm bg-blue-600 text-white rounded-lg hover:bg-blue-500">
              Simpan
            </button>
            <button onClick={() => setShowAddForm(false)} className="px-4 py-2 text-sm bg-gray-100 text-gray-600 rounded-lg hover:bg-gray-200">
              Batal
            </button>
          </div>
        </div>
      )}

      {/* Edit modal / card */}
      {editingMK && (
        <div className="mb-6 bg-white rounded-xl border border-amber-200 p-5 shadow-sm">
          <div className="flex items-center justify-between mb-3 border-b border-amber-100 pb-2">
            <h3 className="font-semibold text-sm text-gray-900">Edit Mata Kuliah</h3>
            <button onClick={() => setEditingMK(null)}>
              <X size={16} className="text-gray-400" />
            </button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {[
              { key: "kode", label: "Kode Mata Kuliah *", placeholder: "IF-101" },
              { key: "nama", label: "Nama Mata Kuliah *", placeholder: "Pemrograman Web" },
              { key: "dosen_pengampu", label: "Dosen Pengampu", placeholder: "Nama Dosen" },
              { key: "semester", label: "Semester", placeholder: "Ganjil / Genap / 4" },
              { key: "tahun_akademik", label: "Tahun Akademik", placeholder: "2025/2026" },
            ].map((f) => (
              <div key={f.key}>
                <label className="block text-xs font-medium text-gray-500 mb-1">{f.label}</label>
                <input
                  type="text"
                  value={editForm[f.key as keyof typeof editForm]}
                  onChange={(e) => setEditForm({ ...editForm, [f.key]: e.target.value })}
                  placeholder={f.placeholder}
                  className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            ))}
          </div>
          <div className="flex gap-2 mt-4">
            <button onClick={handleUpdate} className="px-4 py-2 text-sm bg-amber-500 text-white rounded-lg hover:bg-amber-600">
              Perbarui
            </button>
            <button onClick={() => setEditingMK(null)} className="px-4 py-2 text-sm bg-gray-100 text-gray-600 rounded-lg hover:bg-gray-200">
              Batal
            </button>
          </div>
        </div>
      )}

      {/* Grid of Courses */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {loading ? (
          Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="bg-white rounded-xl border border-gray-100 p-5 animate-pulse h-40" />
          ))
        ) : filteredList.length === 0 ? (
          <div className="col-span-full bg-white rounded-xl border border-gray-200 p-12 text-center text-gray-400">
            <BookOpen size={48} className="mx-auto opacity-20 mb-3" />
            Belum ada mata kuliah yang terdaftar
          </div>
        ) : (
          filteredList.map((mk) => (
            <div key={mk.id} className="bg-white rounded-xl border border-gray-200 p-5 shadow-sm hover:shadow-md transition-shadow relative overflow-hidden flex flex-col justify-between">
              {/* Header card decor */}
              <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-blue-500 to-indigo-500" />
              
              <div>
                <div className="flex items-start justify-between gap-2 mb-2 mt-2">
                  <span className="px-2 py-0.5 bg-blue-50 text-blue-700 text-xs font-bold rounded">
                    {mk.kode}
                  </span>
                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => handleEditClick(mk)}
                      className="p-1.5 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                      title="Edit Mata Kuliah"
                    >
                      <Edit2 size={13} />
                    </button>
                    <button
                      onClick={() => setDeleteTarget(mk)}
                      className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                      title="Hapus Mata Kuliah"
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>
                </div>
                
                <h3 className="font-bold text-gray-900 text-base line-clamp-2 mb-3">
                  {mk.nama}
                </h3>
              </div>

              <div className="border-t border-gray-100 pt-3 mt-2 text-xs text-gray-500 space-y-2">
                <div className="flex items-center gap-2">
                  <User size={13} className="text-gray-400 shrink-0" />
                  <span className="truncate" title={mk.dosen_pengampu || "Dosen Pengampu belum diatur"}>
                    {mk.dosen_pengampu || "Dosen Pengampu: —"}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-1">
                  <div className="flex items-center gap-2">
                    <Layers size={13} className="text-gray-400 shrink-0" />
                    <span>Sem: {mk.semester || "—"}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Calendar size={13} className="text-gray-400 shrink-0" />
                    <span>TA: {mk.tahun_akademik || "—"}</span>
                  </div>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Modal Konfirmasi Hapus Mata Kuliah */}
      {deleteTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-gray-900/50 backdrop-blur-xs p-4">
          <div className="bg-white rounded-xl border border-gray-200 shadow-xl w-full max-w-sm p-6">
            <div className="w-10 h-10 rounded-lg bg-red-50 border border-red-200 text-red-600 flex items-center justify-center mb-4">
              <Trash2 size={20} />
            </div>
            <h3 className="font-bold text-base text-gray-900 leading-tight">
              Hapus Mata Kuliah?
            </h3>
            <p className="text-xs text-gray-500 mt-1.5 leading-relaxed">
              Mata kuliah <strong className="text-gray-800">{deleteTarget.nama}</strong> ({deleteTarget.kode}) akan dihapus dari sistem. Tindakan ini tidak dapat dibatalkan.
            </p>
            <div className="mt-6 flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                disabled={deleting}
                className="flex-1 px-4 py-2 border border-gray-200 rounded-lg text-xs font-semibold text-gray-600 hover:bg-gray-50 transition-colors disabled:opacity-50"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={handleDeleteConfirm}
                disabled={deleting}
                className="flex-1 px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg text-xs font-bold transition-colors disabled:opacity-50"
              >
                {deleting ? "Menghapus..." : "Ya, Hapus"}
              </button>
            </div>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}
