// app/dashboard/pengguna/page.tsx — Manajemen Akun Admin & Dosen
"use client";

import { useState, useEffect, useCallback, useMemo } from "react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { authAPI } from "@/lib/api";
import { formatDate } from "@/lib/utils";
import {
  Users,
  UserPlus,
  KeyRound,
  Pencil,
  Trash2,
  Shield,
  GraduationCap,
  Search,
  CheckCircle2,
  AlertCircle,
  X,
  Eye,
  EyeOff,
  Copy,
  Check,
} from "lucide-react";

interface AdminUser {
  id: number;
  nama: string;
  email: string;
  foto_profil?: string;
  created_at?: string;
}

export default function PenggunaPage() {
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [currentUser, setCurrentUser] = useState<AdminUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [toastMsg, setToastMsg] = useState<{ text: string; type: "success" | "error" } | null>(null);

  // Modals state
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [editTarget, setEditTarget] = useState<AdminUser | null>(null);
  const [resetTarget, setResetTarget] = useState<AdminUser | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<AdminUser | null>(null);

  // Form states
  const [createForm, setCreateForm] = useState({ nama: "", email: "", password: "", confirmPassword: "" });
  const [editForm, setEditForm] = useState({ nama: "", email: "" });
  const [resetForm, setResetForm] = useState({ password: "", confirmPassword: "" });

  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [copiedEmail, setCopiedEmail] = useState<string | null>(null);

  const fetchUsers = useCallback(async () => {
    setLoading(true);
    try {
      const [usersRes, meRes] = await Promise.all([
        authAPI.listUsers(),
        authAPI.me(),
      ]);
      setUsers((usersRes.data || []) as AdminUser[]);
      setCurrentUser(meRes.data as AdminUser);
    } catch (err) {
      console.error("Gagal memuat pengguna", err);
      setToastMsg({ text: "Gagal memuat daftar pengguna.", type: "error" });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  const showToast = (text: string, type: "success" | "error" = "success") => {
    setToastMsg({ text, type });
    setTimeout(() => setToastMsg(null), 3500);
  };

  const handleCopyEmail = (email: string) => {
    navigator.clipboard.writeText(email);
    setCopiedEmail(email);
    setTimeout(() => setCopiedEmail(null), 2000);
  };

  // ── Filter users by search ──
  const filteredUsers = useMemo(() => {
    if (!search.trim()) return users;
    const q = search.toLowerCase();
    return users.filter(
      (u) => u.nama.toLowerCase().includes(q) || u.email.toLowerCase().includes(q)
    );
  }, [users, search]);

  const adminCount = useMemo(
    () => users.filter((u) => u.email.toLowerCase().startsWith("admin@")).length,
    [users]
  );
  const dosenCount = useMemo(() => users.length - adminCount, [users, adminCount]);

  // ── Create User ──
  const handleCreateSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError("");

    if (!createForm.nama.trim() || !createForm.email.trim()) {
      setFormError("Nama lengkap dan email wajib diisi.");
      return;
    }
    if (createForm.password.length < 6) {
      setFormError("Password minimal 6 karakter.");
      return;
    }
    if (createForm.password !== createForm.confirmPassword) {
      setFormError("Konfirmasi password tidak cocok.");
      return;
    }

    setSubmitting(true);
    try {
      await authAPI.createUser({
        nama: createForm.nama.trim(),
        email: createForm.email.trim().toLowerCase(),
        password: createForm.password,
      });
      setIsCreateOpen(false);
      setCreateForm({ nama: "", email: "", password: "", confirmPassword: "" });
      showToast("✅ Akun dosen baru berhasil dibuat!");
      await fetchUsers();
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { detail?: string } } })?.response?.data?.detail ||
        "Gagal membuat akun.";
      setFormError(msg);
    } finally {
      setSubmitting(false);
    }
  };

  // ── Edit User ──
  const openEdit = (u: AdminUser) => {
    setEditTarget(u);
    setEditForm({ nama: u.nama, email: u.email });
    setFormError("");
  };

  const handleEditSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editTarget) return;
    setFormError("");

    if (!editForm.nama.trim() || !editForm.email.trim()) {
      setFormError("Nama dan email tidak boleh kosong.");
      return;
    }

    setSubmitting(true);
    try {
      await authAPI.updateUser(editTarget.id, {
        nama: editForm.nama.trim(),
        email: editForm.email.trim().toLowerCase(),
      });
      setEditTarget(null);
      showToast("✅ Data akun berhasil diperbarui!");
      await fetchUsers();
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { detail?: string } } })?.response?.data?.detail ||
        "Gagal memperbarui data akun.";
      setFormError(msg);
    } finally {
      setSubmitting(false);
    }
  };

  // ── Reset Password ──
  const openReset = (u: AdminUser) => {
    setResetTarget(u);
    setResetForm({ password: "", confirmPassword: "" });
    setFormError("");
    setShowPassword(false);
  };

  const handleResetSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!resetTarget) return;
    setFormError("");

    if (resetForm.password.length < 6) {
      setFormError("Password baru minimal 6 karakter.");
      return;
    }
    if (resetForm.password !== resetForm.confirmPassword) {
      setFormError("Konfirmasi password tidak cocok.");
      return;
    }

    setSubmitting(true);
    try {
      await authAPI.updateUser(resetTarget.id, {
        password: resetForm.password,
      });
      setResetTarget(null);
      showToast(`✅ Password untuk ${resetTarget.nama} berhasil direset!`);
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { detail?: string } } })?.response?.data?.detail ||
        "Gagal mereset password.";
      setFormError(msg);
    } finally {
      setSubmitting(false);
    }
  };

  // ── Delete User ──
  const handleDeleteConfirm = async () => {
    if (!deleteTarget) return;
    setSubmitting(true);
    try {
      await authAPI.deleteUser(deleteTarget.id);
      showToast(`✅ Akun "${deleteTarget.nama}" berhasil dihapus.`);
      setDeleteTarget(null);
      await fetchUsers();
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { detail?: string } } })?.response?.data?.detail ||
        "Gagal menghapus akun.";
      showToast(msg, "error");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <DashboardLayout
      title="Manajemen Akun Pengguna"
      subtitle="Kelola akses akun Administrator dan Dosen Pengampu pada sistem penilaian"
    >
      {/* Toast Notification */}
      {toastMsg && (
        <div
          className={`fixed bottom-6 right-6 z-50 px-4 py-3 rounded-xl shadow-lg border text-sm font-semibold flex items-center gap-2 animate-in slide-in-from-bottom-3 duration-200 ${
            toastMsg.type === "success"
              ? "bg-emerald-50 text-emerald-800 border-emerald-200"
              : "bg-red-50 text-red-800 border-red-200"
          }`}
        >
          {toastMsg.type === "success" ? (
            <CheckCircle2 size={16} className="text-emerald-600 shrink-0" />
          ) : (
            <AlertCircle size={16} className="text-red-600 shrink-0" />
          )}
          <span>{toastMsg.text}</span>
        </div>
      )}

      {/* ── Top Stat Chips & Action Bar ── */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 mb-6">
        <div className="flex items-center gap-2 flex-wrap text-xs font-semibold">
          <div className="px-3 py-1.5 bg-white border border-gray-200 rounded-lg text-gray-700 shadow-2xs">
            Total Akun: <span className="font-mono font-bold text-gray-900">{users.length}</span>
          </div>
          <div className="px-3 py-1.5 bg-blue-50 border border-blue-200 rounded-lg text-blue-800 shadow-2xs flex items-center gap-1.5">
            <Shield size={13} className="text-blue-600" />
            Admin: <span className="font-mono font-bold">{adminCount}</span>
          </div>
          <div className="px-3 py-1.5 bg-emerald-50 border border-emerald-200 rounded-lg text-emerald-800 shadow-2xs flex items-center gap-1.5">
            <GraduationCap size={14} className="text-emerald-600" />
            Dosen Pengampu: <span className="font-mono font-bold">{dosenCount}</span>
          </div>
        </div>

        <button
          onClick={() => {
            setIsCreateOpen(true);
            setCreateForm({ nama: "", email: "", password: "", confirmPassword: "" });
            setFormError("");
            setShowPassword(false);
          }}
          className="flex items-center justify-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-bold shadow-2xs transition-colors shrink-0"
        >
          <UserPlus size={15} />
          Tambah Akun Dosen
        </button>
      </div>

      {/* ── Search Bar ── */}
      <div className="mb-4">
        <div className="relative max-w-sm">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari nama atau email dosen..."
            className="w-full pl-9 pr-3 py-2 border border-gray-200 rounded-lg text-xs text-gray-800 bg-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 shadow-2xs"
          />
        </div>
      </div>

      {/* ── Data Table ── */}
      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden shadow-sm">
        <table className="w-full text-left text-xs">
          <thead>
            <tr className="border-b border-gray-100 bg-gray-50/80 text-gray-600 font-bold uppercase tracking-wider text-2xs">
              <th className="px-4 py-3.5">Nama & Profil</th>
              <th className="px-4 py-3.5">Email Akses</th>
              <th className="px-4 py-3.5">Peran Sistem</th>
              <th className="px-4 py-3.5">Tanggal Dibuat</th>
              <th className="px-4 py-3.5 text-right">Aksi Manajemen</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {loading ? (
              Array.from({ length: 4 }).map((_, i) => (
                <tr key={i} className="animate-pulse">
                  <td className="px-4 py-3">
                    <div className="h-4 bg-gray-100 rounded w-32" />
                  </td>
                  <td className="px-4 py-3">
                    <div className="h-4 bg-gray-100 rounded w-40" />
                  </td>
                  <td className="px-4 py-3">
                    <div className="h-4 bg-gray-100 rounded w-20" />
                  </td>
                  <td className="px-4 py-3">
                    <div className="h-4 bg-gray-100 rounded w-24" />
                  </td>
                  <td className="px-4 py-3 text-right">
                    <div className="h-4 bg-gray-100 rounded w-28 ml-auto" />
                  </td>
                </tr>
              ))
            ) : filteredUsers.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-4 py-12 text-center text-gray-400">
                  <Users size={36} className="mx-auto text-gray-300 mb-2" />
                  <p className="font-semibold text-gray-600 text-xs">Tidak ada akun yang cocok</p>
                  <p className="text-gray-400 mt-0.5">Periksa kata kunci pencarian Anda</p>
                </td>
              </tr>
            ) : (
              filteredUsers.map((u) => {
                const isAdmin = u.email.toLowerCase().startsWith("admin@");
                const isSelf = currentUser?.id === u.id;
                const initials = u.nama
                  ? u.nama
                      .split(" ")
                      .map((n) => n[0])
                      .slice(0, 2)
                      .join("")
                      .toUpperCase()
                  : "U";

                return (
                  <tr key={u.id} className="hover:bg-gray-50/70 transition-colors">
                    {/* Nama & Foto */}
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        {u.foto_profil ? (
                          <img
                            src={u.foto_profil}
                            alt={u.nama}
                            className="w-8 h-8 rounded-full object-cover border border-gray-200"
                          />
                        ) : (
                          <div
                            className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-xs ${
                              isAdmin
                                ? "bg-blue-100 text-blue-700 border border-blue-200"
                                : "bg-emerald-100 text-emerald-700 border border-emerald-200"
                            }`}
                          >
                            {initials}
                          </div>
                        )}
                        <div>
                          <p className="font-bold text-gray-900 leading-tight flex items-center gap-1.5">
                            {u.nama}
                            {isSelf && (
                              <span className="text-2xs font-semibold px-1.5 py-0.2 bg-blue-50 text-blue-600 rounded border border-blue-100">
                                Akun Anda
                              </span>
                            )}
                          </p>
                        </div>
                      </div>
                    </td>

                    {/* Email */}
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-1.5 font-mono text-gray-700">
                        <span>{u.email}</span>
                        <button
                          onClick={() => handleCopyEmail(u.email)}
                          className="text-gray-400 hover:text-gray-700 transition-colors p-0.5"
                          title="Salin email"
                        >
                          {copiedEmail === u.email ? (
                            <Check size={12} className="text-emerald-600" />
                          ) : (
                            <Copy size={12} />
                          )}
                        </button>
                      </div>
                    </td>

                    {/* Peran */}
                    <td className="px-4 py-3">
                      {isAdmin ? (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full font-bold text-2xs bg-blue-50 text-blue-700 border border-blue-200">
                          <Shield size={11} />
                          Administrator
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full font-bold text-2xs bg-emerald-50 text-emerald-700 border border-emerald-200">
                          <GraduationCap size={12} />
                          Dosen Pengampu
                        </span>
                      )}
                    </td>

                    {/* Tanggal dibuat */}
                    <td className="px-4 py-3 text-gray-500 font-mono text-2xs">
                      {u.created_at ? formatDate(u.created_at) : "—"}
                    </td>

                    {/* Aksi */}
                    <td className="px-4 py-3 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          onClick={() => openEdit(u)}
                          className="p-1.5 text-gray-600 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors border border-transparent hover:border-blue-100"
                          title="Edit nama atau email"
                        >
                          <Pencil size={13} />
                        </button>

                        <button
                          onClick={() => openReset(u)}
                          className="p-1.5 text-gray-600 hover:text-amber-600 hover:bg-amber-50 rounded-lg transition-colors border border-transparent hover:border-amber-100"
                          title="Reset password pengguna"
                        >
                          <KeyRound size={13} />
                        </button>

                        {!isSelf ? (
                          <button
                            onClick={() => setDeleteTarget(u)}
                            className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors border border-transparent hover:border-red-100"
                            title="Hapus akun"
                          >
                            <Trash2 size={13} />
                          </button>
                        ) : (
                          <span
                            className="p-1.5 text-gray-300 cursor-not-allowed"
                            title="Tidak dapat menghapus akun Anda sendiri"
                          >
                            <Trash2 size={13} />
                          </span>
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

      {/* ── Modal 1: Tambah Akun Dosen Baru ── */}
      {isCreateOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4 animate-in fade-in duration-150">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-md border border-gray-200 overflow-hidden flex flex-col">
            <div className="px-5 py-4 border-b border-gray-100 flex items-center justify-between bg-gray-50/80">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-blue-100 text-blue-700 flex items-center justify-center">
                  <UserPlus size={18} />
                </div>
                <div>
                  <h3 className="font-bold text-sm text-gray-900 leading-tight">
                    Tambah Akun Dosen Baru
                  </h3>
                  <p className="text-xs text-gray-500">Berikan hak akses dosen ke dashboard ujian</p>
                </div>
              </div>
              <button
                onClick={() => setIsCreateOpen(false)}
                className="p-1 rounded-lg text-gray-400 hover:text-gray-700 hover:bg-gray-200 transition-colors"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleCreateSubmit} className="p-5 space-y-4">
              {formError && (
                <div className="px-3 py-2 bg-red-50 border border-red-200 rounded-lg text-xs text-red-700 font-medium">
                  {formError}
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">
                  Nama Lengkap Dosen <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  placeholder="Contoh: Dr. Budi Santoso, M.Kom."
                  value={createForm.nama}
                  onChange={(e) => setCreateForm({ ...createForm, nama: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-200 rounded-lg text-xs text-gray-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">
                  Email Institusi / Login <span className="text-red-500">*</span>
                </label>
                <input
                  type="email"
                  required
                  placeholder="Contoh: budi.santoso@uniku.ac.id"
                  value={createForm.email}
                  onChange={(e) => setCreateForm({ ...createForm, email: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-200 rounded-lg text-xs text-gray-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">
                  Password Awal <span className="text-red-500">* (min. 6 karakter)</span>
                </label>
                <div className="relative">
                  <input
                    type={showPassword ? "text" : "password"}
                    required
                    placeholder="Masukkan password awal"
                    value={createForm.password}
                    onChange={(e) => setCreateForm({ ...createForm, password: e.target.value })}
                    className="w-full px-3 py-2 pr-9 border border-gray-200 rounded-lg text-xs text-gray-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                  >
                    {showPassword ? <EyeOff size={14} /> : <Eye size={14} />}
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">
                  Konfirmasi Password <span className="text-red-500">*</span>
                </label>
                <input
                  type={showPassword ? "text" : "password"}
                  required
                  placeholder="Ulangi password awal"
                  value={createForm.confirmPassword}
                  onChange={(e) => setCreateForm({ ...createForm, confirmPassword: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-200 rounded-lg text-xs text-gray-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div className="pt-2 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsCreateOpen(false)}
                  className="px-4 py-2 border border-gray-200 rounded-lg text-xs font-semibold text-gray-600 hover:bg-gray-100 transition-colors"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-bold shadow-2xs disabled:opacity-50 transition-colors"
                >
                  {submitting ? "Membuat Akun..." : "Buat Akun Dosen"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ── Modal 2: Edit Data Pengguna ── */}
      {editTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4 animate-in fade-in duration-150">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-md border border-gray-200 overflow-hidden flex flex-col">
            <div className="px-5 py-4 border-b border-gray-100 flex items-center justify-between bg-gray-50/80">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-blue-100 text-blue-700 flex items-center justify-center">
                  <Pencil size={16} />
                </div>
                <div>
                  <h3 className="font-bold text-sm text-gray-900 leading-tight">
                    Edit Data Akun
                  </h3>
                  <p className="text-xs text-gray-500">{editTarget.nama}</p>
                </div>
              </div>
              <button
                onClick={() => setEditTarget(null)}
                className="p-1 rounded-lg text-gray-400 hover:text-gray-700 hover:bg-gray-200 transition-colors"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleEditSubmit} className="p-5 space-y-4">
              {formError && (
                <div className="px-3 py-2 bg-red-50 border border-red-200 rounded-lg text-xs text-red-700 font-medium">
                  {formError}
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">
                  Nama Lengkap
                </label>
                <input
                  type="text"
                  required
                  value={editForm.nama}
                  onChange={(e) => setEditForm({ ...editForm, nama: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-200 rounded-lg text-xs text-gray-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">
                  Email Login
                </label>
                <input
                  type="email"
                  required
                  value={editForm.email}
                  onChange={(e) => setEditForm({ ...editForm, email: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-200 rounded-lg text-xs text-gray-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div className="pt-2 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setEditTarget(null)}
                  className="px-4 py-2 border border-gray-200 rounded-lg text-xs font-semibold text-gray-600 hover:bg-gray-100 transition-colors"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-bold shadow-2xs disabled:opacity-50 transition-colors"
                >
                  {submitting ? "Menyimpan..." : "Simpan Perubahan"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ── Modal 3: Reset Password ── */}
      {resetTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4 animate-in fade-in duration-150">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-md border border-gray-200 overflow-hidden flex flex-col">
            <div className="px-5 py-4 border-b border-gray-100 flex items-center justify-between bg-amber-50/50">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-amber-100 text-amber-700 flex items-center justify-center">
                  <KeyRound size={16} />
                </div>
                <div>
                  <h3 className="font-bold text-sm text-gray-900 leading-tight">
                    Reset Password Akun
                  </h3>
                  <p className="text-xs text-gray-500">{resetTarget.nama}</p>
                </div>
              </div>
              <button
                onClick={() => setResetTarget(null)}
                className="p-1 rounded-lg text-gray-400 hover:text-gray-700 hover:bg-gray-200 transition-colors"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleResetSubmit} className="p-5 space-y-4">
              {formError && (
                <div className="px-3 py-2 bg-red-50 border border-red-200 rounded-lg text-xs text-red-700 font-medium">
                  {formError}
                </div>
              )}

              <p className="text-xs text-gray-600 leading-relaxed bg-gray-50 p-3 rounded-lg border border-gray-100">
                Atur password baru untuk akun <strong>{resetTarget.email}</strong>. Pengguna dapat login
                menggunakan password baru ini segera setelah disimpan.
              </p>

              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">
                  Password Baru <span className="text-red-500">* (min. 6 karakter)</span>
                </label>
                <div className="relative">
                  <input
                    type={showPassword ? "text" : "password"}
                    required
                    placeholder="Masukkan password baru"
                    value={resetForm.password}
                    onChange={(e) => setResetForm({ ...resetForm, password: e.target.value })}
                    className="w-full px-3 py-2 pr-9 border border-gray-200 rounded-lg text-xs text-gray-800 focus:outline-none focus:ring-2 focus:ring-amber-500"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                  >
                    {showPassword ? <EyeOff size={14} /> : <Eye size={14} />}
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">
                  Ulangi Password Baru <span className="text-red-500">*</span>
                </label>
                <input
                  type={showPassword ? "text" : "password"}
                  required
                  placeholder="Ulangi password baru"
                  value={resetForm.confirmPassword}
                  onChange={(e) => setResetForm({ ...resetForm, confirmPassword: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-200 rounded-lg text-xs text-gray-800 focus:outline-none focus:ring-2 focus:ring-amber-500"
                />
              </div>

              <div className="pt-2 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setResetTarget(null)}
                  className="px-4 py-2 border border-gray-200 rounded-lg text-xs font-semibold text-gray-600 hover:bg-gray-100 transition-colors"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-4 py-2 bg-amber-600 hover:bg-amber-700 text-white rounded-lg text-xs font-bold shadow-2xs disabled:opacity-50 transition-colors"
                >
                  {submitting ? "Mereset..." : "Simpan Password Baru"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ── Modal 4: Konfirmasi Hapus Akun ── */}
      {deleteTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4 animate-in fade-in duration-150">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-sm border border-gray-200 p-6 flex flex-col">
            <div className="w-10 h-10 rounded-full bg-red-100 text-red-600 flex items-center justify-center mb-4">
              <Trash2 size={20} />
            </div>
            <h3 className="font-bold text-base text-gray-900 leading-tight">
              Hapus Akun Pengguna?
            </h3>
            <p className="text-xs text-gray-500 mt-1.5 leading-relaxed">
              Akun <strong className="text-gray-800">{deleteTarget.nama}</strong> ({deleteTarget.email})
              akan dihapus secara permanen dari sistem. Tindakan ini tidak dapat dibatalkan.
            </p>

            <div className="mt-6 flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="flex-1 px-4 py-2 border border-gray-200 rounded-lg text-xs font-semibold text-gray-600 hover:bg-gray-100 transition-colors"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={handleDeleteConfirm}
                disabled={submitting}
                className="flex-1 px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg text-xs font-bold shadow-2xs disabled:opacity-50 transition-colors"
              >
                {submitting ? "Menghapus..." : "Ya, Hapus Akun"}
              </button>
            </div>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}
