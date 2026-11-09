// components/ujian/QRCodeModal.tsx — Modal QR Code & Mode Proyektor Kelas
"use client";

import { useState, useEffect, useMemo, FC } from "react";
import {
  QrCode,
  Download,
  Copy,
  Check,
  Maximize2,
  Minimize2,
  X,
  Clock,
  GraduationCap,
  Sparkles,
  Loader2,
} from "lucide-react";
import { ujianAPI } from "@/lib/api";
import { downloadBlob, formatDate } from "@/lib/utils";

export interface UjianQRData {
  id: number;
  nama: string;
  nama_mk: string;
  kelas?: string;
  status: string;
  batas_waktu?: string;
  batas_upload_selesai?: string;
}

interface QRCodeModalProps {
  ujian: UjianQRData | null;
  isOpen: boolean;
  onClose: () => void;
}

export const QRCodeModal: FC<QRCodeModalProps> = ({ ujian, isOpen, onClose }) => {
  const [isProjector, setIsProjector] = useState(false);
  const [copied, setCopied] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const [currentTime, setCurrentTime] = useState("");
  const [qrBlobUrl, setQrBlobUrl] = useState<string>("");
  const [loadingQr, setLoadingQr] = useState(false);

  // Live clock for projector mode
  useEffect(() => {
    if (!isProjector) return;
    const updateTime = () => {
      const now = new Date();
      setCurrentTime(
        now.toLocaleTimeString("id-ID", {
          hour: "2-digit",
          minute: "2-digit",
          second: "2-digit",
        }) + " WIB"
      );
    };
    updateTime();
    const timer = setInterval(updateTime, 1000);
    return () => clearInterval(timer);
  }, [isProjector]);

  // Reset projector state when modal opens with new exam
  useEffect(() => {
    if (ujian) {
      setIsProjector(false);
    }
  }, [ujian]);

  // Parse available classes from comma-separated string
  const availableClasses = useMemo(() => {
    if (!ujian?.kelas) return [];
    return ujian.kelas
      .split(",")
      .map((k) => k.trim())
      .filter(Boolean);
  }, [ujian?.kelas]);

  // Unified Student Upload URL (tanpa parameter ujian_id)
  const uploadUrl = useMemo(() => {
    if (typeof window === "undefined") return "https://exam.adi-muhamad.my.id/upload";
    return `${window.location.origin}/upload`;
  }, []);

  // Fetch QR Image via authenticated API into a Blob URL so <img> can render it
  useEffect(() => {
    if (!isOpen || !ujian || !uploadUrl) return;
    let active = true;
    let objectUrl = "";
    setLoadingQr(true);

    ujianAPI
      .getQRCode(ujian.id, { url: uploadUrl })
      .then((res) => {
        if (!active) return;
        const blob = new Blob([res.data], { type: "image/png" });
        objectUrl = URL.createObjectURL(blob);
        setQrBlobUrl(objectUrl);
      })
      .catch((err) => {
        console.error("Gagal memuat QR code", err);
        if (active) setQrBlobUrl("");
      })
      .finally(() => {
        if (active) setLoadingQr(false);
      });

    return () => {
      active = false;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [isOpen, ujian, uploadUrl]);

  if (!isOpen || !ujian) return null;

  const handleCopyLink = () => {
    if (!uploadUrl) return;
    navigator.clipboard.writeText(uploadUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownloadPNG = async () => {
    if (!ujian) return;
    setDownloading(true);
    try {
      const res = await ujianAPI.getQRCode(ujian.id, {
        url: uploadUrl,
        download: true,
      });
      const blob = new Blob([res.data], { type: "image/png" });
      const cleanName = ujian.nama.replace(/\s+/g, "_").toLowerCase();
      downloadBlob(blob, `qrcode_${cleanName}.png`);
    } catch (err) {
      console.error("Gagal download QR code", err);
      alert("Gagal mengunduh file QR code PNG.");
    } finally {
      setDownloading(false);
    }
  };

  const deadline = ujian.batas_upload_selesai || ujian.batas_waktu;

  // ── Mode Proyektor Layar Penuh ──
  if (isProjector) {
    return (
      <div className="fixed inset-0 z-50 bg-slate-950 text-white flex flex-col justify-between p-6 md:p-10 select-none animate-in fade-in duration-200">
        {/* Top Header */}
        <div className="flex items-center justify-between border-b border-slate-800 pb-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-blue-600 flex items-center justify-center text-white shadow-lg shadow-blue-500/20">
              <GraduationCap size={22} />
            </div>
            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-blue-400">
                UNIVERSITAS KUNINGAN &bull; PORTAL UJIAN
              </p>
              <h1 className="text-xl md:text-2xl font-black text-white leading-tight">
                {ujian.nama}
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-4">
            {currentTime && (
              <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-800 text-slate-300 font-mono text-sm font-semibold">
                <Clock size={15} className="text-blue-400" />
                {currentTime}
              </div>
            )}
            <button
              onClick={() => setIsProjector(false)}
              className="flex items-center gap-1.5 px-4 py-2 bg-slate-800 hover:bg-slate-700 text-white text-xs font-bold rounded-lg border border-slate-700 transition-colors shadow-sm"
              title="Keluar dari layar penuh"
            >
              <Minimize2 size={14} />
              Tutup Layar Penuh (ESC)
            </button>
          </div>
        </div>

        {/* Center Stage: QR & Instructions */}
        <div className="flex-1 flex flex-col items-center justify-center my-6 text-center">
          <div className="bg-white p-6 md:p-8 rounded-3xl shadow-2xl flex flex-col items-center max-w-md w-full border border-slate-200">
            {/* Class Pill */}
            {availableClasses.length > 0 && (
              <span className="mb-3 px-3.5 py-1 bg-slate-100 text-slate-800 font-bold text-xs uppercase tracking-wider rounded-full">
                Kelas: {availableClasses.join(", ")}
              </span>
            )}

            {/* Giant QR Image */}
            <div className="w-64 h-64 md:w-80 md:h-80 relative flex items-center justify-center bg-white rounded-2xl overflow-hidden shadow-inner">
              {loadingQr ? (
                <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
              ) : qrBlobUrl ? (
                <img
                  src={qrBlobUrl}
                  alt={`QR Code ${ujian.nama}`}
                  className="w-full h-full object-contain"
                />
              ) : (
                <span className="text-xs text-slate-400">Gagal memuat QR Code</span>
              )}
            </div>

            <p className="mt-4 text-xs font-bold uppercase tracking-wider text-slate-400">
              Mata Kuliah
            </p>
            <p className="text-base font-extrabold text-slate-900 mt-0.5">
              {ujian.nama_mk}
            </p>

            <div className="mt-3 w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5">
              <p className="text-xs text-slate-500 font-medium">Atau akses langsung via URL:</p>
              <p className="font-mono text-xs font-bold text-blue-700 truncate select-all mt-0.5">
                {uploadUrl}
              </p>
            </div>
          </div>

          <div className="mt-5 text-slate-300 max-w-lg">
            <p className="text-sm md:text-base font-semibold flex items-center justify-center gap-2 text-white">
              <Sparkles size={16} className="text-amber-400" />
              Arahkan kamera HP ke QR Code di layar untuk mengunggah lembar jawaban
            </p>
            {deadline && (
              <p className="text-xs text-slate-400 mt-1">
                Batas pengumpulan:{" "}
                <span className="font-bold text-amber-300">
                  {formatDate(deadline)}
                </span>
              </p>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between text-xs text-slate-500 border-t border-slate-800 pt-3">
          <span>AI Exam Assessment System &bull; Universitas Kuningan</span>
          <span className="font-medium text-emerald-400">
            &bull; Status Form Upload: {ujian.status}
          </span>
        </div>
      </div>
    );
  }

  // ── Standard Modal Popup ──
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-4 animate-in fade-in duration-150">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-md border border-gray-200 overflow-hidden flex flex-col">
        {/* Header */}
        <div className="px-5 py-4 border-b border-gray-100 flex items-center justify-between bg-gray-50/80">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-blue-100 text-blue-700 flex items-center justify-center">
              <QrCode size={18} />
            </div>
            <div>
              <h3 className="font-bold text-sm text-gray-900 leading-tight">
                QR Code Akses Ujian
              </h3>
              <p className="text-xs text-gray-500 truncate max-w-[240px]">
                {ujian.nama}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-gray-400 hover:text-gray-700 hover:bg-gray-200 transition-colors"
          >
            <X size={18} />
          </button>
        </div>

        {/* Content */}
        <div className="p-5 flex flex-col items-center">
          {/* Class Info Badge */}
          {availableClasses.length > 0 && (
            <div className="w-full mb-4 flex items-center justify-center gap-1.5 flex-wrap">
              <span className="text-xs text-gray-500 font-medium">Kelas Peserta:</span>
              {availableClasses.map((k) => (
                <span
                  key={k}
                  className="px-2.5 py-0.5 text-xs rounded-full bg-blue-50 text-blue-700 border border-blue-200 font-semibold"
                >
                  {k}
                </span>
              ))}
            </div>
          )}

          {/* QR Box */}
          <div className="p-3 bg-white rounded-2xl border-2 border-gray-100 shadow-sm flex items-center justify-center w-64 h-64">
            {loadingQr ? (
              <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
            ) : qrBlobUrl ? (
              <img
                src={qrBlobUrl}
                alt={`QR Code ${ujian.nama}`}
                className="w-56 h-56 object-contain rounded-lg"
              />
            ) : (
              <span className="text-xs text-gray-400">Gagal memuat QR Code</span>
            )}
          </div>

          <p className="text-xs text-gray-500 text-center mt-3 leading-relaxed">
            Mahasiswa langsung diarahkan ke portal upload jawaban terpadu.
          </p>

          {/* URL Box & Copy */}
          <div className="mt-3.5 w-full flex items-center gap-1.5 bg-gray-50 border border-gray-200 rounded-lg px-2.5 py-1.5">
            <input
              type="text"
              readOnly
              value={uploadUrl}
              className="bg-transparent text-xs font-mono text-gray-600 flex-1 outline-none select-all truncate"
            />
            <button
              onClick={handleCopyLink}
              className="flex items-center gap-1 text-xs px-2.5 py-1 bg-white border border-gray-200 rounded-md font-semibold text-gray-700 hover:bg-gray-100 transition-colors shrink-0"
              title="Salin URL upload"
            >
              {copied ? (
                <>
                  <Check size={12} className="text-emerald-600" />
                  <span className="text-emerald-600">Tersalin</span>
                </>
              ) : (
                <>
                  <Copy size={12} />
                  <span>Salin</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="p-4 bg-gray-50 border-t border-gray-100 flex items-center justify-between gap-2">
          <button
            onClick={() => setIsProjector(true)}
            className="flex-1 flex items-center justify-center gap-1.5 px-3 py-2 bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold rounded-lg transition-colors shadow-2xs"
            title="Buka tampilan fullscreen proyektor untuk kelas"
          >
            <Maximize2 size={13} />
            Mode Proyektor
          </button>

          <button
            onClick={handleDownloadPNG}
            disabled={downloading}
            className="flex-1 flex items-center justify-center gap-1.5 px-3 py-2 bg-white border border-gray-200 hover:bg-gray-100 text-gray-800 text-xs font-bold rounded-lg transition-colors disabled:opacity-50"
            title="Download gambar QR Code format PNG"
          >
            <Download size={13} />
            {downloading ? "Mengunduh..." : "Download PNG"}
          </button>
        </div>
      </div>
    </div>
  );
};
