/** @type {import('tailwindcss').Config} */

// ============================================================
// tailwind.config.js — Konfigurasi TailwindCSS (Ubuntu Yaru Theme)
// AI Exam Assessment System (exam.adi-muhamad.my.id)
// ============================================================

module.exports = {
  darkMode: ["selector", '[data-theme="dark"]'],
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],

  theme: {
    extend: {
      fontFamily: {
        sans: ["Ubuntu", "-apple-system", "BlinkMacSystemFont", "sans-serif"],
        mono: ["Ubuntu Mono", "monospace"],
      },
      colors: {
        ubuntu: {
          orange: "#E95420",
          orangeHover: "#D44615",
          orangeActive: "#C03D10",
          aubergine: "#77216F",
          aubergineMid: "#5E2750",
          aubergineDark: "#2C001E",
        },
        surface: {
          base: "var(--bg-base)",
          card: "var(--bg-surface)",
          elevated: "var(--bg-elevated)",
          hover: "var(--bg-hover)",
        },
        ink: {
          primary: "var(--text-primary)",
          secondary: "var(--text-secondary)",
          muted: "var(--text-muted)",
          disabled: "var(--text-disabled)",
        },
        line: "var(--border-subtle)",
        // Mapped brand scale ke Ubuntu Orange untuk kompatibilitas kelas lama
        brand: {
          50: "#fef3ee",
          100: "#fde2d5",
          200: "#fac2aa",
          300: "#f69874",
          400: "#f06f3e",
          500: "#E95420",
          600: "#D44615",
          700: "#C03D10",
          800: "#9a3110",
          900: "#7c2a12",
        },
      },
      boxShadow: {
        yaru: "var(--shadow-card)",
        "yaru-primary": "0 6px 16px -4px rgba(233, 84, 32, 0.45)",
      },
    },
  },

  plugins: [],
};
