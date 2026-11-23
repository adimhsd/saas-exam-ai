// components/ujian/QRCodeModal.tsx — Modal QR Code & Mode Proyektor Kelas (Ubuntu Yaru Theme)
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

  useEffect(() => {
    if (ujian) {
      setIsProjector(false);
    }
  }, [ujian]);

  const availableClasses = useMemo(() => {
    if (!ujian?.kelas) return [];
    return ujian.kelas
      .split(",")
      .map((k) => k.trim())
      .filter(Boolean);
  }, [ujian?.kelas]);

  const uploadUrl = useMemo(() => {
    if (typeof window === "undefined") return "https://exam.adi-muhamad.my.id/upload";
    return `${window.location.origin}/upload`;
  }, []);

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

  // ── Mode Proyektor Layar Penuh (Yaru Warm Dark + Aubergine Ambient) ──
  if (isProjector) {
    return (
      <div
        className="fixed inset-0 z-50 bg-[#1E1E1E] text-[#F7F7F7] flex flex-col justify-between p-6 md:p-10 select-none"
        style={{
          backgroundImage:
            "radial-gradient(circle at 12% 15%, rgba(233, 84, 32, 0.14), transparent 40%), radial-gradient(circle at 88% 20%, rgba(119, 33, 111, 0.22), transparent 42%)",
        }}
      >
        {/* Top Header */}
        <div className="flex items-center justify-between border-b border-[#3D3D3D] pb-4">
          <div className="flex items-center gap-3">
            <img
              src="/logo-app.png"
              alt="Logo AI Exam System"
              className="w-10 h-10 object-contain shrink-0"
            />
            <div>
              <p className="font-mono text-xs font-bold text-ubuntu-orange">
                Universitas Kuningan · Portal Ujian
              </p>
              <h1 className="text-xl md:text-2xl font-bold text-[#F7F7F7] leading-tight">
                {ujian.nama}
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-4">
            {currentTime && (
              <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-lg bg-[#242424] border border-[#3D3D3D] text-[#D4D4D4] font-mono text-sm font-bold">
                <Clock size={15} className="text-ubuntu-orange" />
                {currentTime}
              </div>
            )}
            <button
              onClick={() => setIsProjector(false)}
              className="flex items-center gap-1.5 px-4 py-2 bg-[#2C2C2C] hover:bg-[#363636] text-[#F7F7F7] text-xs font-bold rounded-lg border border-[#3D3D3D] transition-colors"
              title="Keluar dari layar penuh"
            >
              <Minimize2 size={14} />
              Tutup Layar Penuh
            </button>
          </div>
        </div>

        {/* Center Stage: QR & Instructions */}
        <div className="flex-1 flex flex-col items-center justify-center my-6 text-center">
          {/* QR card intentionally stays crisp white for optimal camera scanning */}
          <div className="bg-white p-6 md:p-8 rounded-xl shadow-2xl flex flex-col items-center max-w-md w-full border border-[#DCDCDC]">
            {availableClasses.length > 0 && (
              <span className="mb-3 px-3 py-1 bg-[#F2F2F2] text-[#111111] font-mono font-bold text-xs rounded-full border border-[#DCDCDC]">
                Kelas: {availableClasses.join(", ")}
              </span>
            )}

            <div className="w-64 h-64 md:w-80 md:h-80 relative flex items-center justify-center bg-white rounded-xl overflow-hidden">
              {loadingQr ? (
                <Loader2 className="w-8 h-8 animate-spin text-ubuntu-orange" />
              ) : qrBlobUrl ? (
                <img
                  src={qrBlobUrl}
                  alt={`QR Code ${ujian.nama}`}
                  className="w-full h-full object-contain"
                />
              ) : (
                <span className="text-xs text-[#5E5E5E]">Gagal memuat QR Code</span>
              )}
            </div>

            <p className="mt-4 font-mono text-xs text-[#5E5E5E]">Mata Kuliah</p>
            <p className="text-base font-bold text-[#111111] mt-0.5">{ujian.nama_mk}</p>

            <div className="mt-3 w-full bg-[#F2F2F2] border border-[#DCDCDC] rounded-lg p-2.5">
              <p className="text-xs text-[#5E5E5E]">Atau akses langsung via URL:</p>
              <p className="font-mono text-xs font-bold text-ubuntu-orange truncate select-all mt-0.5">
                {uploadUrl}
              </p>
            </div>
          </div>

          <div className="mt-5 text-[#D4D4D4] max-w-lg">
            <p className="text-sm md:text-base font-medium flex items-center justify-center gap-2 text-[#F7F7F7]">
              <Sparkles size={16} className="text-[#F5C211]" />
              Arahkan kamera HP ke QR Code di layar untuk mengunggah lembar jawaban
            </p>
            {deadline && (
              <p className="text-xs text-[#B0B0B0] mt-1">
                Batas pengumpulan:{" "}
                <span className="font-mono font-bold text-[#F5C211]">
                  {formatDate(deadline)}
                </span>
              </p>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between text-xs text-[#B0B0B0] border-t border-[#3D3D3D] pt-3">
          <span>AI Exam Assessment System · Universitas Kuningan</span>
          <span className="font-mono font-bold text-[#26A269]">
            ● Status Form Upload: {ujian.status}
          </span>
        </div>
      </div>
    );
  }

  // ── Standard Modal Popup ──
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4">
      <div className="bg-surface-card rounded-xl shadow-yaru w-full max-w-md border border-line overflow-hidden flex flex-col">
        {/* Header */}
        <div className="px-5 py-4 border-b border-line flex items-center justify-between bg-surface-elevated">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-ubuntu-orange/15 text-ubuntu-orange flex items-center justify-center">
              <QrCode size={18} />
            </div>
            <div>
              <h3 className="font-bold text-sm text-ink-primary leading-tight">
                QR Code Akses Ujian
              </h3>
              <p className="text-xs text-ink-muted truncate max-w-[240px]">
                {ujian.nama}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-ink-muted hover:text-ink-primary hover:bg-surface-hover transition-colors"
            aria-label="Tutup modal QR"
          >
            <X size={18} />
          </button>
        </div>

        {/* Content */}
        <div className="p-5 flex flex-col items-center">
          {availableClasses.length > 0 && (
            <div className="w-full mb-4 flex items-center justify-center gap-1.5 flex-wrap">
              <span className="text-xs text-ink-muted font-medium">Kelas Peserta:</span>
              {availableClasses.map((k) => (
                <span
                  key={k}
                  className="px-2.5 py-0.5 font-mono text-xs rounded-md bg-ubuntu-orange/12 text-ubuntu-orange border border-ubuntu-orange/30 font-bold"
                >
                  {k}
                </span>
              ))}
            </div>
          )}

          {/* QR Box stays pure white for scanning reliability */}
          <div className="p-3 bg-white rounded-xl border border-line shadow-sm flex items-center justify-center w-64 h-64">
            {loadingQr ? (
              <Loader2 className="w-8 h-8 animate-spin text-ubuntu-orange" />
            ) : qrBlobUrl ? (
              <img
                src={qrBlobUrl}
                alt={`QR Code ${ujian.nama}`}
                className="w-56 h-56 object-contain rounded-lg"
              />
            ) : (
              <span className="text-xs text-[#5E5E5E]">Gagal memuat QR Code</span>
            )}
          </div>

          <p className="text-xs text-ink-muted text-center mt-3 leading-relaxed">
            Mahasiswa langsung diarahkan ke portal upload jawaban terpadu.
          </p>

          {/* URL Box & Copy */}
          <div className="mt-3.5 w-full flex items-center gap-1.5 bg-surface-elevated border border-line rounded-lg px-2.5 py-1.5">
            <input
              type="text"
              readOnly
              value={uploadUrl}
              className="bg-transparent text-xs font-mono text-ink-secondary flex-1 outline-none select-all truncate border-none"
            />
            <button
              onClick={handleCopyLink}
              className="flex items-center gap-1 text-xs px-2.5 py-1 bg-surface-card border border-line rounded-md font-medium text-ink-primary hover:bg-surface-hover transition-colors shrink-0"
              title="Salin URL upload"
            >
              {copied ? (
                <>
                  <Check size={12} className="text-[#0E8420] dark:text-[#26A269]" />
                  <span className="text-[#0E8420] dark:text-[#26A269]">Tersalin</span>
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
        <div className="p-4 bg-surface-elevated border-t border-line flex items-center justify-between gap-2">
          <button
            onClick={() => setIsProjector(true)}
            className="flex-1 flex items-center justify-center gap-1.5 px-3 py-2 bg-ubuntu-orange hover:bg-ubuntu-orangeHover text-white text-xs font-bold rounded-lg shadow-yaru-primary transition-colors"
            title="Buka tampilan fullscreen proyektor untuk kelas"
          >
            <Maximize2 size={13} />
            Mode Proyektor
          </button>

          <button
            onClick={handleDownloadPNG}
            disabled={downloading}
            className="flex-1 flex items-center justify-center gap-1.5 px-3 py-2 bg-surface-card border border-line hover:bg-surface-hover text-ink-primary text-xs font-bold rounded-lg transition-colors disabled:opacity-50"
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
