// components/layout/Sidebar.tsx — Sidebar navigasi dashboard
"use client";
import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard, ClipboardList, ListOrdered,
  Eye, Award, Users, BarChart3, BookOpen, LogOut, User,
  ShieldCheck, PanelLeftClose, PanelLeftOpen, LucideIcon
} from "lucide-react";
import { authAPI, dashboardAPI } from "@/lib/api";
import { cn } from "@/lib/utils";

interface SidebarProps {
  collapsed?: boolean;
  onToggle?: () => void;
}

interface NavItem {
  href: string;
  icon: LucideIcon;
  label: string;
  badgeKey?: "review" | "queue";
}

interface NavGroup {
  groupTitle: string;
  items: NavItem[];
}

const NAV_GROUPS: NavGroup[] = [
  {
    groupTitle: "Ringkasan",
    items: [
      { href: "/dashboard", icon: LayoutDashboard, label: "Overview" },
      { href: "/dashboard/analytics", icon: BarChart3, label: "Analytics & Biaya" },
    ],
  },
  {
    groupTitle: "Pelaksanaan Ujian",
    items: [
      { href: "/dashboard/ujian", icon: ClipboardList, label: "Manajemen Ujian" },
      { href: "/dashboard/hasil", icon: Award, label: "Hasil Penilaian" },
      { href: "/dashboard/review", icon: Eye, label: "Review Manual", badgeKey: "review" },
    ],
  },
  {
    groupTitle: "Master Data",
    items: [
      { href: "/dashboard/mahasiswa", icon: Users, label: "Data Mahasiswa" },
      { href: "/dashboard/mata-kuliah", icon: BookOpen, label: "Mata Kuliah" },
    ],
  },
  {
    groupTitle: "Sistem & Akun",
    items: [
      { href: "/dashboard/queue", icon: ListOrdered, label: "Antrian Sistem", badgeKey: "queue" },
      { href: "/dashboard/pengguna", icon: ShieldCheck, label: "Kelola Akun" },
      { href: "/dashboard/profil", icon: User, label: "Profil Saya" },
    ],
  },
];

export function Sidebar({ collapsed = false, onToggle }: SidebarProps) {
  const pathname = usePathname();
  const [reviewCount, setReviewCount] = useState<number>(0);
  const [queueCount, setQueueCount] = useState<number>(0);

  const fetchBadgeCounts = useCallback(async () => {
    try {
      const res = await dashboardAPI.getStats();
      const data = res.data;
      if (data) {
        setReviewCount(data.failed_ocr_count ?? 0);
        const processing = data.status_breakdown?.PROCESSING ?? 0;
        const queued = data.status_breakdown?.QUEUED ?? 0;
        setQueueCount(processing + queued);
      }
    } catch {
      // Abaikan error pada polling background
    }
  }, []);

  useEffect(() => {
    fetchBadgeCounts();
    const interval = setInterval(fetchBadgeCounts, 15000);
    return () => clearInterval(interval);
  }, [fetchBadgeCounts, pathname]);

  return (
    <aside
      className={cn(
        "fixed inset-y-0 left-0 z-40 bg-gray-900 flex flex-col border-r border-gray-800 transition-all duration-200",
        collapsed ? "w-20" : "w-64"
      )}
    >
      {/* Logo & Header Instansi */}
      <div
        className={cn(
          "py-4 border-b border-gray-800 flex items-center",
          collapsed ? "px-3 justify-center flex-col gap-2" : "px-5 justify-between"
        )}
      >
        <div className={cn("flex items-center", collapsed ? "justify-center" : "gap-3 overflow-hidden")}>
          <div
            className="w-9 h-9 rounded-xl bg-blue-600 flex items-center justify-center shadow-lg shadow-blue-500/20 shrink-0"
            title="AI Exam System — Universitas Kuningan"
          >
            <span className="text-white font-black text-sm tracking-tight">AI</span>
          </div>
          {!collapsed && (
            <div className="overflow-hidden">
              <p className="text-white font-bold text-sm leading-tight truncate">AI Exam System</p>
              <p className="text-gray-400 text-[11px] truncate mt-0.5">Universitas Kuningan</p>
            </div>
          )}
        </div>
        {onToggle && (
          <button
            type="button"
            onClick={onToggle}
            title={collapsed ? "Tampilkan menu sidebar" : "Sembunyikan menu sidebar"}
            className="p-1.5 rounded-lg text-gray-400 hover:text-white hover:bg-gray-800 transition-colors shrink-0"
          >
            {collapsed ? <PanelLeftOpen size={17} /> : <PanelLeftClose size={17} />}
          </button>
        )}
      </div>

      {/* Navigation Groups */}
      <nav className={cn("flex-1 px-3 py-4 overflow-y-auto custom-scrollbar", collapsed ? "space-y-2" : "space-y-4")}>
        {NAV_GROUPS.map((group, groupIdx) => (
          <div
            key={groupIdx}
            className={cn("space-y-1", collapsed && groupIdx > 0 && "pt-2 border-t border-gray-800/80")}
          >
            {!collapsed && (
              <p className="px-3 text-[10px] font-semibold tracking-wider text-gray-400 uppercase select-none">
                {group.groupTitle}
              </p>
            )}
            {group.items.map((item) => {
              const active = item.href === "/dashboard"
                ? pathname === "/dashboard"
                : pathname.startsWith(item.href);

              const showReviewBadge = item.badgeKey === "review" && reviewCount > 0;
              const showQueueBadge = item.badgeKey === "queue" && queueCount > 0;

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  title={item.label}
                  className={cn(
                    "group relative flex items-center rounded-lg text-sm font-medium transition-all",
                    collapsed ? "justify-center p-2.5" : "justify-between px-3 py-2",
                    active
                      ? "bg-blue-600 text-white shadow-sm"
                      : "text-gray-400 hover:bg-gray-800/80 hover:text-gray-100"
                  )}
                >
                  <div className={cn("flex items-center", collapsed ? "justify-center" : "gap-2.5 truncate")}>
                    <item.icon
                      size={18}
                      className={cn(
                        "shrink-0 transition-colors",
                        active ? "text-white" : "text-gray-400 group-hover:text-gray-200"
                      )}
                    />
                    {!collapsed && <span className="truncate">{item.label}</span>}
                  </div>

                  {/* Badge Counter Real-Time */}
                  {!collapsed && showReviewBadge && (
                    <span className="ml-2 inline-flex items-center justify-center px-1.5 py-0.5 text-[10px] font-bold rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/40">
                      {reviewCount}
                    </span>
                  )}
                  {!collapsed && showQueueBadge && (
                    <span className="ml-2 inline-flex items-center justify-center px-1.5 py-0.5 text-[10px] font-bold rounded-full bg-blue-500/20 text-blue-300 border border-blue-500/40 animate-pulse">
                      {queueCount}
                    </span>
                  )}

                  {collapsed && (showReviewBadge || showQueueBadge) && (
                    <span
                      className={cn(
                        "absolute top-1 right-1 w-2 h-2 rounded-full",
                        showReviewBadge ? "bg-amber-400" : "bg-blue-400 animate-pulse"
                      )}
                    />
                  )}
                </Link>
              );
            })}
          </div>
        ))}
      </nav>

      {/* Logout */}
      <div className="px-3 py-3 border-t border-gray-800">
        <button
          onClick={() => authAPI.logout()}
          title="Keluar"
          className={cn(
            "flex w-full items-center rounded-lg text-sm font-medium text-gray-400 hover:bg-red-500/10 hover:text-red-400 transition-all",
            collapsed ? "justify-center p-2.5" : "gap-2.5 px-3 py-2"
          )}
        >
          <LogOut size={18} />
          {!collapsed && <span>Keluar</span>}
        </button>
      </div>
    </aside>
  );
}
