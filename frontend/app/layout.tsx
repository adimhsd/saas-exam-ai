// app/layout.tsx — Root layout
import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "AI Exam Assessment System",
    template: "%s | AI Exam",
  },
  description:
    "Sistem penilaian ujian otomatis berbasis AI untuk Universitas Kuningan. Upload lembar jawaban dan terima hasil penilaian langsung ke email kampus.",
  keywords: ["ujian", "penilaian", "AI", "OCR", "Universitas Kuningan"],
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="id">
      <head>
        <link rel="manifest" href="/manifest.json" />
        <link rel="icon" href="/icons/icon-192.png" type="image/png" sizes="192x192" />
        <meta name="theme-color" content="#2563eb" />
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-status-bar-style" content="default" />
        <meta name="apple-mobile-web-app-title" content="Exam Upload" />
        <link rel="apple-touch-icon" href="/icons/icon-192.png" />
        <script
          dangerouslySetInnerHTML={{
            __html: `
              if ('serviceWorker' in navigator) {
                window.addEventListener('load', function() {
                  navigator.serviceWorker.register('/sw.js').then(
                    function(reg) {
                      console.log('[Service Worker] Registered with scope: ', reg.scope);
                    },
                    function(err) {
                      console.log('[Service Worker] Registration failed: ', err);
                    }
                  );
                });
              }
            `
          }}
        />
      </head>
      <body className="antialiased">{children}</body>
    </html>
  );
}
