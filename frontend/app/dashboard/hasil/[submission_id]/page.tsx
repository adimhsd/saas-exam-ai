// app/dashboard/hasil/[submission_id]/page.tsx — Detail Hasil Per Mahasiswa
"use client";
import { useState, useEffect } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { ConfirmModal } from "@/components/ui/ConfirmModal";
import { hasilAPI, submissionAPI } from "@/lib/api";
import { getNilaiPredikat, getConfidenceColor } from "@/lib/utils";
import { ArrowLeft, ExternalLink, Mail, Edit2, Check, X, Sparkles } from "lucide-react";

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
  const [editSoal, setEditSoal] = useState<number | null>(null);
  const [editSkor, setEditSkor] = useState<number>(0);
  const [saving, setSaving] = useState(false);
  const [showResetModal, setShowResetModal] = useState(false);
  const [msg, setMsg] = useState("");

  useEffect(() => {
    (async () => {
      try {
        const res = await hasilAPI.getById(parseInt(submission_id as string));
        setData(res.data);
      } finally {
        setLoading(false);
      }
    })();
  }, [submission_id]);

  const saveSkor = async (soalNomor: number) => {
    setSaving(true);
    try {
      await hasilAPI.overrideScore(parseInt(submission_id as string), soalNomor, editSkor);
      const res = await hasilAPI.getById(parseInt(submission_id as string));
      setData(res.data);
      setEditSoal(null);
      setMsg("✅ Skor berhasil diubah");
    } catch {
      setMsg("❌ Gagal mengubah skor");
    } finally {
      setSaving(false);
    }
  };

  const resendEmail = async () => {
    setSaving(true);
    try {
      await submissionAPI.resendEmail(parseInt(submission_id as string));
      setMsg("✅ Email berhasil dikirim ulang");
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
  const totalSkor = hasilJson.total_skor as number || 0;
  const totalMaks = hasilJson.total_skor_maksimal as number || 100;
  const persen = (totalSkor / totalMaks) * 100;
  const predikat = getNilaiPredikat(persen);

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
        <h3 className="font-bold text-sm text-gray-900 flex items-center gap-2 mb-3">
          <Sparkles size={16} className="text-emerald-500 animate-pulse" />
          <span>Teks Hasil Perbaikan AI (Restrukturisasi & Koreksi Typo)</span>
          <span className="text-xs px-2 py-0.5 bg-emerald-50 text-emerald-700 rounded-full font-medium border border-emerald-200">
            ChatGPT Cleaned
          </span>
        </h3>
        <div className="w-full max-h-[300px] overflow-y-auto px-4 py-3 bg-gray-50 border border-gray-200 rounded-lg text-sm text-gray-700 whitespace-pre-wrap font-mono leading-relaxed">
          {getJawabanBersihFormatted(hasilJson?.jawaban_bersih)}
        </div>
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
              disabled={saving}
              className="w-full flex items-center justify-center gap-2 py-2 text-sm bg-blue-50 text-blue-600 border border-blue-200 rounded-lg hover:bg-blue-100 disabled:opacity-50 font-medium transition-colors"
            >
              <Mail size={14} />
              Kirim Ulang Email
            </button>
            {msg && (
              <p className={`text-xs mt-2 font-medium ${msg.startsWith("✅") ? "text-emerald-600" : "text-red-500"}`}>
                {msg}
              </p>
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
          <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
            <div className="px-5 py-4 border-b border-gray-100">
              <h3 className="font-semibold text-sm text-gray-900">
                Detail Penilaian Per Soal
              </h3>
            </div>
            <div className="divide-y divide-gray-50">
              {soalList.map((soal) => {
                const nomor = soal.nomor as number;
                const isEditing = editSoal === nomor;
                const soalPersen = ((soal.skor as number) / (soal.skor_maksimal as number)) * 100;
                const soalColor = soalPersen >= 75 ? "text-emerald-600" :
                                  soalPersen >= 50 ? "text-yellow-600" : "text-red-600";
                return (
                  <div key={nomor} className="p-5">
                    <div className="flex items-start justify-between mb-2">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center">
                          <span className="text-xs font-bold text-gray-600">{nomor}</span>
                        </div>
                        {isEditing ? (
                          <div className="flex items-center gap-2">
                            <input
                              type="number"
                              value={editSkor}
                              onChange={(e) => setEditSkor(Number(e.target.value))}
                              min={0}
                              max={soal.skor_maksimal as number}
                              className="w-20 px-2 py-1 border border-blue-300 rounded-lg text-sm font-bold focus:outline-none focus:ring-1 focus:ring-blue-500"
                            />
                            <span className="text-gray-400 text-sm">/{soal.skor_maksimal as number}</span>
                            <button onClick={() => saveSkor(nomor)} disabled={saving}
                              className="p-1 text-emerald-600 hover:bg-emerald-50 rounded">
                              <Check size={14} />
                            </button>
                            <button onClick={() => setEditSoal(null)}
                              className="p-1 text-red-400 hover:bg-red-50 rounded">
                              <X size={14} />
                            </button>
                          </div>
                        ) : (
                          <div className="flex items-center gap-2">
                            <span className={`text-xl font-black ${soalColor}`}>
                              {soal.skor as number}
                            </span>
                            <span className="text-gray-400 text-sm">/{soal.skor_maksimal as number}</span>
                            <button
                              onClick={() => { setEditSoal(nomor); setEditSkor(soal.skor as number); }}
                              className="p-1 text-gray-400 hover:text-blue-500 hover:bg-blue-50 rounded ml-1"
                              title="Override nilai"
                            >
                              <Edit2 size={12} />
                            </button>
                          </div>
                        )}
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
