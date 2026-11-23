// components/ui/ConfirmModal.tsx — Komponen Pop-up Konfirmasi & Notifikasi Seragam (Ubuntu Yaru Theme)
"use client";

import React from "react";
import {
  AlertTriangle,
  Trash2,
  CheckCircle2,
  Info,
  Lock,
  Unlock,
  Zap,
  X,
} from "lucide-react";

export type ConfirmModalVariant = "danger" | "warning" | "success" | "primary";

export interface ConfirmModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm?: () => void;
  title: string;
  description: React.ReactNode;
  confirmText?: string;
  cancelText?: string;
  hideCancel?: boolean;
  variant?: ConfirmModalVariant;
  icon?: "trash" | "warning" | "lock" | "unlock" | "zap" | "check" | "info";
  loading?: boolean;
  loadingText?: string;
  errorText?: string;
}

const VARIANT_STYLES: Record<
  ConfirmModalVariant,
  {
    iconWrap: string;
    confirmBtn: string;
  }
> = {
  danger: {
    iconWrap:
      "bg-[#C7162B]/12 border-[#C7162B]/30 text-[#C7162B] dark:bg-[#E01B24]/15 dark:border-[#E01B24]/40 dark:text-[#f87171]",
    confirmBtn: "bg-[#C7162B] hover:bg-[#a81224] dark:bg-[#E01B24] dark:hover:bg-[#c5171f] text-white",
  },
  warning: {
    iconWrap:
      "bg-[#E99B00]/12 border-[#E99B00]/35 text-[#9a6700] dark:bg-[#F5C211]/15 dark:border-[#F5C211]/40 dark:text-[#F5C211]",
    confirmBtn: "bg-[#E99B00] hover:bg-[#cf8a00] text-white",
  },
  success: {
    iconWrap:
      "bg-[#0E8420]/12 border-[#0E8420]/30 text-[#0E8420] dark:bg-[#26A269]/15 dark:border-[#26A269]/40 dark:text-[#26A269]",
    confirmBtn: "bg-[#0E8420] hover:bg-[#0b6b19] dark:bg-[#26A269] dark:hover:bg-[#1e8756] text-white",
  },
  primary: {
    iconWrap: "bg-ubuntu-orange/12 border-ubuntu-orange/35 text-ubuntu-orange",
    confirmBtn:
      "bg-ubuntu-orange hover:bg-ubuntu-orangeHover active:bg-ubuntu-orangeActive text-white shadow-yaru-primary",
  },
};

export function ConfirmModal({
  isOpen,
  onClose,
  onConfirm,
  title,
  description,
  confirmText = "Ya, Lanjutkan",
  cancelText = "Batal",
  hideCancel = false,
  variant = "danger",
  icon,
  loading = false,
  loadingText = "Memproses...",
  errorText,
}: ConfirmModalProps) {
  if (!isOpen) return null;

  const style = VARIANT_STYLES[variant] || VARIANT_STYLES.danger;

  const renderIcon = () => {
    const iconType =
      icon ||
      (variant === "danger"
        ? "trash"
        : variant === "warning"
          ? "warning"
          : variant === "success"
            ? "check"
            : "info");

    switch (iconType) {
      case "trash":
        return <Trash2 size={20} />;
      case "lock":
        return <Lock size={20} />;
      case "unlock":
        return <Unlock size={20} />;
      case "zap":
        return <Zap size={20} />;
      case "check":
        return <CheckCircle2 size={20} />;
      case "info":
        return <Info size={20} />;
      case "warning":
      default:
        return <AlertTriangle size={20} />;
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4">
      <div className="bg-surface-card rounded-xl border border-line shadow-yaru w-full max-w-sm p-6 relative">
        <div className="flex items-start justify-between gap-3 mb-4">
          <div
            className={`w-10 h-10 rounded-lg border flex items-center justify-center shrink-0 ${style.iconWrap}`}
          >
            {renderIcon()}
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={loading}
            className="text-ink-muted hover:text-ink-primary p-1 rounded-lg hover:bg-surface-hover transition-colors disabled:opacity-50"
            aria-label="Tutup"
          >
            <X size={16} />
          </button>
        </div>

        <h3 className="font-bold text-base text-ink-primary leading-tight">{title}</h3>
        <div className="text-xs text-ink-muted mt-1.5 leading-relaxed">{description}</div>

        {errorText && (
          <div className="mt-3 px-3 py-2 rounded-lg bg-[#C7162B]/10 dark:bg-[#E01B24]/15 border border-[#C7162B]/30 text-xs text-[#C7162B] dark:text-[#f87171] font-medium">
            {errorText}
          </div>
        )}

        <div className="mt-6 flex items-center justify-end gap-2">
          {!hideCancel && (
            <button
              type="button"
              onClick={onClose}
              disabled={loading}
              className="flex-1 px-4 py-2.5 border border-line bg-surface-elevated rounded-lg text-xs font-medium text-ink-primary hover:bg-surface-hover transition-colors disabled:opacity-50"
            >
              {cancelText}
            </button>
          )}
          <button
            type="button"
            onClick={onConfirm || onClose}
            disabled={loading}
            className={`flex-1 px-4 py-2.5 rounded-lg text-xs font-bold transition-colors disabled:opacity-50 ${style.confirmBtn}`}
          >
            {loading ? loadingText : confirmText}
          </button>
        </div>
      </div>
    </div>
  );
}
