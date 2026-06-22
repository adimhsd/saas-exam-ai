// app/dashboard/review/page.tsx — Review Manual (NEEDS_REVIEW & FAILED_OCR)
"use client";
import { useState, useEffect, useCallback, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { submissionAPI } from "@/lib/api";
import { getConfidenceColor } from "@/lib/utils";
import { ExternalLink, Save, CheckCircle, XCircle, SendHorizonal } from "lucide-react";

const getEmbedUrl = (url: string | null | undefined): string => {
  if (!url) return "";
  if (url.includes("drive.google.com/open?id=")) {
    try {
      const urlObj = new URL(url);
      const id = urlObj.searchParams.get("id");
      if (id) {
        return `https://drive.google.com/file/d/${id}/preview`;
      }
    } catch {
      // Fallback if URL parsing fails
    }
  }
  const match = url.match(/\/file\/d\/([a-zA-Z0-9_-]+)/);
  if (match && match[1]) {
    return `https://drive.google.com/file/d/${match[1]}/preview`;
  }
  return url;
};

const getJawabanBersihFormatted = (jawabanBersih: any): string => {
  if (!jawabanBersih) return "Teks hasil perbaikan AI akan muncul di sini...";
  if (typeof jawabanBersih === "string") return jawabanBersih;
  if (typeof jawabanBersih === "object") {
    return Object.entries(jawabanBersih)
      .sort(([numA], [numB]) => Number(numA) - Number(numB))
      .map(([num, text]) => `Soal ${num}:\n${text}`)
      .join("\n\n");
  }
  return String(jawabanBersih);
};

function ReviewPageContent() {
  const searchParams = useSearchParams();
  const preselectedId = searchParams.get("id");

  const [submissions, setSubmissions] = useState<Record<string, unknown>[]>([]);
  const [selected, setSelected] = useState<Record<string, unknown> | null>(null);
  const [ocrText, setOcrText] = useState("");
  const [saving, setSaving] = useState(false);
  const [actionMsg, setActionMsg] = useState("");
  const [loading, setLoading] = useState(true);

  const fetchPending = useCallback(async () => {
    setLoading(true);
    try {
      const res = await submissionAPI.list({ status: "NEEDS_REVIEW,FAILED_OCR", limit: 50 });
      const items = (res.data.items || []) as Record<string, unknown>[];
      setSubmissions(items);

      // Auto-select dari URL param atau first item
      const targetId = preselectedId ? parseInt(preselectedId) : null;
      const target = targetId
        ? items.find((s) => s.id === targetId)
        : items[0];
      if (target) {
        setSelected(target);
        setOcrText((target.ocr_text as string) || "");
      }
    } finally {
      setLoading(false);
    }
  }, [preselectedId]);

  useEffect(() => { fetchPending(); }, [fetchPending]);

  const selectSubmission = (s: Record<string, unknown>) => {
    setSelected(s);
    setOcrText((s.ocr_text as string) || "");
    setActionMsg("");
  };

  const saveOCRText = async () => {
    if (!selected) return;
    setSaving(true);
    try {
      await submissionAPI.updateOCRText(selected.id as number, ocrText);
      setActionMsg("✅ Teks OCR berhasil disimpan");
    } catch {
      setActionMsg("❌ Gagal menyimpan teks OCR");
    } finally {
      setSaving(false);
    }
  };

  const approveAndScore = async () => {
    if (!selected) return;
    setSaving(true);
    try {
      await submissionAPI.approveAndScore(selected.id as number);
      setActionMsg("✅ Submission disetujui dan dikirim ke antrian scoring");
      await fetchPending();
    } catch {
      setActionMsg("❌ Gagal approve submission");
    } finally {
      setSaving(false);
    }
  };

  const confirmSendEmail = async () => {
    if (!selected) return;
    setSaving(true);
    try {
      await submissionAPI.confirmAndSendEmail(selected.id as number);
      setActionMsg("✅ Email dikonfirmasi dan dikirim ke mahasiswa");
      await fetchPending();
    } catch {
      setActionMsg("❌ Gagal mengirim email konfirmasi");
    } finally {
      setSaving(false);
    }
  };

  const markFailed = async () => {
    if (!selected || !confirm("Tandai submission ini sebagai GAGAL?")) return;
    setSaving(true);
    try {
      await submissionAPI.markFailed(selected.id as number);
      setActionMsg("✅ Submission ditandai GAGAL");
      await fetchPending();
    } catch {
      setActionMsg("❌ Gagal mengubah status");
    } finally {
      setSaving(false);
    }
  };

  const conf = selected?.ocr_confidence as number | null;
  const hasilJson = (selected?.hasil_json as Record<string, unknown>) || null;

  return (
    <DashboardLayout
      title="Review Manual"
      subtitle={`${submissions.length} submission menunggu review`}
    >
      {loading ? (
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600" />
        </div>
      ) : submissions.length === 0 ? (
        <div className="flex flex-col items-center justify-center h-64 text-gray-400">
          <CheckCircle size={48} className="text-emerald-300 mb-3" />
          <p className="font-medium">Tidak ada submission yang perlu review</p>
          <p className="text-sm">Semua submission sudah diproses ✓</p>
        </div>
      ) : (
        <div className="flex flex-col gap-6">
          {/* Section Baru: 2 Kolom (PDF + OCR Asli / Perbaikan AI) */}
          {selected && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 bg-white rounded-xl border border-gray-200 p-5 shadow-sm">
              {/* Kolom 1: PDF Viewer */}
              <div className="flex flex-col gap-2">
                <h3 className="font-bold text-sm text-gray-900 flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-blue-500 shadow-sm animate-pulse"></span>
                  Lembar Jawaban (PDF)
                </h3>
                {selected.file_url ? (
                  <iframe
                    src={getEmbedUrl(selected.file_url as string)}
                    className="w-full h-[500px] rounded-lg border border-gray-200 shadow-inner bg-gray-50"
                    allow="autoplay"
                  />
                ) : (
                  <div className="w-full h-[500px] flex flex-col items-center justify-center bg-gray-50 border border-dashed border-gray-200 rounded-lg text-gray-400">
                    <p className="text-sm font-medium">Berkas PDF tidak tersedia</p>
                  </div>
                )}
              </div>

              {/* Kolom 2: Teks OCR Asli & Teks Hasil Perbaikan AI (GPT) */}
              <div className="flex flex-col gap-4">
                {/* Teks OCR Asli */}
                <div className="flex-1 flex flex-col gap-2">
                  <h3 className="font-bold text-sm text-gray-900 flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-amber-500 shadow-sm"></span>
                    Teks OCR Asli
                  </h3>
                  <textarea
                    readOnly
                    value={(selected.ocr_text as string) || "Tidak ada teks OCR"}
                    className="w-full h-[220px] px-3 py-2 border border-gray-200 rounded-lg text-xs font-mono text-gray-700 bg-gray-50 focus:outline-none resize-none cursor-text select-all"
                  />
                </div>

                {/* Teks Hasil Perbaikan AI (GPT) */}
                <div className="flex-1 flex flex-col gap-2">
                  <h3 className="font-bold text-sm text-gray-900 flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 shadow-sm"></span>
                    Teks Hasil Perbaikan AI (GPT)
                  </h3>
                  <textarea
                    readOnly
                    value={getJawabanBersihFormatted(hasilJson?.jawaban_bersih)}
                    className="w-full h-[220px] px-3 py-2 border border-gray-200 rounded-lg text-xs font-mono text-gray-700 bg-gray-50 focus:outline-none resize-none cursor-text select-all"
                  />
                </div>
              </div>
            </div>
          )}

          {/* Section Bawah: Sidebar Antrian + Detail Panel perbaikan nilai & action */}
          <div className="flex gap-6 items-start">
            {/* Sidebar list */}
            <div className="w-72 shrink-0 bg-white rounded-xl border border-gray-200 overflow-y-auto max-h-[600px] scrollbar-thin shadow-sm">
              <div className="px-4 py-3 border-b border-gray-100 bg-gray-50">
                <p className="text-xs font-semibold text-gray-600">
                  MENUNGGU REVIEW ({submissions.length})
                </p>
              </div>
              {submissions.map((s) => (
                <button
                  key={s.id as number}
                  onClick={() => selectSubmission(s)}
                  className={`w-full text-left px-4 py-3 border-b border-gray-50 hover:bg-gray-50 transition-colors ${
                    selected?.id === s.id ? "bg-blue-50 border-l-2 border-l-blue-500" : ""
                  }`}
                >
                  <p className="font-medium text-sm text-gray-900">{s.nim as string}</p>
                  <p className="text-xs text-gray-500 truncate">{s.nama_mahasiswa as string}</p>
                  <div className="mt-1.5 flex items-center gap-1.5">
                    <StatusBadge status={s.status as string} size="sm" />
                    {(s.ocr_confidence as number) !== null && (
                      <span className={`text-xs font-mono ${getConfidenceColor(s.ocr_confidence as number)}`}>
                        {((s.ocr_confidence as number) * 100).toFixed(0)}%
                      </span>
                    )}
                  </div>
                </button>
              ))}
            </div>

            {/* Detail panel */}
            {selected && (
              <div className="flex-1 flex flex-col gap-4">
                {/* Info header */}
                <div className="bg-white rounded-xl border border-gray-200 p-5 shadow-sm">
                  <div className="flex items-start justify-between">
                    <div>
                      <p className="font-bold text-lg text-gray-900">
                        {selected.nama_mahasiswa as string}
                      </p>
                      <p className="text-gray-500 text-sm">{selected.nim as string}</p>
                      <p className="text-gray-500 text-sm mt-0.5">
                        {selected.nama_mk as string} — {selected.nama_ujian as string}
                      </p>
                    </div>
                    <div className="flex flex-col items-end gap-2">
                      <StatusBadge status={selected.status as string} />
                      {conf !== null && conf !== undefined && (
                        <span className={`text-sm font-bold ${getConfidenceColor(conf)}`}>
                          OCR Confidence: {(conf * 100).toFixed(1)}%
                        </span>
                      )}
                    </div>
                  </div>
                  {!!selected.file_url && (
                    <a
                      href={selected.file_url as string}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 mt-3 text-sm text-blue-600 hover:text-blue-700"
                    >
                      <ExternalLink size={14} />
                      Buka Lembar Jawaban di Google Drive
                    </a>
                  )}
                </div>

                {/* OCR Text Editor */}
                <div className="bg-white rounded-xl border border-gray-200 p-5 flex flex-col gap-3 shadow-sm">
                  <div className="flex items-center justify-between">
                    <h3 className="font-semibold text-sm text-gray-900">
                      Teks OCR (Dapat Diedit)
                    </h3>
                    <button
                      onClick={saveOCRText}
                      disabled={saving}
                      className="flex items-center gap-1.5 px-3 py-1.5 text-xs bg-blue-600 text-white rounded-lg hover:bg-blue-500 disabled:opacity-50 font-medium transition-colors animate-in fade-in duration-200"
                    >
                      <Save size={12} />
                      {saving ? "Menyimpan..." : "Simpan"}
                    </button>
                  </div>
                  <textarea
                    value={ocrText}
                    onChange={(e) => setOcrText(e.target.value)}
                    rows={12}
                    className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm font-mono text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none bg-white"
                    placeholder="Teks OCR akan muncul di sini..."
                  />
                </div>

                {/* Hasil Scoring (jika NEEDS_REVIEW) */}
                {hasilJson && (
                  <div className="bg-white rounded-xl border border-yellow-200 p-5 shadow-sm animate-in fade-in duration-200">
                    <h3 className="font-semibold text-sm text-gray-900 mb-3">
                      Hasil Scoring AI (Sementara)
                    </h3>
                    <div className="space-y-2">
                      {((hasilJson.soal as Record<string, unknown>[]) || []).map((soal) => (
                        <div key={soal.nomor as number} className="flex items-start gap-3 p-3 bg-yellow-50 rounded-lg">
                          <span className="text-xs font-bold text-gray-500 mt-0.5 w-12 shrink-0">
                            Soal {soal.nomor as number}
                          </span>
                          <div className="flex-1 min-w-0">
                            <span className="font-bold text-gray-900">
                              {soal.skor as number}/{soal.skor_maksimal as number}
                            </span>
                            <p className="text-xs text-gray-500 mt-0.5 line-clamp-2">
                              {soal.feedback as string}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                    <p className="text-xs text-amber-600 mt-2 font-medium">
                      Total: {hasilJson.total_skor as number}/{hasilJson.total_skor_maksimal as number}
                    </p>
                  </div>
                )}

                {/* Action message */}
                {actionMsg && (
                  <div className={`px-4 py-3 rounded-lg text-sm font-medium animate-in slide-in-from-top-2 duration-200 ${
                    actionMsg.startsWith("✅") ? "bg-emerald-50 text-emerald-700" : "bg-red-50 text-red-700"
                  }`}>
                    {actionMsg}
                  </div>
                )}

                {/* Action buttons */}
                <div className="flex flex-wrap gap-3 pb-4">
                  {(selected.status === "FAILED_OCR") && (
                    <button
                      onClick={approveAndScore}
                      disabled={saving}
                      className="flex items-center gap-2 px-4 py-2.5 bg-blue-600 text-white text-sm rounded-lg hover:bg-blue-500 disabled:opacity-50 font-medium transition-colors"
                    >
                      <CheckCircle size={16} />
                      Approve dan Proses Scoring
                    </button>
                  )}
                  {(selected.status === "NEEDS_REVIEW") && (
                    <button
                      onClick={confirmSendEmail}
                      disabled={saving}
                      className="flex items-center gap-2 px-4 py-2.5 bg-emerald-600 text-white text-sm rounded-lg hover:bg-emerald-500 disabled:opacity-50 font-medium transition-colors"
                    >
                      <SendHorizonal size={16} />
                      Konfirmasi dan Kirim Email
                    </button>
                  )}
                  <button
                    onClick={markFailed}
                    disabled={saving}
                    className="flex items-center gap-2 px-4 py-2.5 bg-red-50 text-red-600 border border-red-200 text-sm rounded-lg hover:bg-red-100 disabled:opacity-50 font-medium transition-colors"
                  >
                    <XCircle size={16} />
                    Tolak — Tandai Gagal
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}

export default function ReviewPage() {
  return (
    <Suspense fallback={
      <DashboardLayout title="Review Manual">
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600" />
        </div>
      </DashboardLayout>
    }>
      <ReviewPageContent />
    </Suspense>
  );
}
