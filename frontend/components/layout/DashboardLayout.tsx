// components/layout/DashboardLayout.tsx — Layout wrapper untuk semua halaman dashboard
"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, usePathname } from "next/navigation";
import { Sidebar } from "./Sidebar";
import { RefreshCw } from "lucide-react";
import { authAPI } from "@/lib/api";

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
    
    // Load local storage values as fast fallback
    const name = localStorage.getItem("admin_name");
    if (name) setAdminName(name);
    const avatar = localStorage.getItem("admin_avatar");
    if (avatar) setAdminAvatar(avatar);

    // Fetch fresh info from backend
    authAPI.me()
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
    <div className="min-h-screen bg-gray-50 flex">
      <Sidebar collapsed={sidebarCollapsed} onToggle={toggleSidebar} />

      {/* Main content */}
      <main
        className={`flex-1 min-h-screen flex flex-col transition-all duration-200 ${
          sidebarCollapsed ? "ml-20" : "ml-64"
        }`}
      >
        {/* Header */}
        <header className="sticky top-0 z-30 bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between">
          <div>
            {title && (
              <h1 className="text-lg font-bold text-gray-900">{title}</h1>
            )}
            {subtitle && (
              <p className="text-sm text-gray-500 mt-0.5">{subtitle}</p>
            )}
          </div>

          <div className="flex items-center gap-3">
            {onRefresh && (
              <button
                onClick={handleRefresh}
                className="flex items-center gap-1.5 text-sm text-gray-500 hover:text-gray-800 transition-colors"
                title="Refresh data"
              >
                <RefreshCw
                  size={14}
                  className={refreshing ? "animate-spin" : ""}
                />
                {autoRefreshSeconds && (
                  <span className="text-xs text-gray-400">
                    Refresh dalam {countdown}s
                  </span>
                )}
              </button>
            )}
            {onRefresh && <div className="h-4 w-px bg-gray-200" />}
            
            {/* Admin profile indicator */}
            <Link
              href="/dashboard/profil"
              className="flex items-center gap-3 bg-gray-50 border border-gray-100 rounded-full py-1 pl-1 pr-4 shadow-sm hover:bg-gray-100/80 transition-all cursor-pointer"
              title="Buka Pengaturan Profil"
            >
              <div className="w-8 h-8 rounded-full bg-blue-600 flex items-center justify-center overflow-hidden border border-gray-200 shadow-sm shrink-0">
                {adminAvatar ? (
                  <img src={adminAvatar} alt="Avatar" className="w-full h-full object-cover" />
                ) : (
                  <span className="text-white text-xs font-black">
                    {adminName.charAt(0).toUpperCase()}
                  </span>
                )}
              </div>
              <div className="flex flex-col text-left">
                <span className="text-xs font-semibold text-gray-800 leading-tight">
                  {adminName}
                </span>
                <span className="text-[10px] text-gray-400 font-semibold uppercase tracking-wider leading-none mt-0.5">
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
