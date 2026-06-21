// app/dashboard/analytics/page.tsx — Analytics per Sesi Ujian
"use client";
import { useState, useEffect } from "react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { analyticsAPI, ujianAPI } from "@/lib/api";
import { formatUSD, estimateTokenCost } from "@/lib/utils";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend,
} from "recharts";
import { TrendingUp, Award, TrendingDown, Activity } from "lucide-react";

const PIE_COLORS = ["#22c55e", "#eab308", "#ef4444", "#94a3b8"];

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
          className="px-4 py-2.5 border border-gray-200 rounded-xl text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 w-80"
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
        <div className="flex flex-col items-center justify-center h-64 text-gray-400">
          <TrendingUp size={48} className="text-gray-200 mb-3" />
          <p>Pilih ujian untuk melihat analytics</p>
        </div>
      ) : loading ? (
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600" />
        </div>
      ) : !analyticsData ? (
        <div className="text-center py-12 text-gray-400">Data tidak tersedia</div>
      ) : (
        <div className="space-y-6">
          {/* Stat cards */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[
              {
                icon: <Award size={20} className="text-blue-600" />,
                label: "Rata-rata",
                value: stats?.rata_rata?.toFixed(1) || "—",
                bg: "bg-blue-50",
              },
              {
                icon: <TrendingUp size={20} className="text-emerald-600" />,
                label: "Nilai Tertinggi",
                value: String(stats?.tertinggi || "—"),
                bg: "bg-emerald-50",
              },
              {
                icon: <TrendingDown size={20} className="text-red-500" />,
                label: "Nilai Terendah",
                value: String(stats?.terendah || "—"),
                bg: "bg-red-50",
              },
              {
                icon: <Activity size={20} className="text-purple-600" />,
                label: "Std. Deviasi",
                value: stats?.std_deviasi?.toFixed(2) || "—",
                bg: "bg-purple-50",
              },
            ].map((card) => (
              <div key={card.label} className={`${card.bg} rounded-xl p-4 border border-white`}>
                <div className="flex items-center gap-2 mb-2">
                  {card.icon}
                  <span className="text-xs text-gray-500 font-medium">{card.label}</span>
                </div>
                <p className="text-3xl font-bold text-gray-900">{card.value}</p>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
            {/* Histogram distribusi nilai */}
            <div className="bg-white rounded-xl border border-gray-200 p-5">
              <h3 className="font-semibold text-sm text-gray-900 mb-4">
                Distribusi Nilai
              </h3>
              {distribusiNilai.length > 0 ? (
                <ResponsiveContainer width="100%" height={220}>
                  <BarChart data={distribusiNilai} barSize={28}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                    <XAxis dataKey="range" tick={{ fontSize: 11, fill: "#94a3b8" }} />
                    <YAxis tick={{ fontSize: 11, fill: "#94a3b8" }} />
                    <Tooltip
                      contentStyle={{ fontSize: 12, borderRadius: 8 }}
                      formatter={(v: number) => [v, "Mahasiswa"]}
                    />
                    <Bar dataKey="count" fill="#3b82f6" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <div className="h-[220px] flex items-center justify-center text-gray-300">
                  Belum ada data
                </div>
              )}
            </div>

            {/* Performa per soal */}
            <div className="bg-white rounded-xl border border-gray-200 p-5">
              <h3 className="font-semibold text-sm text-gray-900 mb-4">
                Rata-rata Skor Per Soal
              </h3>
              {performa_soal.length > 0 ? (
                <ResponsiveContainer width="100%" height={220}>
                  <BarChart data={performa_soal} barSize={32}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                    <XAxis dataKey="nomor" tickFormatter={(v) => `Soal ${v}`} tick={{ fontSize: 11, fill: "#94a3b8" }} />
                    <YAxis tick={{ fontSize: 11, fill: "#94a3b8" }} />
                    <Tooltip contentStyle={{ fontSize: 12, borderRadius: 8 }} />
                    <Bar dataKey="rata_rata" fill="#10b981" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <div className="h-[220px] flex items-center justify-center text-gray-300">
                  Belum ada data
                </div>
              )}
            </div>

            {/* Pie chart OCR status */}
            <div className="bg-white rounded-xl border border-gray-200 p-5">
              <h3 className="font-semibold text-sm text-gray-900 mb-4">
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
                    <Legend wrapperStyle={{ fontSize: 12 }} />
                    <Tooltip contentStyle={{ fontSize: 12, borderRadius: 8 }} />
                  </PieChart>
                </ResponsiveContainer>
              ) : (
                <div className="h-[220px] flex items-center justify-center text-gray-300">
                  Belum ada data
                </div>
              )}
            </div>

            {/* Token usage & biaya */}
            <div className="bg-white rounded-xl border border-gray-200 p-5">
              <h3 className="font-semibold text-sm text-gray-900 mb-4">
                Penggunaan Token & Estimasi Biaya
              </h3>
              {tokenData ? (
                <div className="space-y-3">
                  {[
                    { label: "Total Prompt Tokens", value: (tokenData.total_prompt_tokens || 0).toLocaleString() },
                    { label: "Total Completion Tokens", value: (tokenData.total_completion_tokens || 0).toLocaleString() },
                    { label: "Total Token", value: (tokenData.total_tokens || 0).toLocaleString() },
                    { label: "Total Request", value: String(tokenData.total_requests || 0) },
                  ].map((row) => (
                    <div key={row.label} className="flex justify-between py-2 border-b border-gray-50">
                      <span className="text-sm text-gray-500">{row.label}</span>
                      <span className="text-sm font-semibold text-gray-900">{row.value}</span>
                    </div>
                  ))}
                  <div className="flex justify-between py-3 bg-blue-50 px-3 rounded-lg mt-2">
                    <span className="text-sm font-semibold text-blue-700">Estimasi Biaya (USD)</span>
                    <span className="text-sm font-bold text-blue-800">{formatUSD(estimatedCost)}</span>
                  </div>
                </div>
              ) : (
                <div className="h-[180px] flex items-center justify-center text-gray-300">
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
