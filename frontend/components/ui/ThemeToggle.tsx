// components/ui/ThemeToggle.tsx — Tombol Switcher Yaru Light / Yaru Dark
"use client";

import { useEffect, useState } from "react";
import { Sun, Moon } from "lucide-react";
import { cn } from "@/lib/utils";

type ThemeMode = "light" | "dark";

interface ThemeToggleProps {
  className?: string;
  compact?: boolean;
}

function readStoredTheme(): ThemeMode {
  if (typeof window === "undefined") return "dark";
  const attr = document.documentElement.getAttribute("data-theme");
  if (attr === "light" || attr === "dark") return attr;
  const saved = localStorage.getItem("adi_lp_theme") || localStorage.getItem("theme");
  return saved === "light" ? "light" : "dark";
}

function persistTheme(next: ThemeMode) {
  document.documentElement.setAttribute("data-theme", next);
  try {
    localStorage.setItem("adi_lp_theme", next);
    localStorage.setItem("theme", next);
    if (window.location.hostname.endsWith("adi-muhamad.my.id")) {
      document.cookie = `adi_lp_theme=${next}; domain=.adi-muhamad.my.id; path=/; max-age=31536000; SameSite=Lax`;
    }
  } catch {
    // Abaikan jika storage/cookie dibatasi browser
  }
}

export function ThemeToggle({ className, compact = false }: ThemeToggleProps) {
  const [theme, setTheme] = useState<ThemeMode>("dark");
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    const initial = readStoredTheme();
    setTheme(initial);
    document.documentElement.setAttribute("data-theme", initial);
    setMounted(true);
  }, []);

  const handleToggle = () => {
    const next: ThemeMode = theme === "light" ? "dark" : "light";
    setTheme(next);
    persistTheme(next);
  };

  const isDark = !mounted || theme === "dark";

  return (
    <button
      type="button"
      onClick={handleToggle}
      aria-label="Ganti Tema Terang/Gelap"
      title={isDark ? "Beralih ke Yaru Light Mode" : "Beralih ke Yaru Dark Mode"}
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border border-line bg-surface-card text-ink-primary shadow-yaru transition-all hover:border-ubuntu-orange/50 hover:bg-surface-hover active:scale-95",
        compact ? "p-2" : "px-3 py-1.5 text-xs font-medium",
        className
      )}
    >
      {isDark ? (
        <Sun className="h-3.5 w-3.5 text-ubuntu-orange" />
      ) : (
        <Moon className="h-3.5 w-3.5 text-ubuntu-aubergine" />
      )}
      {!compact && <span>{isDark ? "Light" : "Dark"}</span>}
    </button>
  );
}
