/** @type {import('next').NextConfig} */

// ============================================================
// next.config.js — Konfigurasi Next.js
// AI Exam Assessment System
// ============================================================

const nextConfig = {
  // Output mode standalone untuk Docker deployment yang efisien
  output: "standalone",

  // Konfigurasi environment variables yang di-expose ke client
  env: {
    NEXT_PUBLIC_API_URL: process.env.NEXT_PUBLIC_API_URL,
    NEXT_PUBLIC_TURNSTILE_SITE_KEY: process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY,
  },

  // Konfigurasi PWA akan ditambahkan di Tahap 10
  // menggunakan service worker manual (tanpa library eksternal)

  // Konfigurasi header keamanan
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: [
          {
            key: "X-Content-Type-Options",
            value: "nosniff",
          },
          {
            key: "X-Frame-Options",
            value: "DENY",
          },
          {
            key: "X-XSS-Protection",
            value: "1; mode=block",
          },
        ],
      },
      // Header untuk service worker — perlu same-origin
      {
        source: "/sw.js",
        headers: [
          {
            key: "Content-Type",
            value: "application/javascript; charset=utf-8",
          },
          {
            key: "Cache-Control",
            value: "no-cache, no-store, must-revalidate",
          },
          {
            key: "Service-Worker-Allowed",
            value: "/",
          },
        ],
      },
    ];
  },
};

module.exports = nextConfig;
