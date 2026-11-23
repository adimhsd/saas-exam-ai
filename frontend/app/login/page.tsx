// app/login/page.tsx — Halaman Login Admin / Dosen (Ubuntu Yaru Theme)
"use client";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { authAPI } from "@/lib/api";
import { Eye, EyeOff, ArrowLeft } from "lucide-react";
import Script from "next/script";
import { ThemeToggle } from "@/components/ui/ThemeToggle";

const loginSchema = z.object({
  email: z.string().email("Email tidak valid"),
  password: z.string().min(6, "Password minimal 6 karakter"),
});

type LoginForm = z.infer<typeof loginSchema>;

export default function LoginPage() {
  const router = useRouter();
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [turnstileToken, setTurnstileToken] = useState("");

  useEffect(() => {
    const token = localStorage.getItem("access_token");
    if (token) {
      router.push("/dashboard");
    }
  }, [router]);

  useEffect(() => {
    if (typeof window !== "undefined") {
      (window as any).onTurnstileSuccess = (token: string) => {
        setTurnstileToken(token);
      };
      (window as any).onTurnstileError = () => {
        setTurnstileToken("");
      };
      (window as any).onTurnstileExpired = () => {
        setTurnstileToken("");
      };
    }
    return () => {
      if (typeof window !== "undefined") {
        delete (window as any).onTurnstileSuccess;
        delete (window as any).onTurnstileError;
        delete (window as any).onTurnstileExpired;
      }
    };
  }, []);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginForm>({
    resolver: zodResolver(loginSchema),
  });

  const onSubmit = async (data: LoginForm) => {
    const siteKey = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY;
    if (siteKey && !turnstileToken) {
      setError("Silakan selesaikan verifikasi bot terlebih dahulu.");
      return;
    }

    setLoading(true);
    setError("");
    try {
      const res = await authAPI.login(data.email, data.password, turnstileToken);
      const { access_token, admin } = res.data;
      localStorage.setItem("access_token", access_token);
      localStorage.setItem("admin_name", admin?.nama || "Admin");
      router.push("/dashboard");
    } catch (err: unknown) {
      const e = err as { response?: { data?: { detail?: string } } };
      setError(e.response?.data?.detail || "Email atau password salah.");
      if (typeof window !== "undefined" && (window as any).turnstile) {
        (window as any).turnstile.reset();
        setTurnstileToken("");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col justify-between p-4">
      {/* Top Bar */}
      <div className="w-full max-w-md mx-auto flex items-center justify-between pt-2">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-ink-muted hover:text-ink-primary transition-colors"
        >
          <ArrowLeft size={14} />
          Kembali ke Beranda
        </Link>
        <ThemeToggle />
      </div>

      {/* Main Card */}
      <div className="relative w-full max-w-md mx-auto my-8">
        <div className="bg-surface-card border border-line rounded-xl p-7 sm:p-8 shadow-yaru">
          {/* Header */}
          <div className="text-center mb-7">
            <img
              src="/logo-app.png"
              alt="Logo AI Exam System"
              className="w-16 h-16 mx-auto mb-4 object-contain drop-shadow-md"
            />
            <h1 className="text-2xl font-bold text-ink-primary tracking-tight">
              Masuk Dashboard Dosen
            </h1>
            <p className="text-ink-secondary text-sm mt-1">
              AI Exam Assessment System
            </p>
            <p className="font-mono text-xs text-ink-muted mt-1">
              Universitas Kuningan
            </p>
          </div>

          {/* Error alert */}
          {error && (
            <div className="mb-4 px-4 py-3 bg-[#C7162B]/10 dark:bg-[#E01B24]/15 border border-[#C7162B]/30 dark:border-[#E01B24]/40 rounded-lg">
              <p className="text-[#C7162B] dark:text-[#f87171] text-sm text-center font-medium">
                {error}
              </p>
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div>
              <label
                htmlFor="email"
                className="block text-sm font-medium text-ink-secondary mb-1.5"
              >
                Email Dosen / Admin
              </label>
              <input
                {...register("email")}
                type="email"
                id="email"
                placeholder="admin@uniku.ac.id"
                className="w-full px-3.5 py-2.5 bg-surface-elevated border border-line rounded-lg text-ink-primary placeholder:text-ink-disabled focus:outline-none focus:border-ubuntu-orange focus:ring-2 focus:ring-ubuntu-orange/30 text-sm"
              />
              {errors.email && (
                <p className="text-[#C7162B] dark:text-[#f87171] text-xs mt-1">
                  {errors.email.message}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="password"
                className="block text-sm font-medium text-ink-secondary mb-1.5"
              >
                Password
              </label>
              <div className="relative">
                <input
                  {...register("password")}
                  type={showPassword ? "text" : "password"}
                  id="password"
                  placeholder="••••••••"
                  className="w-full pl-3.5 pr-10 py-2.5 bg-surface-elevated border border-line rounded-lg text-ink-primary placeholder:text-ink-disabled focus:outline-none focus:border-ubuntu-orange focus:ring-2 focus:ring-ubuntu-orange/30 text-sm"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute inset-y-0 right-0 pr-3 flex items-center text-ink-muted hover:text-ink-primary transition-colors"
                  aria-label="Tampilkan atau sembunyikan password"
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
              {errors.password && (
                <p className="text-[#C7162B] dark:text-[#f87171] text-xs mt-1">
                  {errors.password.message}
                </p>
              )}
            </div>

            {/* Cloudflare Turnstile Widget */}
            {process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY && (
              <div className="flex justify-center my-3">
                <Script
                  src="https://challenges.cloudflare.com/turnstile/v0/api.js"
                  async
                  defer
                  strategy="afterInteractive"
                />
                <div
                  className="cf-turnstile"
                  data-sitekey={process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY}
                  data-callback="onTurnstileSuccess"
                  data-error-callback="onTurnstileError"
                  data-expired-callback="onTurnstileExpired"
                  data-theme="auto"
                ></div>
              </div>
            )}

            <button
              type="submit"
              id="btn-login"
              disabled={loading}
              className="w-full py-3 bg-ubuntu-orange hover:bg-ubuntu-orangeHover active:bg-ubuntu-orangeActive disabled:opacity-60 disabled:cursor-not-allowed text-white font-bold rounded-lg shadow-yaru-primary transition-all mt-2 text-sm"
            >
              {loading ? (
                <span className="flex items-center justify-center gap-2">
                  <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24" fill="none">
                    <circle
                      className="opacity-25"
                      cx="12"
                      cy="12"
                      r="10"
                      stroke="currentColor"
                      strokeWidth="4"
                    />
                    <path
                      className="opacity-75"
                      fill="currentColor"
                      d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
                    />
                  </svg>
                  Memverifikasi...
                </span>
              ) : (
                "Masuk ke Dashboard"
              )}
            </button>
          </form>
        </div>
      </div>

      {/* Footer */}
      <p className="text-center font-mono text-ink-muted text-xs pb-2">
        © 2026 AI Exam Assessment System · Universitas Kuningan
      </p>
    </div>
  );
}
