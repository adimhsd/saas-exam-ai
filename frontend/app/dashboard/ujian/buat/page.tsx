// app/dashboard/ujian/buat/page.tsx — Form Buat Ujian Baru
"use client";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { ujianAPI, mataKuliahAPI, mahasiswaAPI } from "@/lib/api";
import { ArrowLeft, CheckCircle, Copy, X } from "lucide-react";

export default function BuatUjianPage() {
  const router = useRouter();
  const [mataKuliahList, setMataKuliahList] = useState<Record<string, unknown>[]>([]);
  const [kelasList, setKelasList] = useState<string[]>([]);
  const [selectedKelas, setSelectedKelas] = useState<string[]>([]);
  const [kelasInput, setKelasInput] = useState("");
  const [form, setForm] = useState({
    mata_kuliah_id: "",
    nama: "",
    batas_waktu: "",
  });
  const [createdUjian, setCreatedUjian] = useState<Record<string, unknown> | null>(null);
  const [checklist, setChecklist] = useState({
    soalInput: false,
    rubrikLengkap: false,
    totalBobot: false,
    mahasiswaImport: false,
    batasWaktu: false,
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    mataKuliahAPI.list().then((res) => setMataKuliahList(res.data || []));
    mahasiswaAPI.kelasList().then((res) => setKelasList(res.data || [])).catch(() => {});
  }, []);

  // Update checklist otomatis
  useEffect(() => {
    setChecklist((prev) => ({
      ...prev,
      batasWaktu: !!form.batas_waktu,
    }));
  }, [form.batas_waktu]);

  const allChecklistDone = Object.values(checklist).every(Boolean);

  /** Toggle pilihan kelas — klik lagi untuk deselect */
  const toggleKelas = (k: string) => {
    setSelectedKelas((prev) =>
      prev.includes(k) ? prev.filter((x) => x !== k) : [...prev, k]
    );
  };

  /** Tambah kelas manual (ketik lalu Enter / klik tombol +) */
  const addManualKelas = () => {
    const trimmed = kelasInput.trim();
    if (trimmed && !selectedKelas.includes(trimmed)) {
      setSelectedKelas((prev) => [...prev, trimmed]);
    }
    setKelasInput("");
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
        batas_waktu: form.batas_waktu,
      });
      setCreatedUjian(res.data);
    } catch {
      setError("Gagal membuat ujian. Coba lagi.");
    } finally {
      setSaving(false);
    }
  };

  const handleActivate = async () => {
    if (!createdUjian) return;
    setSaving(true);
    try {
      await ujianAPI.activate(createdUjian.id as number);
      router.push("/dashboard/ujian");
    } catch {
      setError("Gagal mengaktifkan ujian");
    } finally {
      setSaving(false);
    }
  };

  const uploadURL = createdUjian
    ? `${typeof window !== "undefined" ? window.location.origin : ""}/upload/${createdUjian.upload_url_token}`
    : "";

  const copyURL = () => {
    navigator.clipboard.writeText(uploadURL);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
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
        {!createdUjian ? (
          /* ── Form Input ── */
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
        ) : (
          /* ── Setelah Ujian Dibuat — Checklist & URL ── */
          <div className="space-y-5">
            <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-5">
              <div className="flex items-center gap-2 mb-2">
                <CheckCircle size={20} className="text-emerald-600" />
                <p className="font-semibold text-emerald-800">Ujian berhasil dibuat!</p>
              </div>
              <p className="text-sm text-emerald-700">
                <strong>{createdUjian.nama as string}</strong> tersimpan sebagai DRAFT.
                Lengkapi checklist di bawah, lalu aktifkan ujian.
              </p>
              {(createdUjian.kelas as string) && (
                <p className="text-xs text-emerald-600 mt-1.5">
                  Kelas:{" "}
                  <span className="font-semibold">{createdUjian.kelas as string}</span>
                </p>
              )}
            </div>

            {/* Checklist */}
            <div className="bg-white rounded-xl border border-gray-200 p-5">
              <h3 className="font-semibold text-sm text-gray-900 mb-4">
                ✅ Checklist Sebelum Aktifkan Ujian
              </h3>
              <div className="space-y-3">
                {[
                  {
                    key: "soalInput" as const,
                    label: "Soal sudah diinput",
                    action: (
                      <a
                        href={`/dashboard/ujian/${createdUjian.id}/soal`}
                        className="text-xs text-blue-600 hover:underline"
                      >
                        Input Soal →
                      </a>
                    ),
                  },
                  { key: "rubrikLengkap" as const, label: "Semua soal punya rubrik dan kunci jawaban" },
                  { key: "totalBobot" as const, label: "Total bobot = 100" },
                  {
                    key: "mahasiswaImport" as const,
                    label: "Daftar mahasiswa sudah diimport",
                    action: (
                      <a
                        href="/dashboard/mahasiswa"
                        className="text-xs text-blue-600 hover:underline"
                      >
                        Import Mahasiswa →
                      </a>
                    ),
                  },
                  { key: "batasWaktu" as const, label: "Batas waktu sudah diset" },
                ].map((item) => (
                  <div key={item.key} className="flex items-center gap-3">
                    <button
                      onClick={() =>
                        setChecklist((prev) => ({
                          ...prev,
                          [item.key]: !prev[item.key],
                        }))
                      }
                      className={`w-5 h-5 rounded border-2 flex items-center justify-center shrink-0 transition-colors ${
                        checklist[item.key]
                          ? "bg-emerald-500 border-emerald-500"
                          : "border-gray-300"
                      }`}
                    >
                      {checklist[item.key] && (
                        <svg className="w-3 h-3 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                        </svg>
                      )}
                    </button>
                    <span
                      className={`text-sm flex-1 ${
                        checklist[item.key] ? "text-gray-400 line-through" : "text-gray-700"
                      }`}
                    >
                      {item.label}
                    </span>
                    {item.action}
                  </div>
                ))}
              </div>
            </div>

            {/* Tombol aktifkan */}
            <button
              id="btn-aktifkan-ujian"
              onClick={handleActivate}
              disabled={!allChecklistDone || saving}
              className="w-full py-3 bg-emerald-600 text-white font-semibold rounded-xl hover:bg-emerald-500 disabled:bg-gray-200 disabled:text-gray-400 disabled:cursor-not-allowed text-sm transition-all"
            >
              {saving ? "Mengaktifkan..." : "🚀 Aktifkan Ujian"}
            </button>

            {!allChecklistDone && (
              <p className="text-xs text-center text-gray-400">
                Centang semua checklist untuk mengaktifkan ujian
              </p>
            )}

            {/* URL Upload */}
            <div className="bg-gray-50 border border-gray-200 rounded-xl p-4">
              <p className="text-xs font-semibold text-gray-500 mb-2 uppercase">
                URL Form Upload Mahasiswa
              </p>
              <div className="flex items-center gap-2">
                <code className="flex-1 text-xs text-gray-700 bg-white px-3 py-2 rounded-lg border border-gray-200 truncate">
                  {uploadURL}
                </code>
                <button
                  onClick={copyURL}
                  className="flex items-center gap-1.5 px-3 py-2 text-xs bg-blue-600 text-white rounded-lg hover:bg-blue-500 shrink-0"
                >
                  {copied ? <><CheckCircle size={12} /> Tersalin!</> : <><Copy size={12} /> Copy</>}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
