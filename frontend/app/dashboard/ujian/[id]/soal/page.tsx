// app/dashboard/ujian/[id]/soal/page.tsx — Input Soal & Rubrik per Ujian
"use client";
import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { ujianAPI } from "@/lib/api";
import { ArrowLeft, Info, AlertTriangle, Save, LogOut, X } from "lucide-react";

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
  const [savedSnapshot, setSavedSnapshot] = useState<string>(() =>
    JSON.stringify(Array.from({ length: 5 }, (_, i) => EMPTY_SOAL(i + 1)))
  );
  const [pendingNav, setPendingNav] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState("");
  const [activeTab, setActiveTab] = useState(0);

  const isDirty = JSON.stringify(soalList) !== savedSnapshot;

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
        setSavedSnapshot(JSON.stringify(merged));
      }
    })();
  }, [id]);

  // Peringatan saat menutup atau me-refresh tab browser jika ada perubahan yang belum disimpan
  useEffect(() => {
    if (!isDirty) return;
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = "";
    };
    window.addEventListener("beforeunload", handleBeforeUnload);
    return () => window.removeEventListener("beforeunload", handleBeforeUnload);
  }, [isDirty]);

  // Cegat klik navigasi link internal (misal menu Sidebar) jika ada perubahan yang belum disimpan
  useEffect(() => {
    if (!isDirty) return;
    const handleDocumentClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      const anchor = target?.closest("a");
      if (!anchor) return;
      const href = anchor.getAttribute("href");
      if (
        !href ||
        href.startsWith("#") ||
        href.startsWith("javascript:") ||
        anchor.target === "_blank"
      ) {
        return;
      }
      if (href === window.location.pathname) return;
      e.preventDefault();
      e.stopPropagation();
      setPendingNav(href);
    };
    document.addEventListener("click", handleDocumentClick, true);
    return () => document.removeEventListener("click", handleDocumentClick, true);
  }, [isDirty]);

  const updateSoal = (index: number, field: keyof Soal, value: string | number) => {
    setSoalList((prev) =>
      prev.map((s, i) => (i === index ? { ...s, [field]: value } : s))
    );
    setMsg("");
  };

  const totalBobot = soalList.reduce((sum, s) => sum + Number(s.bobot), 0);
  const isValidBobot = totalBobot === 100;

  const handleSave = async (): Promise<boolean> => {
    if (!isValidBobot) {
      setMsg(`❌ Total bobot harus 100 (saat ini: ${totalBobot})`);
      return false;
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
      return false;
    }
    const filledBobot = filledSoal.reduce((sum, s) => sum + Number(s.bobot), 0);
    if (filledBobot !== 100) {
      setMsg(`❌ Total bobot soal yang terisi harus 100 (saat ini: ${filledBobot}). Pastikan soal kosong berbobot 0.`);
      return false;
    }
    setSaving(true);
    try {
      await ujianAPI.saveSoal(parseInt(id as string), filledSoal);
      setSavedSnapshot(JSON.stringify(soalList));
      setMsg("✅ Soal berhasil disimpan!");
      return true;
    } catch {
      setMsg("❌ Gagal menyimpan soal");
      return false;
    } finally {
      setSaving(false);
    }
  };

  const executeNavigation = (dest: string) => {
    setPendingNav(null);
    if (dest === "__BACK__") {
      router.back();
    } else {
      router.push(dest);
    }
  };

  const handleSaveAndLeave = async () => {
    if (!pendingNav) return;
    const target = pendingNav;
    const ok = await handleSave();
    if (ok) {
      executeNavigation(target);
    } else {
      setPendingNav(null);
    }
  };

  return (
    <DashboardLayout
      title={`Kelola Soal — ${ujian?.nama || "Ujian"}`}
      subtitle="Input soal, kunci jawaban, rubrik, dan keyword penting"
    >
      <div className="flex items-center justify-between mb-5">
        <button
          onClick={() => {
            if (isDirty) {
              setPendingNav("__BACK__");
            } else {
              router.back();
            }
          }}
          className="inline-flex items-center gap-1.5 text-sm text-gray-500 hover:text-gray-800"
        >
          <ArrowLeft size={14} /> Kembali
        </button>

        {isDirty && (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium bg-amber-50 text-amber-700 border border-amber-200">
            <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse" />
            Perubahan belum disimpan
          </span>
        )}
      </div>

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
            onClick={() => {
              void handleSave();
            }}
            disabled={saving}
            className="px-5 py-2.5 bg-blue-600 text-white text-sm font-semibold rounded-lg hover:bg-blue-500 disabled:opacity-50"
          >
            {saving ? "Menyimpan..." : "Simpan Semua Soal"}
          </button>
        </div>
      </div>

      {/* Modal Konfirmasi Perubahan Belum Disimpan */}
      {pendingNav && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-gray-900/50 backdrop-blur-xs p-4">
          <div className="bg-white rounded-xl border border-gray-200 shadow-xl max-w-md w-full p-6">
            <div className="flex items-start justify-between gap-3 mb-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-amber-50 border border-amber-200 flex items-center justify-center text-amber-600 shrink-0">
                  <AlertTriangle size={20} />
                </div>
                <div>
                  <h3 className="text-base font-bold text-gray-900">
                    Soal Belum Disimpan
                  </h3>
                  <p className="text-xs text-gray-500">
                    Konfirmasi sebelum berpindah halaman
                  </p>
                </div>
              </div>
              <button
                onClick={() => setPendingNav(null)}
                className="text-gray-400 hover:text-gray-600 p-1 rounded-lg"
                aria-label="Tutup"
              >
                <X size={16} />
              </button>
            </div>

            <p className="text-sm text-gray-600 leading-relaxed mb-4">
              Anda memiliki perubahan soal, rubrik, atau bobot yang belum disimpan. Apakah Anda ingin menyimpan semua soal terlebih dahulu sebelum meninggalkan halaman ini?
            </p>

            {!isValidBobot && (
              <div className="mb-4 px-3.5 py-2.5 rounded-lg bg-amber-50 border border-amber-200 text-xs text-amber-800">
                <strong>Perhatian:</strong> Total bobot saat ini <strong>{totalBobot}/100</strong>. Agar soal dapat disimpan, pastikan total bobot tepat 100.
              </div>
            )}

            <div className="flex flex-col gap-2">
              <button
                onClick={handleSaveAndLeave}
                disabled={saving}
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-blue-600 text-white text-sm font-semibold rounded-lg hover:bg-blue-500 disabled:opacity-50"
              >
                <Save size={15} />
                {saving ? "Menyimpan..." : "Simpan & Tinggalkan Halaman"}
              </button>
              <button
                onClick={() => executeNavigation(pendingNav)}
                disabled={saving}
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-red-50 text-red-600 border border-red-200 text-sm font-semibold rounded-lg hover:bg-red-100 disabled:opacity-50"
              >
                <LogOut size={15} />
                Tinggalkan Tanpa Menyimpan
              </button>
              <button
                onClick={() => setPendingNav(null)}
                disabled={saving}
                className="w-full inline-flex items-center justify-center px-4 py-2.5 bg-white text-gray-700 border border-gray-200 text-sm font-medium rounded-lg hover:bg-gray-50 disabled:opacity-50"
              >
                Kembali Mengedit Soal
              </button>
            </div>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}
