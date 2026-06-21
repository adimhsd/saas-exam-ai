/** @type {import('tailwindcss').Config} */

// ============================================================
// tailwind.config.js — Konfigurasi TailwindCSS
// AI Exam Assessment System
// ============================================================

module.exports = {
  darkMode: "class",
  // Tentukan file yang menggunakan class Tailwind (untuk tree-shaking)
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],

  theme: {
    extend: {
      // Warna kustom berdasarkan desain sistem
      colors: {
        brand: {
          50: "#eff6ff",
          100: "#dbeafe",
          200: "#bfdbfe",
          300: "#93c5fd",
          400: "#60a5fa",
          500: "#3b82f6",
          600: "#2563eb",
          700: "#1d4ed8",
          800: "#1e40af",
          900: "#1e3a8a",
        },
      },

      // Font keluarga kustom
      fontFamily: {
        sans: ["Inter", "system-ui", "sans-serif"],
      },
    },
  },

  plugins: [],
};
