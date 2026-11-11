// components/ui/ConfirmModal.tsx — Komponen Pop-up Konfirmasi & Notifikasi Seragam
"use client";

import React from "react";
import { AlertTriangle, Trash2, CheckCircle2, Info, Lock, Unlock, Zap, X } from "lucide-react";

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
    iconWrap: "bg-red-50 border-red-200 text-red-600",
    confirmBtn: "bg-red-600 hover:bg-red-700 text-white",
  },
  warning: {
    iconWrap: "bg-amber-50 border-amber-200 text-amber-600",
    confirmBtn: "bg-amber-600 hover:bg-amber-700 text-white",
  },
  success: {
    iconWrap: "bg-emerald-50 border-emerald-200 text-emerald-600",
    confirmBtn: "bg-emerald-600 hover:bg-emerald-700 text-white",
  },
  primary: {
    iconWrap: "bg-blue-50 border-blue-200 text-blue-600",
    confirmBtn: "bg-blue-600 hover:bg-blue-700 text-white",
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
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-gray-900/50 backdrop-blur-xs p-4 animate-in fade-in duration-150">
      <div className="bg-white rounded-2xl border border-gray-200 shadow-xl w-full max-w-sm p-6 relative">
        <div className="flex items-start justify-between gap-3 mb-4">
          <div
            className={`w-10 h-10 rounded-xl border flex items-center justify-center shrink-0 ${style.iconWrap}`}
          >
            {renderIcon()}
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={loading}
            className="text-gray-400 hover:text-gray-600 p-1 rounded-lg hover:bg-gray-100 transition-colors disabled:opacity-50"
            aria-label="Tutup"
          >
            <X size={16} />
          </button>
        </div>

        <h3 className="font-bold text-base text-gray-900 leading-tight">{title}</h3>
        <div className="text-xs text-gray-500 mt-1.5 leading-relaxed">{description}</div>

        {errorText && (
          <div className="mt-3 px-3 py-2 rounded-lg bg-red-50 border border-red-200 text-xs text-red-600 font-medium">
            {errorText}
          </div>
        )}

        <div className="mt-6 flex items-center justify-end gap-2">
          {!hideCancel && (
            <button
              type="button"
              onClick={onClose}
              disabled={loading}
              className="flex-1 px-4 py-2.5 border border-gray-200 rounded-lg text-xs font-semibold text-gray-600 hover:bg-gray-50 transition-colors disabled:opacity-50"
            >
              {cancelText}
            </button>
          )}
          <button
            type="button"
            onClick={onConfirm || onClose}
            disabled={loading}
            className={`flex-1 px-4 py-2.5 rounded-lg text-xs font-bold shadow-2xs transition-colors disabled:opacity-50 ${style.confirmBtn}`}
          >
            {loading ? loadingText : confirmText}
          </button>
        </div>
      </div>
    </div>
  );
}
