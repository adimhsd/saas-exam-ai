// app/dashboard/review/page.tsx — Review Manual (Split-Screen PDF vs Koreksi AI)
"use client";
import { useState, useEffect, useCallback, useMemo, useRef, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { ConfirmModal } from "@/components/ui/ConfirmModal";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { submissionAPI } from "@/lib/api";
import { getConfidenceColor } from "@/lib/utils";
import {
  ExternalLink,
  Save,
  CheckCircle,
  XCircle,
  SendHorizonal,
  FileText,
  Sparkles,
  ChevronLeft,
  ChevronRight,
  ListFilter,
  AlertCircle,
  RotateCcw,
  Maximize2,
} from "lucide-react";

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

const getJawabanBersihFormatted = (jawabanBersih: unknown): string => {
  if (!jawabanBersih) return "Teks hasil perbaikan AI akan muncul di sini...";
  if (typeof jawabanBersih === "string") return jawabanBersih;
  if (typeof jawabanBersih === "object" && jawabanBersih !== null) {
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
  const [statusFilter, setStatusFilter] = useState<"ALL" | "FAILED_OCR" | "NEEDS_REVIEW">("ALL");
  const [selected, setSelected] = useState<Record<string, unknown> | null>(null);
  const [ocrText, setOcrText] = useState("");
  const [activeTab, setActiveTab] = useState<"scoring" | "ocr">("scoring");
  const [showQueueDrawer, setShowQueueDrawer] = useState(false);
  const [showRejectModal, setShowRejectModal] = useState(false);
  const [saving, setSaving] = useState(false);
  const [loadingDetail, setLoadingDetail] = useState(false);
  const [actionMsg, setActionMsg] = useState("");
  const [loading, setLoading] = useState(true);
  const detailReqIdRef = useRef(0);

  const loadSubmissionDetail = useCallback(async (s: Record<string, unknown>) => {
    const reqId = ++detailReqIdRef.current;
    setSelected(s);
    setOcrText("");
    setActiveTab(s.status === "FAILED_OCR" ? "ocr" : "scoring");
    setLoadingDetail(true);

    try {
      const detailRes = await submissionAPI.getById(s.id as number);
      if (reqId !== detailReqIdRef.current) return;
      const detail = detailRes.data as Record<string, unknown>;
      setSelected({ ...s, ...detail });
      setOcrText((detail.ocr_text as string) || "");
    } catch {
      if (reqId === detailReqIdRef.current) {
        setActionMsg("❌ Gagal memuat detail submission dan berkas PDF");
      }
    } finally {
      if (reqId === detailReqIdRef.current) {
        setLoadingDetail(false);
      }
    }
  }, []);

  const fetchPending = useCallback(async () => {
    setLoading(true);
    try {
      const res = await submissionAPI.list({
        status: "NEEDS_REVIEW,FAILED_OCR",
        size: 100,
      });
      const items = (res.data.items || []) as Record<string, unknown>[];
      setSubmissions(items);

      // Auto-select dari URL param atau first item
      const targetId = preselectedId ? parseInt(preselectedId) : null;
      let target = targetId ? items.find((s) => s.id === targetId) : null;
      if (!target && items.length > 0) {
        target = items[0];
      }

      if (target) {
        await loadSubmissionDetail(target);
      } else {
        setSelected(null);
      }
    } finally {
      setLoading(false);
    }
  }, [preselectedId, loadSubmissionDetail]);

  useEffect(() => {
    fetchPending();
  }, [fetchPending]);

  // Filtered submissions list
  const filteredSubmissions = useMemo(() => {
    if (statusFilter === "ALL") return submissions;
    return submissions.filter((s) => s.status === statusFilter);
  }, [submissions, statusFilter]);

  // Current index in filtered list
  const currentIndex = useMemo(() => {
    if (!selected) return -1;
    return filteredSubmissions.findIndex((s) => s.id === selected.id);
  }, [selected, filteredSubmissions]);

  const selectSubmission = (s: Record<string, unknown>) => {
    setActionMsg("");
    setShowQueueDrawer(false);
    void loadSubmissionDetail(s);
  };

  const navigateSubmission = (direction: "prev" | "next") => {
    if (filteredSubmissions.length === 0) return;
    let nextIdx = direction === "next" ? currentIndex + 1 : currentIndex - 1;
    if (nextIdx < 0) nextIdx = filteredSubmissions.length - 1;
    if (nextIdx >= filteredSubmissions.length) nextIdx = 0;
    selectSubmission(filteredSubmissions[nextIdx]);
  };

  const saveOCRText = async () => {
    if (!selected) return;
    setSaving(true);
    try {
      await submissionAPI.updateOCRText(selected.id as number, ocrText);
      setActionMsg("✅ Teks perbaikan OCR berhasil disimpan");
      // Update local state
      setSelected((prev) => (prev ? { ...prev, ocr_text: ocrText } : null));
    } catch {
      setActionMsg("❌ Gagal menyimpan perubahan teks OCR");
    } finally {
      setSaving(false);
    }
  };

  const approveAndScore = async () => {
    if (!selected) return;
    setSaving(true);
    try {
      await submissionAPI.approveAndScore(selected.id as number);
      setActionMsg("✅ Lembar jawaban disetujui & dialihkan ke antrian Scoring AI");
      await fetchPending();
    } catch {
      setActionMsg("❌ Gagal memproses persetujuan submission");
    } finally {
      setSaving(false);
    }
  };

  const confirmSendEmail = async () => {
    if (!selected) return;
    setSaving(true);
    try {
      await submissionAPI.confirmAndSendEmail(selected.id as number);
      setActionMsg("✅ Hasil ujian dikonfirmasi & email resmi dikirim ke mahasiswa");
      await fetchPending();
    } catch {
      setActionMsg("❌ Gagal mengirim email konfirmasi");
    } finally {
      setSaving(false);
    }
  };

  const markFailed = async () => {
    if (!selected) return;
    setSaving(true);
    try {
      await submissionAPI.markFailed(selected.id as number);
      setShowRejectModal(false);
      setActionMsg("✅ Submission ditandai GAGAL");
      await fetchPending();
    } catch {
      setShowRejectModal(false);
      setActionMsg("❌ Gagal mengubah status submission");
    } finally {
      setSaving(false);
    }
  };

  const failedCount = useMemo(
    () => submissions.filter((s) => s.status === "FAILED_OCR").length,
    [submissions]
  );
  const needsReviewCount = useMemo(
    () => submissions.filter((s) => s.status === "NEEDS_REVIEW").length,
    [submissions]
  );

  const conf = selected?.ocr_confidence as number | null | undefined;
  const hasilJson = (selected?.hasil_json as Record<string, unknown>) || null;
  const embedPdfUrl = useMemo(
    () => getEmbedUrl(selected?.file_url as string | null | undefined),
    [selected?.file_url]
  );

  const wordCount = useMemo(() => {
    const text = ocrText.trim();
    return text ? text.split(/\s+/).length : 0;
  }, [ocrText]);

  return (
    <DashboardLayout
      title="Review Manual Lembar Jawaban"
      subtitle="Verifikasi split-screen dokumen ujian, koreksi OCR, dan hasil scoring AI"
    >
      {loading ? (
        <div className="flex items-center justify-center h-72">
          <div className="flex flex-col items-center gap-3">
            <div className="animate-spin rounded-full h-9 w-9 border-b-2 border-blue-600" />
            <p className="text-sm text-gray-500 font-medium">Memuat data antrian review...</p>
          </div>
        </div>
      ) : submissions.length === 0 ? (
        <div className="flex flex-col items-center justify-center h-80 bg-white rounded-xl border border-gray-200 text-gray-400 p-8 shadow-sm">
          <div className="w-14 h-14 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center mb-4">
            <CheckCircle size={32} />
          </div>
          <p className="font-semibold text-gray-800 text-base">Tidak ada submission yang perlu direview</p>
          <p className="text-sm text-gray-500 mt-1">Semua lembar jawaban telah berhasil diproses secara otomatis.</p>
        </div>
      ) : (
        <div className="flex flex-col gap-4">
          {/* Top Bar: Filter & Quick Submission Selector */}
          <div className="bg-white rounded-xl border border-gray-200 px-4 py-3 shadow-sm flex flex-col md:flex-row items-center justify-between gap-3">
            {/* Filter status tabs */}
            <div className="flex items-center gap-1.5 p-1 bg-gray-100 rounded-lg text-xs font-semibold">
              <button
                onClick={() => setStatusFilter("ALL")}
                className={`px-3 py-1.5 rounded-md transition-colors ${
                  statusFilter === "ALL"
                    ? "bg-white text-gray-900 shadow-xs"
                    : "text-gray-600 hover:text-gray-900"
                }`}
              >
                Semua ({submissions.length})
              </button>
              <button
                onClick={() => setStatusFilter("FAILED_OCR")}
                className={`px-3 py-1.5 rounded-md transition-colors ${
                  statusFilter === "FAILED_OCR"
                    ? "bg-white text-red-700 shadow-xs"
                    : "text-gray-600 hover:text-red-700"
                }`}
              >
                Gagal OCR ({failedCount})
              </button>
              <button
                onClick={() => setStatusFilter("NEEDS_REVIEW")}
                className={`px-3 py-1.5 rounded-md transition-colors ${
                  statusFilter === "NEEDS_REVIEW"
                    ? "bg-white text-amber-700 shadow-xs"
                    : "text-gray-600 hover:text-amber-700"
                }`}
              >
                Perlu Review ({needsReviewCount})
              </button>
            </div>

            {/* Quick navigator / Student switcher */}
            <div className="flex items-center gap-2 w-full md:w-auto justify-between md:justify-end">
              <button
                onClick={() => setShowQueueDrawer(!showQueueDrawer)}
                className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium border border-gray-200 rounded-lg hover:bg-gray-50 text-gray-700 transition-colors"
                title="Tampilkan daftar lengkap antrian"
              >
                <ListFilter size={14} />
                Daftar Antrian ({filteredSubmissions.length})
              </button>

              <div className="flex items-center gap-1">
                <button
                  onClick={() => navigateSubmission("prev")}
                  disabled={filteredSubmissions.length <= 1}
                  className="p-1.5 border border-gray-200 rounded-lg hover:bg-gray-50 disabled:opacity-30 text-gray-700 transition-colors"
                  title="Mahasiswa sebelumnya"
                >
                  <ChevronLeft size={16} />
                </button>
                <span className="text-xs font-mono text-gray-500 px-2 select-none">
                  {currentIndex + 1} / {filteredSubmissions.length}
                </span>
                <button
                  onClick={() => navigateSubmission("next")}
                  disabled={filteredSubmissions.length <= 1}
                  className="p-1.5 border border-gray-200 rounded-lg hover:bg-gray-50 disabled:opacity-30 text-gray-700 transition-colors"
                  title="Mahasiswa berikutnya"
                >
                  <ChevronRight size={16} />
                </button>
              </div>
            </div>
          </div>

          {/* Quick Drawer: Submission List Modal / Dropdown */}
          {showQueueDrawer && (
            <div className="bg-white rounded-xl border border-gray-200 p-3 shadow-md max-h-64 overflow-y-auto grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2">
              {filteredSubmissions.map((s) => (
                <button
                  key={s.id as number}
                  onClick={() => selectSubmission(s)}
                  className={`text-left p-2.5 rounded-lg border transition-all ${
                    selected?.id === s.id
                      ? "border-blue-500 bg-blue-50"
                      : "border-gray-100 bg-gray-50 hover:bg-gray-100"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-xs font-bold text-gray-900">{s.nim as string}</span>
                    <StatusBadge status={s.status as string} size="sm" />
                  </div>
                  <p className="text-xs text-gray-600 truncate mt-1">{s.nama_mahasiswa as string}</p>
                </button>
              ))}
            </div>
          )}

          {/* Action Notification Alert */}
          {actionMsg && (
            <div
              className={`px-4 py-2.5 rounded-lg text-sm font-medium flex items-center justify-between border ${
                actionMsg.startsWith("✅")
                  ? "bg-emerald-50 border-emerald-200 text-emerald-800"
                  : "bg-red-50 border-red-200 text-red-800"
              }`}
            >
              <span>{actionMsg}</span>
              <button
                onClick={() => setActionMsg("")}
                className="text-xs opacity-60 hover:opacity-100 ml-4 font-bold"
              >
                ✕
              </button>
            </div>
          )}

          {/* True Split-Screen Layout (Left: PDF Viewer | Right: Review Workbench) */}
          {selected && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch min-h-[640px]">
              {/* Kolom Kiri: PDF Viewer (lg: 6 cols / 50%) */}
              <div className="lg:col-span-6 flex flex-col bg-white rounded-xl border border-gray-200 overflow-hidden shadow-sm">
                <div className="px-4 py-3 border-b border-gray-100 bg-gray-50 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <FileText size={16} className="text-blue-600" />
                    <span className="font-bold text-xs uppercase tracking-wide text-gray-700">
                      Lembar Jawaban Asli (PDF)
                    </span>
                  </div>
                  {selected.file_url ? (
                    <a
                      href={selected.file_url as string}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 hover:text-blue-800 transition-colors"
                      title="Buka dokumen di tab baru"
                    >
                      <ExternalLink size={13} />
                      {String(selected.file_url).includes("drive.google.com")
                        ? "Buka di Drive"
                        : "Buka Berkas PDF"}
                    </a>
                  ) : null}
                </div>

                <div className="flex-1 bg-slate-900 min-h-[580px] relative">
                  {loadingDetail ? (
                    <div className="flex flex-col items-center justify-center h-full min-h-[400px] text-gray-300 p-6 text-center gap-3">
                      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-400" />
                      <p className="text-sm font-medium">Memuat berkas PDF...</p>
                    </div>
                  ) : embedPdfUrl ? (
                    <iframe
                      src={embedPdfUrl}
                      className="w-full h-full min-h-[580px] border-none"
                      allow="autoplay"
                      title={`Lembar Jawaban ${selected.nama_mahasiswa as string}`}
                    />
                  ) : (
                    <div className="flex flex-col items-center justify-center h-full min-h-[400px] text-gray-400 p-6 text-center">
                      <AlertCircle size={36} className="mb-2 text-gray-500" />
                      <p className="text-sm font-medium text-gray-300">Berkas PDF tidak dapat dimuat</p>
                      <p className="text-xs text-gray-500 mt-1">
                        URL file tidak tersedia atau izin akses Google Drive belum disetel ke public/view.
                      </p>
                    </div>
                  )}
                </div>
              </div>

              {/* Kolom Kanan: Review & Assessment Workbench (lg: 6 cols / 50%) */}
              <div className="lg:col-span-6 flex flex-col bg-white rounded-xl border border-gray-200 overflow-hidden shadow-sm">
                {/* Header Info Mahasiswa */}
                <div className="px-5 py-4 border-b border-gray-100 bg-white">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-2">
                        <h2 className="font-bold text-base text-gray-900 leading-tight">
                          {selected.nama_mahasiswa as string}
                        </h2>
                        <span className="font-mono text-xs px-2 py-0.5 bg-gray-100 text-gray-700 rounded-md font-semibold">
                          {selected.nim as string}
                        </span>
                      </div>
                      <p className="text-xs text-gray-500 mt-1">
                        {selected.nama_mk as string} &bull; {selected.nama_ujian as string}
                      </p>
                    </div>

                    <div className="flex flex-col items-end gap-1.5">
                      <StatusBadge status={selected.status as string} />
                      {conf !== null && conf !== undefined && (
                        <div
                          className={`text-xs font-mono font-bold flex items-center gap-1 ${getConfidenceColor(
                            conf
                          )}`}
                          title="Tingkat akurasi pembacaan karakter OCR Datalab"
                        >
                          OCR Conf: {(conf * 100).toFixed(1)}%
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Tabs selector */}
                  <div className="flex items-center gap-2 mt-4 border-b border-gray-200">
                    <button
                      onClick={() => setActiveTab("scoring")}
                      className={`pb-2 px-1 text-xs font-bold transition-all border-b-2 flex items-center gap-1.5 ${
                        activeTab === "scoring"
                          ? "border-blue-600 text-blue-600"
                          : "border-transparent text-gray-500 hover:text-gray-800"
                      }`}
                    >
                      <Sparkles size={14} />
                      Penilaian AI & Skor
                    </button>
                    <button
                      onClick={() => setActiveTab("ocr")}
                      className={`pb-2 px-1 text-xs font-bold transition-all border-b-2 flex items-center gap-1.5 ${
                        activeTab === "ocr"
                          ? "border-blue-600 text-blue-600"
                          : "border-transparent text-gray-500 hover:text-gray-800"
                      }`}
                    >
                      <Save size={14} />
                      Editor Teks OCR
                    </button>
                  </div>
                </div>

                {/* Tab Content Body (Scrollable Workbench Area) */}
                <div className="flex-1 p-5 overflow-y-auto max-h-[480px] bg-gray-50/50">
                  {activeTab === "scoring" ? (
                    <div className="space-y-4">
                      {hasilJson ? (
                        <>
                          {/* Total Score Summary Card */}
                          <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-2xs flex items-center justify-between">
                            <div>
                              <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider">
                                Total Skor Sementara
                              </p>
                              <div className="flex items-baseline gap-1 mt-0.5">
                                <span className="text-2xl font-black text-gray-900">
                                  {Number(hasilJson.total_skor || 0)}
                                </span>
                                <span className="text-xs font-semibold text-gray-400">
                                  / {Number(hasilJson.total_skor_maksimal || 100)}
                                </span>
                              </div>
                            </div>
                            <span className="text-xs px-3 py-1 bg-amber-50 text-amber-700 font-semibold rounded-full border border-amber-200">
                              Perlu Konfirmasi Dosen
                            </span>
                          </div>

                          {/* Questions breakdown */}
                          <div className="space-y-3">
                            <h4 className="text-xs font-bold text-gray-700 uppercase tracking-wider">
                              Rincian Penilaian Tiap Soal
                            </h4>
                            {((hasilJson.soal as Record<string, unknown>[]) || []).map((soal) => (
                              <div
                                key={Number(soal.nomor)}
                                className="bg-white p-3.5 rounded-xl border border-gray-200 shadow-2xs"
                              >
                                <div className="flex items-center justify-between mb-1.5">
                                  <span className="text-xs font-bold text-blue-900 bg-blue-50 px-2 py-0.5 rounded">
                                    Soal #{Number(soal.nomor)}
                                  </span>
                                  <span className="text-xs font-black text-gray-900">
                                    Skor: {Number(soal.skor)} / {Number(soal.skor_maksimal)}
                                  </span>
                                </div>
                                <p className="text-xs text-gray-600 bg-gray-50 p-2.5 rounded-lg border border-gray-100 leading-relaxed">
                                  {String(soal.feedback || "Tidak ada catatan evaluasi")}
                                </p>
                              </div>
                            ))}
                          </div>

                          {/* AI Cleaned text preview */}
                          {hasilJson.jawaban_bersih ? (
                            <div className="mt-4">
                              <h4 className="text-xs font-bold text-gray-700 uppercase tracking-wider mb-2">
                                Teks Jawaban Hasil Normalisasi AI
                              </h4>
                              <textarea
                                readOnly
                                value={getJawabanBersihFormatted(hasilJson.jawaban_bersih)}
                                className="w-full h-36 px-3 py-2 border border-gray-200 rounded-lg text-xs font-mono text-gray-700 bg-white resize-none"
                              />
                            </div>
                          ) : null}
                        </>
                      ) : (
                        <div className="p-6 bg-white rounded-xl border border-dashed border-gray-300 text-center">
                          <AlertCircle size={32} className="mx-auto text-amber-500 mb-2" />
                          <p className="text-sm font-semibold text-gray-800">
                            Belum Ada Hasil Penilaian AI
                          </p>
                          <p className="text-xs text-gray-500 mt-1 max-w-sm mx-auto">
                            Submission ini berstatus <strong>{selected.status as string}</strong>. Buka tab{" "}
                            <strong>Editor Teks OCR</strong> di atas untuk memvalidasi teks tulisan tangan, lalu
                            klik tombol <em>&quot;Setujui &amp; Proses Scoring AI&quot;</em>.
                          </p>
                        </div>
                      )}
                    </div>
                  ) : (
                    /* Tab 2: OCR Text Editor */
                    <div className="flex flex-col gap-3">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-xs font-bold text-gray-800">
                            Koreksi Transkrip OCR Tulisan Tangan
                          </p>
                          <p className="text-xs text-gray-500">
                            Edit kata atau simbol yang keliru sebelum dikirimkan ke model AI.
                          </p>
                        </div>
                        <button
                          onClick={saveOCRText}
                          disabled={saving}
                          className="flex items-center gap-1.5 px-3 py-1.5 text-xs bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 font-semibold shadow-2xs transition-colors"
                        >
                          <Save size={13} />
                          {saving ? "Menyimpan..." : "Simpan Perbaikan"}
                        </button>
                      </div>

                      <textarea
                        value={ocrText}
                        onChange={(e) => setOcrText(e.target.value)}
                        rows={14}
                        className="w-full px-3 py-2.5 border border-gray-200 rounded-lg text-xs font-mono text-gray-800 focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white resize-none leading-relaxed"
                        placeholder="Ketik atau edit teks jawaban mahasiswa di sini..."
                      />

                      <div className="flex items-center justify-between text-xs text-gray-400 font-mono">
                        <span>{wordCount} kata &bull; {ocrText.length} karakter</span>
                        <span>Format: Monospace Plain Text</span>
                      </div>
                    </div>
                  )}
                </div>

                {/* Sticky Action Footer */}
                <div className="p-4 bg-white border-t border-gray-200 flex items-center justify-between flex-wrap gap-2">
                  <button
                    onClick={() => setShowRejectModal(true)}
                    disabled={saving}
                    className="flex items-center gap-1.5 px-3 py-2 text-xs text-red-600 hover:text-red-700 border border-red-200 rounded-lg hover:bg-red-50 disabled:opacity-50 font-semibold transition-colors"
                    title="Tandai berkas ini rusak / tidak dapat dinilai"
                  >
                    <XCircle size={14} />
                    Tolak — Tandai Gagal
                  </button>

                  <div className="flex items-center gap-2">
                    {selected.status === "FAILED_OCR" && (
                      <button
                        onClick={approveAndScore}
                        disabled={saving}
                        className="flex items-center gap-1.5 px-4 py-2 bg-blue-600 text-white text-xs rounded-lg hover:bg-blue-700 disabled:opacity-50 font-bold shadow-xs transition-colors"
                      >
                        <CheckCircle size={14} />
                        {saving ? "Memproses..." : "Setujui & Jalankan Scoring AI"}
                      </button>
                    )}

                    {selected.status === "NEEDS_REVIEW" && (
                      <button
                        onClick={confirmSendEmail}
                        disabled={saving}
                        className="flex items-center gap-1.5 px-4 py-2 bg-emerald-700 text-white text-xs rounded-lg hover:bg-emerald-800 disabled:opacity-50 font-bold shadow-xs transition-colors"
                      >
                        <SendHorizonal size={14} />
                        {saving ? "Mengirim..." : "Konfirmasi & Kirim Email Hasil"}
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      <ConfirmModal
        isOpen={showRejectModal}
        onClose={() => setShowRejectModal(false)}
        onConfirm={markFailed}
        title="Tandai Submission Gagal?"
        description={
          selected ? (
            <>
              Submission lembar jawaban mahasiswa <strong className="text-gray-800">{selected.nama_mahasiswa as string}</strong> ({selected.nim as string}) akan ditandai sebagai <strong>GAGAL</strong> secara permanen.
            </>
          ) : null
        }
        confirmText="Ya, Tandai Gagal"
        cancelText="Batal"
        variant="danger"
        icon="warning"
        loading={saving}
        loadingText="Memproses..."
      />
    </DashboardLayout>
  );
}

export default function ReviewPage() {
  return (
    <Suspense
      fallback={
        <DashboardLayout title="Review Manual">
          <div className="flex items-center justify-center h-64">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600" />
          </div>
        </DashboardLayout>
      }
    >
      <ReviewPageContent />
    </Suspense>
  );
}
