// components/layout/Sidebar.tsx — Sidebar navigasi dashboard (Ubuntu Yaru Theme)
"use client";
import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  ClipboardList,
  ListOrdered,
  Eye,
  Award,
  Users,
  BarChart3,
  BookOpen,
  LogOut,
  User,
  ShieldCheck,
  PanelLeftClose,
  PanelLeftOpen,
  LucideIcon,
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
        "fixed inset-y-0 left-0 z-40 bg-[#242424] flex flex-col border-r border-[#3D3D3D] transition-all duration-200",
        collapsed ? "w-20" : "w-64"
      )}
      style={{
        backgroundImage:
          "linear-gradient(180deg, rgba(44, 0, 30, 0.55) 0%, rgba(36, 36, 36, 0.96) 24%, #242424 100%)",
      }}
    >
      {/* Logo & Header Instansi */}
      <div
        className={cn(
          "py-4 border-b border-[#3D3D3D] flex items-center",
          collapsed ? "px-3 justify-center flex-col gap-2" : "px-5 justify-between"
        )}
      >
        <div
          className={cn(
            "flex items-center",
            collapsed ? "justify-center" : "gap-3 overflow-hidden"
          )}
        >
          <img
            src="/logo-app.png"
            alt="Logo AI Exam System"
            title="AI Exam System — Universitas Kuningan"
            className="w-9 h-9 object-contain shrink-0"
          />
          {!collapsed && (
            <div className="overflow-hidden">
              <p className="text-[#F7F7F7] font-bold text-sm leading-tight truncate">
                AI Exam System
              </p>
              <p className="font-mono text-[#B0B0B0] text-[11px] truncate mt-0.5">
                Universitas Kuningan
              </p>
            </div>
          )}
        </div>
        {onToggle && (
          <button
            type="button"
            onClick={onToggle}
            title={collapsed ? "Tampilkan menu sidebar" : "Sembunyikan menu sidebar"}
            className="p-1.5 rounded-lg text-[#B0B0B0] hover:text-[#F7F7F7] hover:bg-[#363636] transition-colors shrink-0"
          >
            {collapsed ? <PanelLeftOpen size={17} /> : <PanelLeftClose size={17} />}
          </button>
        )}
      </div>

      {/* Navigation Groups */}
      <nav
        className={cn(
          "flex-1 px-3 py-4 overflow-y-auto custom-scrollbar",
          collapsed ? "space-y-2" : "space-y-4"
        )}
      >
        {NAV_GROUPS.map((group, groupIdx) => (
          <div
            key={groupIdx}
            className={cn(
              "space-y-1",
              collapsed && groupIdx > 0 && "pt-2 border-t border-[#3D3D3D]"
            )}
          >
            {!collapsed && (
              <p className="px-3 font-mono text-[11px] font-medium text-[#B0B0B0] select-none">
                {group.groupTitle}
              </p>
            )}
            {group.items.map((item) => {
              const active =
                item.href === "/dashboard"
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
                      ? "bg-ubuntu-orange text-white shadow-yaru-primary"
                      : "text-[#D4D4D4] hover:bg-[#363636] hover:text-[#F7F7F7]"
                  )}
                >
                  <div
                    className={cn(
                      "flex items-center",
                      collapsed ? "justify-center" : "gap-2.5 truncate"
                    )}
                  >
                    <item.icon
                      size={18}
                      className={cn(
                        "shrink-0 transition-colors",
                        active ? "text-white" : "text-[#B0B0B0] group-hover:text-[#F7F7F7]"
                      )}
                    />
                    {!collapsed && <span className="truncate">{item.label}</span>}
                  </div>

                  {/* Badge Counter Real-Time */}
                  {!collapsed && showReviewBadge && (
                    <span className="ml-2 inline-flex items-center justify-center px-1.5 py-0.5 font-mono text-[10px] font-bold rounded-md bg-[#F5C211]/15 text-[#F5C211] border border-[#F5C211]/40">
                      {reviewCount}
                    </span>
                  )}
                  {!collapsed && showQueueBadge && (
                    <span
                      className={cn(
                        "ml-2 inline-flex items-center justify-center px-1.5 py-0.5 font-mono text-[10px] font-bold rounded-md border animate-pulse",
                        active
                          ? "bg-white/20 text-white border-white/40"
                          : "bg-ubuntu-orange/20 text-[#ff8a5c] border-ubuntu-orange/40"
                      )}
                    >
                      {queueCount}
                    </span>
                  )}

                  {collapsed && (showReviewBadge || showQueueBadge) && (
                    <span
                      className={cn(
                        "absolute top-1 right-1 w-2 h-2 rounded-full",
                        showReviewBadge ? "bg-[#F5C211]" : "bg-ubuntu-orange animate-pulse"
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
      <div className="px-3 py-3 border-t border-[#3D3D3D]">
        <button
          onClick={() => authAPI.logout()}
          title="Keluar"
          className={cn(
            "flex w-full items-center rounded-lg text-sm font-medium text-[#B0B0B0] hover:bg-[#E01B24]/15 hover:text-[#f87171] transition-all",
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
