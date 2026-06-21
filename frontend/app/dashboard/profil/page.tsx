// app/dashboard/profil/page.tsx — Halaman Pengaturan Profil Admin
"use client";

import { useState, useEffect, useRef } from "react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { authAPI } from "@/lib/api";
import { 
  User, 
  Mail, 
  Lock, 
  Camera, 
  Shield, 
  Save, 
  CheckCircle2, 
  AlertCircle 
} from "lucide-react";

export default function ProfilPage() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [form, setForm] = useState({
    nama: "",
    email: "",
    password: "",
    foto_profil: "",
  });

  // Fetch current admin info
  useEffect(() => {
    authAPI.me()
      .then((res) => {
        const data = res.data;
        setForm({
          nama: data.nama || "",
          email: data.email || "",
          password: "",
          foto_profil: data.foto_profil || "",
        });
        setLoading(false);
      })
      .catch((err) => {
        console.error("Gagal mengambil data admin", err);
        setError("Gagal memuat profil admin. Silakan segarkan halaman.");
        setLoading(false);
      });
  }, []);

  // Handle file upload -> convert to base64
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      const file = e.target.files[0];
      if (file.size > 1024 * 1024) {
        setError("Ukuran file foto profil maksimal 1MB");
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        setForm((prev) => ({ ...prev, foto_profil: reader.result as string }));
        setError("");
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (!form.nama.trim()) {
      setError("Nama tidak boleh kosong");
      return;
    }
    if (!form.email.trim()) {
      setError("Email tidak boleh kosong");
      return;
    }

    setSaving(true);
    try {
      const payload: Record<string, string> = {
        nama: form.nama,
        email: form.email,
        foto_profil: form.foto_profil,
      };
      
      if (form.password.trim()) {
        payload.password = form.password;
      }

      const res = await authAPI.updateMe(payload);
      
      // Update local storage so Header gets updated name and avatar
      localStorage.setItem("admin_name", res.data.nama);
      localStorage.setItem("admin_avatar", res.data.foto_profil || "");
      
      // Clear password field
      setForm((prev) => ({ ...prev, password: "" }));
      setSuccess("Profil berhasil diperbarui!");
      setTimeout(() => {
        setSuccess("");
        window.location.reload();
      }, 1500);
    } catch (err: any) {
      console.error(err);
      setError(err.response?.data?.detail || "Gagal memperbarui profil.");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <DashboardLayout title="Profil Admin">
        <div className="max-w-2xl bg-white border border-gray-200 rounded-2xl p-6 animate-pulse space-y-4">
          <div className="h-6 bg-gray-100 rounded w-1/4" />
          <div className="flex items-center gap-4 py-4">
            <div className="w-16 h-16 rounded-full bg-gray-100" />
            <div className="space-y-2">
              <div className="h-4 bg-gray-100 rounded w-24" />
              <div className="h-3 bg-gray-100 rounded w-32" />
            </div>
          </div>
          <div className="space-y-3">
            <div className="h-10 bg-gray-100 rounded" />
            <div className="h-10 bg-gray-100 rounded" />
            <div className="h-10 bg-gray-100 rounded" />
          </div>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout title="Profil Admin" subtitle="Kelola kredensial login dan informasi akun Anda">
      <div className="max-w-2xl">
        <form onSubmit={handleSave} className="bg-white border border-gray-200 rounded-2xl shadow-sm overflow-hidden">
          
          <div className="p-6 space-y-6">
            
            {error && (
              <div className="flex gap-2.5 items-start px-4 py-3 bg-red-50 border border-red-200 rounded-xl text-sm text-red-600">
                <AlertCircle size={16} className="shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            {success && (
              <div className="flex gap-2.5 items-start px-4 py-3 bg-emerald-50 border border-emerald-200 rounded-xl text-sm text-emerald-700">
                <CheckCircle2 size={16} className="shrink-0 mt-0.5" />
                <span>{success}</span>
              </div>
            )}

            {/* Avatar Upload */}
            <div className="flex flex-col sm:flex-row items-center gap-5 pb-2 border-b border-gray-100">
              <div className="relative group">
                <div className="w-20 h-20 rounded-full border-2 border-blue-500 overflow-hidden bg-slate-50 flex items-center justify-center text-slate-400 shadow-inner">
                  {form.foto_profil ? (
                    <img 
                      src={form.foto_profil} 
                      alt="Foto Profil" 
                      className="w-full h-full object-cover" 
                    />
                  ) : (
                    <User size={36} className="text-gray-300" />
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="absolute bottom-0 right-0 p-1.5 bg-blue-600 text-white rounded-full hover:bg-blue-700 transition-all hover:scale-105 shadow-md"
                  title="Upload Foto"
                >
                  <Camera size={12} />
                </button>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleFileChange}
                  className="hidden"
                />
              </div>

              <div className="text-center sm:text-left space-y-1">
                <h3 className="font-bold text-gray-900 text-sm">Foto Profil</h3>
                <p className="text-xs text-gray-400">format JPG, PNG atau GIF (Maks. 1MB)</p>
                {form.foto_profil && (
                  <button
                    type="button"
                    onClick={() => setForm(prev => ({ ...prev, foto_profil: "" }))}
                    className="text-xs text-red-500 hover:text-red-700 font-medium"
                  >
                    Hapus Foto
                  </button>
                )}
              </div>
            </div>

            {/* Nama */}
            <div>
              <label className="block text-xs font-semibold text-gray-400 uppercase mb-1.5">Nama Lengkap</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-gray-400">
                  <User size={16} />
                </div>
                <input
                  type="text"
                  value={form.nama}
                  onChange={(e) => setForm({ ...form, nama: e.target.value })}
                  placeholder="Nama Lengkap"
                  className="w-full pl-10 pr-3 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
                />
              </div>
            </div>

            {/* Email */}
            <div>
              <label className="block text-xs font-semibold text-gray-400 uppercase mb-1.5">Email</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-gray-400">
                  <Mail size={16} />
                </div>
                <input
                  type="email"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  placeholder="email@example.com"
                  className="w-full pl-10 pr-3 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
                />
              </div>
            </div>

            {/* Password */}
            <div>
              <label className="block text-xs font-semibold text-gray-400 uppercase mb-1.5">Password Baru</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-gray-400">
                  <Lock size={16} />
                </div>
                <input
                  type="password"
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                  placeholder="Kosongkan jika tidak ingin mengubah password"
                  className="w-full pl-10 pr-3 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
                />
              </div>
            </div>

            {/* Hak Akses (Read-only) */}
            <div>
              <label className="block text-xs font-semibold text-gray-400 uppercase mb-1.5">Hak Akses</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-gray-400">
                  <Shield size={16} />
                </div>
                <input
                  type="text"
                  value="Admin"
                  disabled
                  className="w-full pl-10 pr-3 py-2.5 border border-gray-200 rounded-xl text-sm bg-gray-50 text-gray-500 cursor-not-allowed"
                />
              </div>
            </div>

          </div>

          {/* Footer Form */}
          <div className="px-6 py-4 bg-gray-50 border-t border-gray-100 flex justify-end">
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-2 px-5 py-2.5 bg-blue-600 hover:bg-blue-500 text-white text-sm font-semibold rounded-xl disabled:opacity-50 transition-all shadow-sm"
            >
              <Save size={16} />
              {saving ? "Menyimpan..." : "Simpan Perubahan"}
            </button>
          </div>

        </form>
      </div>
    </DashboardLayout>
  );
}
