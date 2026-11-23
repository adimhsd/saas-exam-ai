// components/ui/StatusBadge.tsx — Badge status submission (Ubuntu Yaru Theme)
"use client";
import { STATUS_CONFIG } from "@/lib/utils";

interface StatusBadgeProps {
  status: string;
  size?: "sm" | "md";
}

export function StatusBadge({ status, size = "md" }: StatusBadgeProps) {
  const config = STATUS_CONFIG[status] || {
    label: status,
    color: "text-ink-secondary",
    bg: "bg-surface-elevated border border-line",
  };

  const sizeClass = size === "sm" ? "text-[11px] px-2 py-0.5" : "text-xs px-2.5 py-1";

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-md font-mono font-bold ${sizeClass} ${config.bg} ${config.color}`}
    >
      {config.pulse && (
        <span className="relative flex h-2 w-2">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 bg-ubuntu-orange" />
          <span className="relative inline-flex rounded-full h-2 w-2 bg-ubuntu-orange" />
        </span>
      )}
      {config.label}
    </span>
  );
}
