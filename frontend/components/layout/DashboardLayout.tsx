// components/layout/DashboardLayout.tsx — Layout wrapper untuk semua halaman dashboard
"use client";
import { useEffect, useState } from "react";
import { useRouter, usePathname } from "next/navigation";
import { Sidebar } from "./Sidebar";
import { Bell, RefreshCw } from "lucide-react";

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

  // Cek auth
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
      <Sidebar />

      {/* Main content */}
      <main className="flex-1 ml-64 min-h-screen flex flex-col">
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
            <div className="h-4 w-px bg-gray-200" />
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-full bg-blue-600 flex items-center justify-center overflow-hidden border border-gray-200">
                {adminAvatar ? (
                  <img src={adminAvatar} alt="Avatar" className="w-full h-full object-cover" />
                ) : (
                  <span className="text-white text-xs font-bold">
                    {adminName.charAt(0).toUpperCase()}
                  </span>
                )}
              </div>
              <span className="text-sm font-medium text-gray-700">
                {adminName}
              </span>
            </div>
          </div>
        </header>

        {/* Page content */}
        <div className="flex-1 p-6">{children}</div>
      </main>
    </div>
  );
}
