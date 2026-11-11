// app/dashboard/hasil/[submission_id]/page.tsx — Detail Hasil Per Mahasiswa
"use client";
import { useState, useEffect, useRef } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { ConfirmModal } from "@/components/ui/ConfirmModal";
import { hasilAPI, submissionAPI } from "@/lib/api";
import { getNilaiPredikat, getConfidenceColor } from "@/lib/utils";
import { ArrowLeft, ExternalLink, Mail, Edit2, Save, Sparkles, Maximize2, Minimize2 } from "lucide-react";

const getJawabanBersihFormatted = (jawabanBersih: any): string => {
  if (!jawabanBersih) return "Teks hasil perbaikan AI tidak tersedia.";
  if (typeof jawabanBersih === "string") return jawabanBersih;
  if (typeof jawabanBersih === "object") {
    return Object.entries(jawabanBersih)
      .sort(([numA], [numB]) => Number(numA) - Number(numB))
      .map(([num, text]) => `Soal ${num}:\n${text}`)
      .join("\n\n");
  }
  return String(jawabanBersih);
};

export default function HasilDetailPage() {
  const { submission_id } = useParams();
  const [data, setData] = useState<Record<string, unknown> | null>(null);
  const [loading, setLoading] = useState(true);
  const [editedScores, setEditedScores] = useState<Record<number, number>>({});
  const [saving, setSaving] = useState(false);
  const [savingScores, setSavingScores] = useState(false);
  const [showResetModal, setShowResetModal] = useState(false);
  const [showEmailSentModal, setShowEmailSentModal] = useState(false);
  const [msg, setMsg] = useState("");
  const [scoreMsg, setScoreMsg] = useState("");
  const [isExpandedText, setIsExpandedText] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const inputRefs = useRef<Record<number, HTMLInputElement | null>>({});

  const initScoresFromData = (detailData: Record<string, unknown>) => {
    const hJson = (detailData?.hasil_json as Record<string, unknown>) || {};
    const sList = (hJson.soal as Record<string, unknown>[]) || [];
    const initial: Record<number, number> = {};
    sList.forEach((s) => {
      const nomor = Number(s.nomor);
      initial[nomor] = Number(s.skor ?? 0);
    });
    setEditedScores(initial);
  };

  useEffect(() => {
    (async () => {
      try {
        const res = await hasilAPI.getById(parseInt(submission_id as string));
        setData(res.data);
        initScoresFromData(res.data);
      } finally {
        setLoading(false);
      }
    })();
  }, [submission_id]);

  useEffect(() => {
    if (isExpandedText && textareaRef.current) {
      textareaRef.current.style.height = "auto";
      textareaRef.current.style.height = `${textareaRef.current.scrollHeight + 16}px`;
    } else if (!isExpandedText && textareaRef.current) {
      textareaRef.current.style.height = "300px";
    }
  }, [isExpandedText, data]);

  const handleScoreChange = (nomor: number, rawValue: string, maxSkor: number) => {
    const parsed = rawValue === "" ? 0 : Number(rawValue);
    const clamped = Math.max(0, Math.min(maxSkor, isNaN(parsed) ? 0 : parsed));
    setEditedScores((prev) => ({
      ...prev,
      [nomor]: clamped,
    }));
    setScoreMsg("");
  };

  const saveAllScores = async () => {
    setSavingScores(true);
    setScoreMsg("");
    try {
      const payload = Object.entries(editedScores).map(([nomor, skor]) => ({
        nomor: Number(nomor),
        skor: Number(skor),
      }));
      const res = await hasilAPI.updateAllScores(parseInt(submission_id as string), payload);
      setData(res.data);
      initScoresFromData(res.data);
      setScoreMsg("✅ Perubahan nilai berhasil disimpan ke database. Anda kini dapat mengirim ulang email ke mahasiswa.");
      setMsg("✅ Nilai akhir berhasil diperbarui di database");
    } catch {
      setScoreMsg("❌ Gagal menyimpan perubahan nilai ke database.");
    } finally {
      setSavingScores(false);
    }
  };

  const resendEmail = async () => {
    setSaving(true);
    setMsg("");
    try {
      if (hasUnsavedScoreChanges) {
        const payload = Object.entries(editedScores).map(([nomor, skor]) => ({
          nomor: Number(nomor),
          skor: Number(skor),
        }));
        const res = await hasilAPI.updateAllScores(parseInt(submission_id as string), payload);
        setData(res.data);
        initScoresFromData(res.data);
      }
      await submissionAPI.resendEmail(parseInt(submission_id as string));
      setData((prev) => (prev ? { ...prev, email_status: "SENT" } : prev));
      setMsg("✅ Email terkirim");
      setShowEmailSentModal(true);
    } catch {
      setMsg("❌ Gagal mengirim email");
    } finally {
      setSaving(false);
    }
  };

  const resetSubmission = async () => {
    setSaving(true);
    try {
      await submissionAPI.reset(parseInt(submission_id as string));
      setShowResetModal(false);
      setMsg("✅ Submission berhasil di-reset. Mengalihkan...");
      setTimeout(() => {
        window.location.href = "/dashboard/hasil";
      }, 1500);
    } catch {
      setShowResetModal(false);
      setMsg("❌ Gagal me-reset submission");
      setSaving(false);
    }
  };

  if (loading) return (
    <DashboardLayout title="Detail Hasil">
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600" />
      </div>
    </DashboardLayout>
  );

  if (!data) return (
    <DashboardLayout title="Detail Hasil">
      <div className="text-center py-12 text-gray-400">Data tidak ditemukan</div>
    </DashboardLayout>
  );

  const hasilJson = (data.hasil_json as Record<string, unknown>) || {};
  const soalList = (hasilJson.soal as Record<string, unknown>[]) || [];
  const totalMaks = (hasilJson.total_skor_maksimal as number) || 100;

  // Hitung nilai akhir otomatis dari penjumlahan nilai setiap soal
  const liveTotalSkorRaw = soalList.reduce((acc, s) => {
    const nomor = Number(s.nomor);
    const currentSkor = editedScores[nomor] !== undefined ? editedScores[nomor] : Number(s.skor ?? 0);
    return acc + currentSkor;
  }, 0);
  const totalSkor = Number.isInteger(liveTotalSkorRaw)
    ? liveTotalSkorRaw
    : Number(liveTotalSkorRaw.toFixed(2));

  const hasUnsavedScoreChanges = soalList.some((s) => {
    const nomor = Number(s.nomor);
    return editedScores[nomor] !== undefined && Number(editedScores[nomor]) !== Number(s.skor ?? 0);
  });

  const persen = (totalSkor / totalMaks) * 100;
  const predikat = getNilaiPredikat(persen);
  const formattedCleanText = getJawabanBersihFormatted(hasilJson?.jawaban_bersih);

  return (
    <DashboardLayout title="Detail Hasil Penilaian">
      {/* Back */}
      <Link
        href="/dashboard/hasil"
        className="inline-flex items-center gap-1.5 text-sm text-gray-500 hover:text-gray-800 mb-5"
      >
        <ArrowLeft size={14} /> Kembali ke Daftar Hasil
      </Link>

      {/* Teks Hasil Perbaikan AI (GPT) */}
      <div className="bg-white rounded-xl border border-gray-200 p-5 shadow-sm mb-5">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <h3 className="font-bold text-sm text-gray-900 flex items-center gap-2">
            <Sparkles size={16} className="text-emerald-500 animate-pulse" />
            <span>Teks Hasil Perbaikan AI (Restrukturisasi & Koreksi Typo)</span>
            <span className="text-xs px-2 py-0.5 bg-emerald-50 text-emerald-700 rounded-full font-medium border border-emerald-200">
              ChatGPT Cleaned
            </span>
          </h3>
          <div className="flex items-center gap-2">
            <span className="text-xs text-gray-400 hidden sm:inline">
              Tarik sudut kanan bawah kotak untuk memperluas area teks
            </span>
            <button
              type="button"
              onClick={() => setIsExpandedText((prev) => !prev)}
              className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium text-blue-600 bg-blue-50 hover:bg-blue-100 border border-blue-200 rounded-lg transition-colors"
            >
              {isExpandedText ? (
                <>
                  <Minimize2 size={12} /> Ringkas Kotak Teks
                </>
              ) : (
                <>
                  <Maximize2 size={12} /> Tampilkan Semua Teks
                </>
              )}
            </button>
          </div>
        </div>
        <textarea
          ref={textareaRef}
          readOnly
          value={formattedCleanText}
          style={{ height: "300px" }}
          className="w-full min-h-[180px] resize-y px-4 py-3 bg-gray-50 border border-gray-200 rounded-lg text-sm text-gray-700 font-mono leading-relaxed focus:outline-none focus:ring-1 focus:ring-blue-300"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Left: Info + Nilai */}
        <div className="lg:col-span-1 space-y-4">
          {/* Info mahasiswa */}
          <div className="bg-white rounded-xl border border-gray-200 p-5 shadow-sm">
            <p className="text-xs font-semibold text-gray-400 uppercase mb-3">Identitas</p>
            <p className="font-bold text-lg text-gray-900">{data.nama_mahasiswa as string}</p>
            <p className="text-gray-500 text-sm">NIM: {data.nim as string}</p>
            <p className="text-gray-500 text-sm mt-1">{data.nama_mk as string}</p>
            <p className="text-gray-700 text-sm font-medium">{data.nama_ujian as string}</p>
            
            {data.ocr_confidence !== undefined && data.ocr_confidence !== null && (
              <div className="mt-3 pt-3 border-t border-gray-100 flex items-center justify-between">
                <span className="text-xs text-gray-500 font-medium">Confidence OCR</span>
                <span className={`text-sm font-bold font-mono ${getConfidenceColor(Number(data.ocr_confidence))}`}>
                  {(Number(data.ocr_confidence) * 100).toFixed(1)}%
                </span>
              </div>
            )}

            {!!data.file_url && (
              <div className="mt-3">
                <a
                  href={data.file_url as string}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-sm text-blue-600 hover:underline"
                >
                  <ExternalLink size={13} /> Lihat PDF
                </a>
              </div>
            )}
          </div>

          {/* Nilai total */}
          <div className="bg-white rounded-xl border border-gray-200 p-5 text-center shadow-sm">
            <p className="text-xs font-semibold text-gray-400 uppercase mb-3">Nilai Akhir</p>
            <div className="text-6xl font-black text-gray-900 leading-none">
              {totalSkor}
            </div>
            <div className="text-gray-400 text-lg">/{totalMaks}</div>
            <div className={`mt-2 text-base font-bold ${predikat.color}`}>
              {predikat.label}
            </div>
            {hasUnsavedScoreChanges && (
              <div className="mt-2">
                <span className="text-xs px-2.5 py-1 bg-amber-50 text-amber-700 border border-amber-200 rounded-full font-medium">
                  Belum disimpan ke DB
                </span>
              </div>
            )}
            <div className="mt-2">
              {data.is_sementara ? (
                <span className="text-xs px-3 py-1 bg-yellow-100 text-yellow-700 rounded-full font-semibold">
                  ⚠ Sementara
                </span>
              ) : (
                <span className="text-xs px-3 py-1 bg-emerald-100 text-emerald-700 rounded-full font-semibold">
                  ✓ Final
                </span>
              )}
            </div>
          </div>

          {/* Email status + resend */}
          <div className="bg-white rounded-xl border border-gray-200 p-5 shadow-sm">
            <p className="text-xs font-semibold text-gray-400 uppercase mb-3">Status Email</p>
            <p className={`text-sm font-semibold mb-3 ${
              data.email_status === "SENT" ? "text-emerald-600" :
              data.email_status === "FAILED" ? "text-red-500" : "text-gray-400"
            }`}>
              {data.email_status === "SENT" ? "✓ Email Terkirim" :
               data.email_status === "FAILED" ? "✗ Pengiriman Gagal" : "— Belum Dikirim"}
            </p>
            <button
              onClick={resendEmail}
              disabled={saving || savingScores}
              className="w-full flex items-center justify-center gap-2 py-2 text-sm bg-blue-50 text-blue-600 border border-blue-200 rounded-lg hover:bg-blue-100 disabled:opacity-50 font-medium transition-colors"
            >
              <Mail size={14} />
              {saving ? "Mengirim Email..." : "Kirim Ulang Email"}
            </button>
            {msg && (
              <div className={`mt-2.5 px-3 py-2 rounded-lg text-xs font-semibold flex items-center justify-center border ${
                msg.startsWith("✅")
                  ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                  : "bg-red-50 text-red-600 border-red-200"
              }`}>
                {msg}
              </div>
            )}
          </div>

          {/* Danger Zone / Reset Submission */}
          <div className="bg-white rounded-xl border border-red-100 p-5 shadow-sm">
            <p className="text-xs font-bold text-red-500 uppercase mb-2">Zona Bahaya</p>
            <p className="text-xs text-gray-500 mb-3 leading-relaxed">
              Mahasiswa salah mengunggah berkas? Reset submission ini agar ia dapat mengunggah kembali lembar jawabannya dari awal.
            </p>
            <button
              onClick={() => setShowResetModal(true)}
              disabled={saving}
              className="w-full flex items-center justify-center gap-2 py-2 text-sm bg-red-50 text-red-600 border border-red-200 rounded-lg hover:bg-red-100 disabled:opacity-50 font-bold transition-colors"
            >
              Izinkan Upload Ulang (Reset)
            </button>
          </div>
        </div>

        {/* Right: Detail per soal */}
        <div className="lg:col-span-2">
          <div className="bg-white rounded-xl border border-gray-200 overflow-hidden shadow-sm">
            <div className="px-5 py-4 border-b border-gray-100 flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="font-semibold text-sm text-gray-900">
                  Detail Penilaian Per Soal
                </h3>
                <p className="text-xs text-gray-500 mt-0.5">
                  Ubah nilai pada kolom angka di bawah untuk menghitung ulang nilai akhir secara otomatis.
                </p>
              </div>
              <div className="flex items-center gap-3">
                <div className="text-right">
                  <span className="text-xs text-gray-400 block">Total Otomatis</span>
                  <span className="text-sm font-black text-gray-900">
                    {totalSkor} <span className="text-gray-400 font-normal">/ {totalMaks}</span>
                  </span>
                </div>
                <button
                  type="button"
                  onClick={saveAllScores}
                  disabled={savingScores}
                  className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold transition-colors shadow-sm ${
                    hasUnsavedScoreChanges
                      ? "bg-blue-600 text-white hover:bg-blue-700"
                      : "bg-emerald-600 text-white hover:bg-emerald-700"
                  } disabled:opacity-50`}
                >
                  <Save size={15} />
                  {savingScores ? "Menyimpan..." : "Simpan Perubahan Nilai"}
                </button>
              </div>
            </div>

            {scoreMsg && (
              <div className={`px-5 py-3 text-xs font-medium border-b ${
                scoreMsg.startsWith("✅")
                  ? "bg-emerald-50 text-emerald-700 border-emerald-100"
                  : "bg-red-50 text-red-600 border-red-100"
              }`}>
                {scoreMsg}
              </div>
            )}

            <div className="divide-y divide-gray-100">
              {soalList.map((soal) => {
                const nomor = Number(soal.nomor);
                const maxSkor = Number(soal.skor_maksimal ?? 100);
                const currentSkor = editedScores[nomor] !== undefined ? editedScores[nomor] : Number(soal.skor ?? 0);
                const isChanged = currentSkor !== Number(soal.skor ?? 0);
                const soalPersen = (currentSkor / maxSkor) * 100;
                const soalColor = soalPersen >= 75 ? "text-emerald-600" :
                                  soalPersen >= 50 ? "text-yellow-600" : "text-red-600";
                return (
                  <div key={nomor} className="p-5">
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center">
                          <span className="text-xs font-bold text-gray-600">{nomor}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <input
                            ref={(el) => { inputRefs.current[nomor] = el; }}
                            type="number"
                            value={currentSkor}
                            onChange={(e) => handleScoreChange(nomor, e.target.value, maxSkor)}
                            min={0}
                            max={maxSkor}
                            step="any"
                            className={`w-24 px-2.5 py-1 border rounded-lg text-lg font-black focus:outline-none focus:ring-2 focus:ring-blue-500 transition-colors ${soalColor} ${
                              isChanged ? "border-blue-400 bg-blue-50/40" : "border-gray-200 bg-white hover:border-gray-300"
                            }`}
                          />
                          <span className="text-gray-400 text-sm font-medium">/ {maxSkor}</span>
                          <button
                            type="button"
                            onClick={() => {
                              inputRefs.current[nomor]?.focus();
                              inputRefs.current[nomor]?.select();
                            }}
                            className="p-1.5 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                            title="Edit nilai soal ini"
                          >
                            <Edit2 size={13} />
                          </button>
                          {isChanged && (
                            <span className="text-[11px] px-2 py-0.5 bg-blue-50 text-blue-600 rounded-full font-medium">
                              Diubah (awal: {soal.skor as number})
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                    <p className="text-sm text-gray-600 leading-relaxed ml-11">
                      {soal.feedback as string}
                    </p>
                    {(soal.keyword_ditemukan as string[])?.length > 0 && (
                      <div className="flex flex-wrap gap-1 mt-2 ml-11">
                        {(soal.keyword_ditemukan as string[]).map((kw) => (
                          <span key={kw} className="text-xs px-2 py-0.5 bg-emerald-50 text-emerald-700 rounded-full">
                            ✓ {kw}
                          </span>
                        ))}
                        {(soal.keyword_tidak_ditemukan as string[])?.map((kw) => (
                          <span key={kw} className="text-xs px-2 py-0.5 bg-red-50 text-red-500 rounded-full">
                            ✗ {kw}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      <ConfirmModal
        isOpen={showEmailSentModal}
        onClose={() => setShowEmailSentModal(false)}
        onConfirm={() => setShowEmailSentModal(false)}
        title="Email Terkirim"
        description={
          <>
            Laporan hasil penilaian untuk mahasiswa <strong className="text-gray-800">{data.nama_mahasiswa as string}</strong> dengan nilai akhir <strong className="text-gray-800">{totalSkor}/{totalMaks}</strong> telah berhasil dikirimkan ulang ke alamat email kampus mahasiswa.
          </>
        }
        confirmText="Selesai"
        hideCancel={true}
        variant="success"
        icon="check"
      />

      <ConfirmModal
        isOpen={showResetModal}
        onClose={() => setShowResetModal(false)}
        onConfirm={resetSubmission}
        title="Reset Submission Mahasiswa?"
        description={
          <>
            Tindakan ini akan menghapus seluruh data penilaian, log email, dan berkas PDF mahasiswa <strong className="text-gray-800">{data.nama_mahasiswa as string}</strong> secara permanen agar mahasiswa dapat mengunggah ulang lembar jawabannya.
          </>
        }
        confirmText="Ya, Reset Submission"
        cancelText="Batal"
        variant="danger"
        icon="trash"
        loading={saving}
        loadingText="Mereset..."
      />
    </DashboardLayout>
  );
}
