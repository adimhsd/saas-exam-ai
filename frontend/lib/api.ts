// lib/api.ts — Axios client untuk komunikasi ke FastAPI backend
import axios from "axios";

const API_URL = process.env.NEXT_PUBLIC_API_URL || (typeof window !== "undefined" ? window.location.origin : "http://localhost:8000");

export const api = axios.create({
  baseURL: API_URL,
  timeout: 60000,
  headers: { "Content-Type": "application/json" },
  withCredentials: true, // Kirim cookies (JWT) otomatis
});

// Interceptor: tambahkan Bearer token dari localStorage ke setiap request
api.interceptors.request.use((config) => {
  if (typeof window !== "undefined") {
    const token = localStorage.getItem("access_token");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
  }
  return config;
});

// Interceptor: handle 401 → redirect ke login
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401 && typeof window !== "undefined") {
      localStorage.removeItem("access_token");
      window.location.href = "/login";
    }
    return Promise.reject(error);
  }
);

// ============================================================
// API FUNCTIONS
// ============================================================

// Auth
export const authAPI = {
  login: (email: string, password: string, turnstileToken?: string) =>
    api.post("/api/auth/login", { email, password, turnstile_token: turnstileToken }),
  me: () => api.get("/api/auth/me"),
  updateMe: (data: Record<string, unknown>) => api.put("/api/auth/me", data),
  listUsers: () => api.get("/api/auth/users"),
  createUser: (data: { nama: string; email: string; password: string }) =>
    api.post("/api/auth/users", data),
  updateUser: (
    id: number,
    data: { nama?: string; email?: string; password?: string }
  ) => api.put(`/api/auth/users/${id}`, data),
  deleteUser: (id: number) => api.delete(`/api/auth/users/${id}`),
  logout: () => {
    localStorage.removeItem("access_token");
    window.location.href = "/login";
  },
};

// Dashboard Overview
export const dashboardAPI = {
  getStats: () => api.get("/api/dashboard/stats"),
  getRecentSubmissions: (limit = 10) =>
    api.get(`/api/dashboard/recent?limit=${limit}`),
  getServiceHealth: () => api.get("/api/dashboard/health"),
};

// Submission & Queue
export const submissionAPI = {
  list: (params?: Record<string, string | number>) =>
    api.get("/api/submissions", { params }),
  getById: (id: number) => api.get(`/api/submissions/${id}`),
  retryOCR: (id: number) => api.post(`/api/submissions/${id}/retry-ocr`),
  updateOCRText: (id: number, ocrText: string) =>
    api.patch(`/api/submissions/${id}/ocr-text`, { ocr_text: ocrText }),
  approveAndScore: (id: number) =>
    api.post(`/api/submissions/${id}/approve-scoring`),
  confirmAndSendEmail: (id: number) =>
    api.post(`/api/submissions/${id}/confirm-send-email`),
  markFailed: (id: number) => api.post(`/api/submissions/${id}/mark-failed`),
  resendEmail: (id: number) => api.post(`/api/submissions/${id}/resend-email`),
  reset: (id: number) => api.delete(`/api/submissions/${id}/reset`),
};

// Ujian
export const ujianAPI = {
  list: (params?: Record<string, string>) =>
    api.get("/api/ujian", { params }),
  getById: (id: number) => api.get(`/api/ujian/${id}`),
  create: (data: Record<string, unknown>) => api.post("/api/ujian", data),
  update: (id: number, data: Record<string, unknown>) =>
    api.put(`/api/ujian/${id}`, data),
  activate: (id: number) => api.post(`/api/ujian/${id}/activate`),
  delete: (id: number) => api.delete(`/api/ujian/${id}`),
  getSoal: (id: number) => api.get(`/api/ujian/${id}/soal`),
  saveSoal: (id: number, soalList: unknown[]) =>
    api.put(`/api/ujian/${id}/soal`, { soal: soalList }),
  getQRCode: (id: number, params?: { url?: string; kelas?: string; download?: boolean }) =>
    api.get(`/api/ujian/${id}/qr-code`, {
      params,
      responseType: "blob",
    }),
};

// Mata Kuliah
export const mataKuliahAPI = {
  list: () => api.get("/api/mata-kuliah"),
  create: (data: Record<string, unknown>) =>
    api.post("/api/mata-kuliah", data),
  update: (id: number, data: Record<string, unknown>) =>
    api.put(`/api/mata-kuliah/${id}`, data),
  delete: (id: number) => api.delete(`/api/mata-kuliah/${id}`),
};

// Mahasiswa
export const mahasiswaAPI = {
  list: (params?: Record<string, string | number>) =>
    api.get("/api/mahasiswa", { params }),
  create: (data: Record<string, unknown>) => api.post("/api/mahasiswa", data),
  update: (id: number, data: Record<string, unknown>) =>
    api.put(`/api/mahasiswa/${id}`, data),
  delete: (id: number) => api.delete(`/api/mahasiswa/${id}`),
  importCSV: (formData: FormData) =>
    api.post("/api/mahasiswa/import", formData, {
      headers: { "Content-Type": "multipart/form-data" },
    }),
  downloadTemplate: () =>
    api.get("/api/mahasiswa/template", { responseType: "blob" }),
  exportCSV: () => api.get("/api/mahasiswa/export", { responseType: "blob" }),
  kelasList: () => api.get<string[]>("/api/mahasiswa/kelas-list"),
  prodiList: () => api.get<string[]>("/api/mahasiswa/prodi-list"),
};

// Hasil Penilaian
export const hasilAPI = {
  list: (params?: Record<string, string | number>) =>
    api.get("/api/hasil", { params }),
  getById: (submissionId: number) => api.get(`/api/hasil/${submissionId}`),
  overrideScore: (submissionId: number, soalNomor: number, skor: number) =>
    api.patch(`/api/hasil/${submissionId}/soal/${soalNomor}`, { skor }),
  updateAllScores: (submissionId: number, soal: { nomor: number; skor: number }[]) =>
    api.put(`/api/hasil/${submissionId}/scores`, { soal }),
  exportCSV: (ujianId: number) =>
    api.get(`/api/hasil/export?ujian_id=${ujianId}`, {
      responseType: "blob",
    }),
  exportExcel: (ujianId: number) =>
    api.get(`/api/hasil/export-excel?ujian_id=${ujianId}`, {
      responseType: "blob",
    }),
};

// Analytics
export const analyticsAPI = {
  getByUjian: (ujianId: number) =>
    api.get(`/api/analytics/ujian/${ujianId}`),
  getTokenUsage: () => api.get("/api/analytics/token-usage"),
  getOcrUsage: (month?: string) =>
    api.get("/api/analytics/ocr-usage", { params: month ? { month } : undefined }),
};

// Student Upload (Public Endpoints)
export const studentUploadAPI = {
  getActiveUjian: () => api.get("/api/ujian/public/active"),
  lookupMahasiswa: (ujianId: string, nim: string) =>
    api.get("/api/ujian/public/lookup", { params: { ujian_id: ujianId, nim } }),
  submitPublicUpload: (formData: FormData) =>
    api.post("/api/ujian/public/submit", formData, {
      headers: { "Content-Type": "multipart/form-data" },
    }),
};


