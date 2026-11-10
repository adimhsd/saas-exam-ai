// app/dashboard/ujian/[id]/soal/page.tsx — Input Soal & Rubrik per Ujian
"use client";
import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { ujianAPI } from "@/lib/api";
import { ArrowLeft, Info } from "lucide-react";

interface Soal {
  nomor: number;
  pertanyaan: string;
  bobot: number;
  kunci_jawaban: string;
  rubrik: string;
  keyword_penting: string;
}

const EMPTY_SOAL = (nomor: number, defaultBobot = 20): Soal => ({
  nomor,
  pertanyaan: "",
  bobot: defaultBobot,
  kunci_jawaban: "",
  rubrik: "",
  keyword_penting: "",
});

export default function SoalPage() {
  const { id } = useParams();
  const router = useRouter();
  const [ujian, setUjian] = useState<Record<string, unknown> | null>(null);
  const [soalList, setSoalList] = useState<Soal[]>(
    Array.from({ length: 5 }, (_, i) => EMPTY_SOAL(i + 1))
  );
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState("");
  const [activeTab, setActiveTab] = useState(0);

  useEffect(() => {
    (async () => {
      const [ujianRes, soalRes] = await Promise.allSettled([
        ujianAPI.getById(parseInt(id as string)),
        ujianAPI.getSoal(parseInt(id as string)),
      ]);
      if (ujianRes.status === "fulfilled") setUjian(ujianRes.value.data);
      if (soalRes.status === "fulfilled" && soalRes.value.data?.length > 0) {
        const fetched = (soalRes.value.data as any[]).map((s) => ({
          ...s,
          keyword_penting: Array.isArray(s.keyword_penting)
            ? s.keyword_penting.join(", ")
            : (s.keyword_penting || ""),
        }));
        // Merge dengan empty soal (max 5 soal) — slot kosong diberi bobot 0 agar tidak kembali ke default 20
        const merged = Array.from({ length: 5 }, (_, i) => {
          const found = fetched.find((s) => s.nomor === i + 1);
          return found || EMPTY_SOAL(i + 1, 0);
        });
        setSoalList(merged);
      }
    })();
  }, [id]);

  const updateSoal = (index: number, field: keyof Soal, value: string | number) => {
    setSoalList((prev) =>
      prev.map((s, i) => (i === index ? { ...s, [field]: value } : s))
    );
    setMsg("");
  };

  const totalBobot = soalList.reduce((sum, s) => sum + Number(s.bobot), 0);
  const isValidBobot = totalBobot === 100;

  const handleSave = async () => {
    if (!isValidBobot) {
      setMsg(`❌ Total bobot harus 100 (saat ini: ${totalBobot})`);
      return;
    }
    const filledSoal = soalList
      .filter((s) => s.pertanyaan.trim())
      .map((s) => ({
        ...s,
        keyword_penting: typeof s.keyword_penting === "string"
          ? s.keyword_penting.split(",").map((k) => k.trim()).filter(Boolean)
          : (s.keyword_penting || []),
      }));
    if (filledSoal.length === 0) {
      setMsg("❌ Minimal harus ada 1 soal yang diisi");
      return;
    }
    const filledBobot = filledSoal.reduce((sum, s) => sum + Number(s.bobot), 0);
    if (filledBobot !== 100) {
      setMsg(`❌ Total bobot soal yang terisi harus 100 (saat ini: ${filledBobot}). Pastikan soal kosong berbobot 0.`);
      return;
    }
    setSaving(true);
    try {
      await ujianAPI.saveSoal(parseInt(id as string), filledSoal);
      setMsg("✅ Soal berhasil disimpan!");
    } catch {
      setMsg("❌ Gagal menyimpan soal");
    } finally {
      setSaving(false);
    }
  };

  return (
    <DashboardLayout
      title={`Kelola Soal — ${ujian?.nama || "Ujian"}`}
      subtitle="Input soal, kunci jawaban, rubrik, dan keyword penting"
    >
      <button
        onClick={() => router.back()}
        className="inline-flex items-center gap-1.5 text-sm text-gray-500 hover:text-gray-800 mb-5"
      >
        <ArrowLeft size={14} /> Kembali
      </button>

      {/* Bobot summary */}
      <div className={`mb-5 flex items-center gap-3 px-5 py-3 rounded-xl border ${
        isValidBobot ? "bg-emerald-50 border-emerald-200" : "bg-amber-50 border-amber-200"
      }`}>
        <Info size={16} className={isValidBobot ? "text-emerald-600" : "text-amber-600"} />
        <p className={`text-sm font-medium ${isValidBobot ? "text-emerald-700" : "text-amber-700"}`}>
          Total bobot saat ini: <strong>{totalBobot}/100</strong>
          {isValidBobot ? " ✓ Valid" : " — Harus tepat 100"}
        </p>
      </div>

      {/* Tab soal */}
      <div className="flex gap-1 mb-5 bg-gray-100 p-1 rounded-xl w-fit">
        {soalList.map((s, i) => (
          <button
            key={i}
            onClick={() => setActiveTab(i)}
            className={`px-4 py-2 text-sm rounded-lg font-medium transition-all ${
              activeTab === i
                ? "bg-white text-gray-900 shadow-sm"
                : "text-gray-500 hover:text-gray-700"
            } ${s.pertanyaan ? "after:content-[''] relative" : ""}`}
          >
            Soal {i + 1}
            {s.pertanyaan && (
              <span className="ml-1.5 w-1.5 h-1.5 rounded-full bg-emerald-500 inline-block" />
            )}
          </button>
        ))}
      </div>

      {/* Form soal aktif */}
      <div className="bg-white rounded-xl border border-gray-200 p-6 space-y-5">
        <div className="flex items-center justify-between">
          <h3 className="font-semibold text-gray-900">Soal {activeTab + 1}</h3>
          <div className="flex items-center gap-2">
            <label className="text-sm text-gray-500">Bobot:</label>
            <input
              type="number"
              value={soalList[activeTab].bobot}
              onChange={(e) => updateSoal(activeTab, "bobot", parseInt(e.target.value) || 0)}
              min={0}
              max={100}
              className="w-16 px-2 py-1 border border-gray-200 rounded-lg text-sm text-center font-bold focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <span className="text-sm text-gray-400">poin</span>
          </div>
        </div>

        {[
          { key: "pertanyaan", label: "Pertanyaan *", rows: 3, placeholder: "Tuliskan soal ujian di sini..." },
          { key: "kunci_jawaban", label: "Kunci Jawaban *", rows: 3, placeholder: "Tuliskan kunci jawaban lengkap yang diharapkan..." },
          { key: "rubrik", label: "Rubrik Penilaian *", rows: 3, placeholder: "Contoh: 5 poin = definisi benar dan lengkap. 3 poin = definisi benar tapi kurang lengkap. 0 poin = tidak menjawab." },
          { key: "keyword_penting", label: "Keyword Penting (pisahkan dengan koma)", rows: 2, placeholder: "Contoh: sistem informasi, komponen, hardware, software, data" },
        ].map((field) => (
          <div key={field.key}>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">
              {field.label}
            </label>
            <textarea
              id={`soal-${activeTab}-${field.key}`}
              value={soalList[activeTab][field.key as keyof Soal] as string}
              onChange={(e) => updateSoal(activeTab, field.key as keyof Soal, e.target.value)}
              rows={field.rows}
              placeholder={field.placeholder}
              className="w-full px-3 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 resize-y leading-relaxed"
            />
          </div>
        ))}

        {/* GPT Prompt Preview */}
        {soalList[activeTab].pertanyaan && (
          <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
            <p className="text-xs font-semibold text-gray-400 uppercase mb-2">Preview Prompt GPT</p>
            <p className="text-xs text-gray-600 font-mono leading-relaxed whitespace-pre-wrap">{`Nilai jawaban mahasiswa untuk soal berikut:
Soal: ${soalList[activeTab].pertanyaan}
Bobot: ${soalList[activeTab].bobot} poin
Kunci: ${soalList[activeTab].kunci_jawaban || "[belum diisi]"}
Rubrik: ${soalList[activeTab].rubrik || "[belum diisi]"}
Keywords: ${soalList[activeTab].keyword_penting || "[belum diisi]"}`}</p>
          </div>
        )}
      </div>

      {/* Navigation soal & save */}
      <div className="mt-5 flex items-center justify-between">
        <div className="flex gap-2">
          <button
            onClick={() => setActiveTab((t) => Math.max(0, t - 1))}
            disabled={activeTab === 0}
            className="px-3 py-2 text-sm bg-white border border-gray-200 rounded-lg disabled:opacity-40 hover:bg-gray-50"
          >
            ← Soal Sebelumnya
          </button>
          <button
            onClick={() => setActiveTab((t) => Math.min(4, t + 1))}
            disabled={activeTab === 4}
            className="px-3 py-2 text-sm bg-white border border-gray-200 rounded-lg disabled:opacity-40 hover:bg-gray-50"
          >
            Soal Berikutnya →
          </button>
        </div>

        <div className="flex items-center gap-3">
          {msg && (
            <span className={`text-sm font-medium ${msg.startsWith("✅") ? "text-emerald-600" : "text-red-500"}`}>
              {msg}
            </span>
          )}
          <button
            id="btn-simpan-soal"
            onClick={handleSave}
            disabled={saving}
            className="px-5 py-2.5 bg-blue-600 text-white text-sm font-semibold rounded-lg hover:bg-blue-500 disabled:opacity-50"
          >
            {saving ? "Menyimpan..." : "Simpan Semua Soal"}
          </button>
        </div>
      </div>
    </DashboardLayout>
  );
}
