// app/dashboard/analytics/page.tsx — Analytics per Sesi Ujian (Ubuntu Yaru Theme)
"use client";
import { useState, useEffect } from "react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { analyticsAPI, ujianAPI } from "@/lib/api";
import { formatUSD, estimateTokenCost } from "@/lib/utils";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
} from "recharts";
import { TrendingUp, Award, TrendingDown, Activity } from "lucide-react";

const PIE_COLORS = ["#26A269", "#F5C211", "#E01B24", "#77216F"];

const TOOLTIP_STYLE = {
  fontSize: 12,
  borderRadius: 8,
  backgroundColor: "var(--bg-surface)",
  borderColor: "var(--border-subtle)",
  color: "var(--text-primary)",
};

export default function AnalyticsPage() {
  const [ujianList, setUjianList] = useState<Record<string, unknown>[]>([]);
  const [selectedUjian, setSelectedUjian] = useState("");
  const [analyticsData, setAnalyticsData] = useState<Record<string, unknown> | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    ujianAPI.list().then((res) => {
      setUjianList(res.data || []);
    });
  }, []);

  useEffect(() => {
    if (!selectedUjian) return;
    setLoading(true);
    analyticsAPI
      .getByUjian(parseInt(selectedUjian))
      .then((res) => setAnalyticsData(res.data))
      .finally(() => setLoading(false));
  }, [selectedUjian]);

  const stats = analyticsData?.statistik as Record<string, number> | null;
  const distribusiNilai = (analyticsData?.distribusi_nilai as Record<string, unknown>[]) || [];
  const performa_soal = (analyticsData?.performa_soal as Record<string, unknown>[]) || [];
  const ocrStatus = (analyticsData?.ocr_status_breakdown as Record<string, unknown>[]) || [];
  const tokenData = analyticsData?.token_usage as Record<string, number> | null;

  const estimatedCost = tokenData
    ? estimateTokenCost(
        tokenData.total_prompt_tokens || 0,
        tokenData.total_completion_tokens || 0
      )
    : 0;

  return (
    <DashboardLayout title="Analytics" subtitle="Statistik dan performa ujian">
      {/* Pilih ujian */}
      <div className="mb-6">
        <select
          id="select-ujian-analytics"
          value={selectedUjian}
          onChange={(e) => setSelectedUjian(e.target.value)}
          className="px-4 py-2.5 border border-line rounded-lg text-sm bg-surface-card text-ink-primary focus:outline-none focus:border-ubuntu-orange focus:ring-2 focus:ring-ubuntu-orange/30 w-full sm:w-80 shadow-yaru"
        >
          <option value="">— Pilih Ujian —</option>
          {ujianList.map((u) => (
            <option key={u.id as number} value={String(u.id)}>
              {u.nama as string} — {u.nama_mk as string}
            </option>
          ))}
        </select>
      </div>

      {!selectedUjian ? (
        <div className="flex flex-col items-center justify-center h-64 text-ink-muted bg-surface-card border border-line rounded-xl shadow-yaru">
          <TrendingUp size={44} className="text-ubuntu-orange/50 mb-3" />
          <p className="text-sm">Pilih ujian untuk melihat analytics</p>
        </div>
      ) : loading ? (
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-ubuntu-orange" />
        </div>
      ) : !analyticsData ? (
        <div className="text-center py-12 text-ink-muted bg-surface-card border border-line rounded-xl shadow-yaru">
          Data tidak tersedia
        </div>
      ) : (
        <div className="space-y-6">
          {/* Stat cards */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[
              {
                icon: <Award size={18} className="text-ubuntu-orange" />,
                iconBg: "bg-ubuntu-orange/12 border-ubuntu-orange/30",
                label: "Rata-rata",
                value: stats?.rata_rata?.toFixed(1) || "—",
                highlight: true,
              },
              {
                icon: <TrendingUp size={18} className="text-[#0E8420] dark:text-[#26A269]" />,
                iconBg: "bg-[#0E8420]/12 dark:bg-[#26A269]/15 border-[#0E8420]/30 dark:border-[#26A269]/35",
                label: "Nilai Tertinggi",
                value: String(stats?.tertinggi || "—"),
              },
              {
                icon: <TrendingDown size={18} className="text-[#C7162B] dark:text-[#f87171]" />,
                iconBg: "bg-[#C7162B]/12 dark:bg-[#E01B24]/15 border-[#C7162B]/30 dark:border-[#E01B24]/35",
                label: "Nilai Terendah",
                value: String(stats?.terendah || "—"),
              },
              {
                icon: <Activity size={18} className="text-ubuntu-aubergine dark:text-[#E49CE0]" />,
                iconBg: "bg-ubuntu-aubergine/14 border-ubuntu-aubergine/35",
                label: "Std. Deviasi",
                value: stats?.std_deviasi?.toFixed(2) || "—",
              },
            ].map((card) => (
              <div
                key={card.label}
                className="bg-surface-card rounded-xl p-4 border border-line shadow-yaru"
              >
                <div className="flex items-center justify-between gap-2 mb-3">
                  <span className="text-xs text-ink-muted font-medium">{card.label}</span>
                  <div
                    className={`w-8 h-8 rounded-lg border flex items-center justify-center shrink-0 ${card.iconBg}`}
                  >
                    {card.icon}
                  </div>
                </div>
                <p
                  className={`text-3xl font-bold font-mono ${
                    card.highlight ? "text-ubuntu-orange" : "text-ink-primary"
                  }`}
                >
                  {card.value}
                </p>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
            {/* Histogram distribusi nilai */}
            <div className="bg-surface-card rounded-xl border border-line shadow-yaru p-5">
              <h3 className="font-bold text-sm text-ink-primary mb-4">
                Distribusi Nilai
              </h3>
              {distribusiNilai.length > 0 ? (
                <ResponsiveContainer width="100%" height={220}>
                  <BarChart data={distribusiNilai} barSize={28}>
                    <CartesianGrid strokeDasharray="3 3" stroke="var(--border-subtle)" />
                    <XAxis dataKey="range" tick={{ fontSize: 11, fill: "var(--text-muted)" }} />
                    <YAxis tick={{ fontSize: 11, fill: "var(--text-muted)" }} />
                    <Tooltip
                      contentStyle={TOOLTIP_STYLE}
                      formatter={(v: number) => [v, "Mahasiswa"]}
                    />
                    <Bar dataKey="count" fill="#E95420" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <div className="h-[220px] flex items-center justify-center text-ink-muted text-sm">
                  Belum ada data
                </div>
              )}
            </div>

            {/* Performa per soal */}
            <div className="bg-surface-card rounded-xl border border-line shadow-yaru p-5">
              <h3 className="font-bold text-sm text-ink-primary mb-4">
                Rata-rata Skor Per Soal
              </h3>
              {performa_soal.length > 0 ? (
                <ResponsiveContainer width="100%" height={220}>
                  <BarChart data={performa_soal} barSize={32}>
                    <CartesianGrid strokeDasharray="3 3" stroke="var(--border-subtle)" />
                    <XAxis
                      dataKey="nomor"
                      tickFormatter={(v) => `Soal ${v}`}
                      tick={{ fontSize: 11, fill: "var(--text-muted)" }}
                    />
                    <YAxis tick={{ fontSize: 11, fill: "var(--text-muted)" }} />
                    <Tooltip contentStyle={TOOLTIP_STYLE} />
                    <Bar dataKey="rata_rata" fill="#26A269" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <div className="h-[220px] flex items-center justify-center text-ink-muted text-sm">
                  Belum ada data
                </div>
              )}
            </div>

            {/* Pie chart OCR status */}
            <div className="bg-surface-card rounded-xl border border-line shadow-yaru p-5">
              <h3 className="font-bold text-sm text-ink-primary mb-4">
                Distribusi Status OCR Confidence
              </h3>
              {ocrStatus.length > 0 ? (
                <ResponsiveContainer width="100%" height={220}>
                  <PieChart>
                    <Pie
                      data={ocrStatus}
                      cx="50%"
                      cy="50%"
                      innerRadius={50}
                      outerRadius={85}
                      dataKey="count"
                      nameKey="status"
                      label={({ name, percent }) =>
                        `${name} ${(percent * 100).toFixed(0)}%`
                      }
                      labelLine={false}
                    >
                      {ocrStatus.map((_, i) => (
                        <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />
                      ))}
                    </Pie>
                    <Legend wrapperStyle={{ fontSize: 12, color: "var(--text-secondary)" }} />
                    <Tooltip contentStyle={TOOLTIP_STYLE} />
                  </PieChart>
                </ResponsiveContainer>
              ) : (
                <div className="h-[220px] flex items-center justify-center text-ink-muted text-sm">
                  Belum ada data
                </div>
              )}
            </div>

            {/* Token usage & biaya */}
            <div className="bg-surface-card rounded-xl border border-line shadow-yaru p-5">
              <h3 className="font-bold text-sm text-ink-primary mb-4">
                Penggunaan Token &amp; Estimasi Biaya
              </h3>
              {tokenData ? (
                <div className="space-y-2.5">
                  {[
                    {
                      label: "Total Prompt Tokens",
                      value: (tokenData.total_prompt_tokens || 0).toLocaleString(),
                    },
                    {
                      label: "Total Completion Tokens",
                      value: (tokenData.total_completion_tokens || 0).toLocaleString(),
                    },
                    {
                      label: "Total Token",
                      value: (tokenData.total_tokens || 0).toLocaleString(),
                    },
                    {
                      label: "Total Request",
                      value: String(tokenData.total_requests || 0),
                    },
                  ].map((row) => (
                    <div
                      key={row.label}
                      className="flex justify-between py-2 border-b border-line"
                    >
                      <span className="text-sm text-ink-muted">{row.label}</span>
                      <span className="font-mono text-sm font-bold text-ink-primary">
                        {row.value}
                      </span>
                    </div>
                  ))}
                  <div className="flex justify-between py-3 bg-ubuntu-orange/12 border border-ubuntu-orange/30 px-3.5 rounded-lg mt-2">
                    <span className="text-sm font-bold text-ubuntu-orange">
                      Estimasi Biaya (USD)
                    </span>
                    <span className="font-mono text-sm font-bold text-ubuntu-orange">
                      {formatUSD(estimatedCost)}
                    </span>
                  </div>
                </div>
              ) : (
                <div className="h-[180px] flex items-center justify-center text-ink-muted text-sm">
                  Belum ada data token
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}
