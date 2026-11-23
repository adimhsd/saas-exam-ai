// components/layout/DashboardLayout.tsx — Layout wrapper untuk semua halaman dashboard (Ubuntu Yaru Theme)
"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, usePathname } from "next/navigation";
import { Sidebar } from "./Sidebar";
import { RefreshCw } from "lucide-react";
import { authAPI } from "@/lib/api";
import { ThemeToggle } from "@/components/ui/ThemeToggle";

interface DashboardLayoutProps {
  children: React.ReactNode;
  title?: string;
  subtitle?: string;
  onRefresh?: () => void;
  autoRefreshSeconds?: number;
}

export function DashboardLayout({
  children,
  title,
  subtitle,
  onRefresh,
  autoRefreshSeconds,
}: DashboardLayoutProps) {
  const router = useRouter();
  const pathname = usePathname();
  const [adminName, setAdminName] = useState("Admin");
  const [adminAvatar, setAdminAvatar] = useState("");
  const [countdown, setCountdown] = useState(autoRefreshSeconds || 0);
  const [refreshing, setRefreshing] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  useEffect(() => {
    const savedCollapsed = localStorage.getItem("sidebar_collapsed");
    if (savedCollapsed === "true") {
      setSidebarCollapsed(true);
    }
  }, []);

  const toggleSidebar = () => {
    setSidebarCollapsed((prev) => {
      const next = !prev;
      localStorage.setItem("sidebar_collapsed", String(next));
      return next;
    });
  };

  // Cek auth & fetch fresh data
  useEffect(() => {
    const token = localStorage.getItem("access_token");
    if (!token) {
      router.push("/");
      return;
    }

    const name = localStorage.getItem("admin_name");
    if (name) setAdminName(name);
    const avatar = localStorage.getItem("admin_avatar");
    if (avatar) setAdminAvatar(avatar);

    authAPI
      .me()
      .then((res) => {
        const freshName = res.data.nama || "Admin";
        const freshAvatar = res.data.foto_profil || "";
        setAdminName(freshName);
        setAdminAvatar(freshAvatar);
        localStorage.setItem("admin_name", freshName);
        localStorage.setItem("admin_avatar", freshAvatar);
      })
      .catch((err) => {
        console.error("Gagal menyinkronkan data profil admin", err);
      });
  }, [router]);

  // Auto-refresh countdown
  useEffect(() => {
    if (!autoRefreshSeconds || !onRefresh) return;
    setCountdown(autoRefreshSeconds);

    const interval = setInterval(() => {
      setCountdown((prev) => {
        if (prev <= 1) {
          handleRefresh();
          return autoRefreshSeconds;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [autoRefreshSeconds, pathname]);

  const handleRefresh = async () => {
    if (!onRefresh) return;
    setRefreshing(true);
    await onRefresh();
    setRefreshing(false);
  };

  return (
    <div className="yaru-dashboard min-h-screen flex text-ink-primary">
      <Sidebar collapsed={sidebarCollapsed} onToggle={toggleSidebar} />

      {/* Main content */}
      <main
        className={`flex-1 min-h-screen flex flex-col transition-all duration-200 ${
          sidebarCollapsed ? "ml-20" : "ml-64"
        }`}
      >
        {/* Header Sticky Yaru */}
        <header
          className="sticky top-0 z-30 border-b border-line backdrop-blur-md px-6 py-3.5 flex items-center justify-between gap-4"
          style={{ backgroundColor: "var(--bg-navbar)" }}
        >
          <div className="min-w-0">
            {title && (
              <h1 className="text-lg font-bold text-ink-primary truncate">{title}</h1>
            )}
            {subtitle && (
              <p className="text-xs sm:text-sm text-ink-muted mt-0.5 truncate">{subtitle}</p>
            )}
          </div>

          <div className="flex items-center gap-3 shrink-0">
            {onRefresh && (
              <button
                onClick={handleRefresh}
                className="flex items-center gap-1.5 text-sm text-ink-muted hover:text-ink-primary transition-colors"
                title="Refresh data"
              >
                <RefreshCw
                  size={14}
                  className={refreshing ? "animate-spin text-ubuntu-orange" : ""}
                />
                {autoRefreshSeconds && (
                  <span className="font-mono text-xs text-ink-muted hidden sm:inline">
                    {countdown}s
                  </span>
                )}
              </button>
            )}
            {onRefresh && <div className="h-4 w-px bg-line" />}

            {/* Theme Switcher (Yaru Light / Dark) */}
            <ThemeToggle />

            {/* Admin profile indicator */}
            <Link
              href="/dashboard/profil"
              className="flex items-center gap-2.5 bg-surface-card border border-line rounded-full py-1 pl-1 pr-3.5 shadow-yaru hover:border-ubuntu-orange/50 hover:bg-surface-hover transition-all cursor-pointer"
              title="Buka Pengaturan Profil"
            >
              <div className="w-8 h-8 rounded-full bg-ubuntu-orange flex items-center justify-center overflow-hidden border border-line shrink-0">
                {adminAvatar ? (
                  <img src={adminAvatar} alt="Avatar" className="w-full h-full object-cover" />
                ) : (
                  <span className="text-white text-xs font-bold">
                    {adminName.charAt(0).toUpperCase()}
                  </span>
                )}
              </div>
              <div className="hidden sm:flex flex-col text-left">
                <span className="text-xs font-bold text-ink-primary leading-tight">
                  {adminName}
                </span>
                <span className="font-mono text-[10px] text-ink-muted leading-none mt-0.5">
                  Dosen / Admin
                </span>
              </div>
            </Link>
          </div>
        </header>

        {/* Page content */}
        <div className="flex-1 p-6">{children}</div>
      </main>
    </div>
  );
}
