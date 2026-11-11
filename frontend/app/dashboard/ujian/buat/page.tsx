// app/dashboard/ujian/buat/page.tsx — Form Buat Ujian Baru
"use client";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { ujianAPI, mataKuliahAPI, mahasiswaAPI } from "@/lib/api";
import { ArrowLeft, X } from "lucide-react";

export default function BuatUjianPage() {
  const router = useRouter();
  const [mataKuliahList, setMataKuliahList] = useState<Record<string, unknown>[]>([]);
  const [kelasList, setKelasList] = useState<string[]>([]);
  const [selectedKelas, setSelectedKelas] = useState<string[]>([]);
  const [form, setForm] = useState({
    mata_kuliah_id: "",
    nama: "",
    batas_waktu: "",
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    mataKuliahAPI.list().then((res) => setMataKuliahList(res.data || []));
    mahasiswaAPI.kelasList().then((res) => setKelasList(res.data || [])).catch(() => {});
  }, []);

  /** Toggle pilihan kelas — klik lagi untuk deselect */
  const toggleKelas = (k: string) => {
    setSelectedKelas((prev) =>
      prev.includes(k) ? prev.filter((x) => x !== k) : [...prev, k]
    );
  };

  const handleCreate = async () => {
    if (!form.mata_kuliah_id || !form.nama || !form.batas_waktu || selectedKelas.length === 0) {
      setError("Mata kuliah, nama ujian, kelas, dan batas waktu wajib diisi");
      return;
    }
    setSaving(true);
    setError("");
    try {
      const res = await ujianAPI.create({
        mata_kuliah_id: parseInt(form.mata_kuliah_id),
        nama: form.nama,
        kelas: selectedKelas.join(", "),
        batas_upload_selesai: new Date(form.batas_waktu).toISOString(),
      });
      router.push(`/dashboard/ujian/${res.data.id}`);
    } catch {
      setError("Gagal membuat ujian. Coba lagi.");
      setSaving(false);
    }
  };

  return (
    <DashboardLayout title="Buat Ujian Baru">
      <button
        onClick={() => router.back()}
        className="inline-flex items-center gap-1.5 text-sm text-gray-500 hover:text-gray-800 mb-5"
      >
        <ArrowLeft size={14} /> Kembali
      </button>

      <div className="max-w-2xl">
        {/* ── Form Input ── */}
        <div className="bg-white rounded-xl border border-gray-200 p-6 space-y-5">
          <h2 className="font-semibold text-gray-900">Informasi Ujian</h2>

          {error && (
            <div className="px-4 py-3 bg-red-50 border border-red-200 rounded-lg text-sm text-red-600">
              {error}
            </div>
          )}

          {/* Mata Kuliah */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">
              Mata Kuliah *
            </label>
            <select
              id="select-mata-kuliah"
              value={form.mata_kuliah_id}
              onChange={(e) => setForm({ ...form, mata_kuliah_id: e.target.value })}
              className="w-full px-3 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="">— Pilih Mata Kuliah —</option>
              {mataKuliahList.map((mk) => (
                <option key={mk.id as number} value={String(mk.id)}>
                  {mk.kode as string} — {mk.nama as string}
                </option>
              ))}
            </select>
          </div>

          {/* Nama Ujian */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">
              Nama Ujian *
            </label>
            <input
              id="input-nama-ujian"
              type="text"
              value={form.nama}
              onChange={(e) => setForm({ ...form, nama: e.target.value })}
              placeholder="Contoh: Ujian Tengah Semester"
              className="w-full px-3 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          {/* ── Multi-select Kelas ── */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">
              Kelas *
            </label>

            {/* Chip kelas yang sudah dipilih */}
            {selectedKelas.length > 0 && (
              <div className="flex flex-wrap gap-1.5 mb-2.5 p-2.5 bg-blue-50 rounded-lg border border-blue-100">
                {selectedKelas.map((k) => (
                  <span
                    key={k}
                    className="inline-flex items-center gap-1 px-2.5 py-1 bg-blue-600 text-white text-xs font-medium rounded-full"
                  >
                    {k}
                    <button
                      type="button"
                      onClick={() => toggleKelas(k)}
                      className="hover:opacity-70 transition-opacity"
                      title={`Hapus kelas ${k}`}
                    >
                      <X size={10} />
                    </button>
                  </span>
                ))}
              </div>
            )}

            {/* Tombol pilih kelas dari daftar mahasiswa */}
            {kelasList.length > 0 ? (
              <div className="mb-3">
                <p className="text-xs text-gray-400 mb-1.5">
                  Kelas dari data mahasiswa:
                </p>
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
              <p className="text-xs text-amber-600 bg-amber-50 border border-amber-200 rounded-lg px-3 py-2 mb-3">
                ⚠ Belum ada data kelas dari mahasiswa. Harap import data mahasiswa terlebih dahulu di menu Mahasiswa.
              </p>
            )}
          </div>

          {/* Batas Waktu */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">
              Batas Waktu Upload *
            </label>
            <input
              id="input-batas-waktu"
              type="datetime-local"
              value={form.batas_waktu}
              onChange={(e) => setForm({ ...form, batas_waktu: e.target.value })}
              className="w-full px-3 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <button
            id="btn-buat-ujian"
            onClick={handleCreate}
            disabled={saving}
            className="w-full py-3 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-500 disabled:opacity-50 text-sm"
          >
            {saving ? "Membuat..." : "Buat Ujian"}
          </button>
        </div>
      </div>
    </DashboardLayout>
  );
}
