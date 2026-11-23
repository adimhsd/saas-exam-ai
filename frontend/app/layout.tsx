// app/layout.tsx — Root layout dengan Ubuntu Yaru Theme (Light & Dark)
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

const THEME_INIT_SCRIPT = `
(function() {
  try {
    var cookieMatch = document.cookie.match(/(?:^|; )adi_lp_theme=(light|dark)/);
    var saved = localStorage.getItem('adi_lp_theme') || (cookieMatch ? cookieMatch[1] : null) || localStorage.getItem('theme') || 'dark';
    var resolved = saved === 'light' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', resolved);
  } catch (e) {
    document.documentElement.setAttribute('data-theme', 'dark');
  }
})();
`;

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="id" className="scroll-smooth" data-theme="dark" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Ubuntu:ital,wght@0,300;0,400;0,500;0,700;1,400&family=Ubuntu+Mono:wght@400;700&display=swap"
          rel="stylesheet"
        />
        <link rel="manifest" href="/manifest.json" />
        <link rel="icon" href="/favicon.ico" sizes="any" />
        <link rel="icon" href="/icons/favicon-32x32.png" type="image/png" sizes="32x32" />
        <link rel="icon" href="/icons/favicon-16x16.png" type="image/png" sizes="16x16" />
        <link rel="apple-touch-icon" href="/icons/apple-touch-icon.png" sizes="180x180" />
        <link rel="apple-touch-startup-image" href="/icons/splash-portrait.png" />
        <meta name="theme-color" content="#E95420" />
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-status-bar-style" content="black-translucent" />
        <meta name="apple-mobile-web-app-title" content="Exam AI" />
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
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
            `,
          }}
        />
      </head>
      <body className="antialiased font-sans">{children}</body>
    </html>
  );
}
