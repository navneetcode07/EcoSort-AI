"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import {
  ShieldCheck,
  ArrowRight,
  Lock,
  Mail,
  Sun,
  Moon,
  Eye,
  EyeOff,
  Loader2,
  ScanLine,
  Recycle,
  MapPin,
  Bell,
} from "lucide-react";
import { useApp } from "@/context/AppContext";
import { authService, DEMO_ACCOUNTS } from "@/lib/services/auth.service";
import { ROLE_META } from "@/lib/constants";
import { BrandMark } from "@/components/layout/BrandMark";
import { Button, ToastViewport } from "@/components/ui";
import { cn } from "@/lib/utils";

export default function LoginPage() {
  const router = useRouter();
  const { setSession, theme, toggleTheme, pushToast, toasts, dismissToast } =
    useApp();

  const [email, setEmail] = useState("admin@ecosort.gov");
  const [password, setPassword] = useState("EcoSort!2026");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const session = await authService.signIn(email, password);
      setSession(session);
      pushToast({
        title: `Welcome, ${session.name}`,
        description: `Signed in as ${ROLE_META[session.role].label}`,
        variant: "success",
      });
      router.push("/dashboard");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Authentication failed.");
    } finally {
      setLoading(false);
    }
  }

  async function handleQuickSignIn(demoEmail: string, demoPassword: string) {
    setEmail(demoEmail);
    setPassword(demoPassword);
    setError(null);
    setLoading(true);
    try {
      const session = await authService.signIn(demoEmail, demoPassword);
      setSession(session);
      pushToast({
        title: `Demo session active`,
        description: `${session.name} · ${ROLE_META[session.role].label}`,
        variant: "success",
      });
      router.push("/dashboard");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Sign-in failed.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-[var(--bg)] bg-civic-grid flex flex-col lg:flex-row">
      {/* Left Civic Intelligence Panel */}
      <div className="relative lg:w-[50%] xl:w-[54%] bg-[#0c211b] text-white p-6 sm:p-10 lg:p-12 flex flex-col justify-between overflow-hidden">
        {/* Background photography subtly blended */}
        <img
          src="/samples/sorting-conveyor.jpg"
          alt="EcoSort AI Sorting Plant"
          className="absolute inset-0 h-full w-full object-cover opacity-[0.16] mix-blend-luminosity"
        />
        <div className="absolute inset-0 bg-gradient-to-br from-[#0b231c]/95 via-[#0d2d24]/88 to-[#061510]/96" />

        <div className="relative z-10 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <BrandMark size={40} />
            <div>
              <div className="text-lg font-bold tracking-tight">
                EcoSort <span className="text-emerald-300">AI</span>
              </div>
              <div className="text-[11px] uppercase tracking-[0.14em] text-emerald-200/75">
                MetroVerde Municipal Command
              </div>
            </div>
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/30 bg-emerald-500/15 px-3 py-1 text-[11px] font-semibold text-emerald-200">
            <span className="h-2 w-2 rounded-full bg-emerald-400" />
            21-Stage AI Pipeline Live
          </span>
        </div>

        <div className="relative z-10 my-10 lg:my-0 space-y-6 max-w-xl">
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight leading-[1.14]">
            City-wide waste detection, circular recovery & live intelligence.
          </h1>
          <p className="text-sm sm:text-[15px] text-emerald-100/80 leading-relaxed">
            Unified civic-tech operating platform connecting street cameras, MRF
            conveyor optics, IoT bin sensors, and field dispatch teams — from raw
            waste scanning to reusability scoring and landfill diversion.
          </p>

          <div className="grid grid-cols-2 gap-3 pt-2">
            {[
              { icon: ScanLine, title: "Multi-Source CV", desc: "RTSP, video, image batch & IoT" },
              { icon: Recycle, title: "Recovery Scoring", desc: "Refurbish, donate, compost & recycle" },
              { icon: MapPin, title: "8 Municipal Zones", desc: "Plants, depots & smart stations" },
              { icon: Bell, title: "Instant Triage", desc: "Overflow, HazMat & outage alerts" },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="rounded-xl border border-white/12 bg-white/[0.06] p-3.5 backdrop-blur-xs"
                >
                  <Icon className="h-4 w-4 text-emerald-300 mb-2" />
                  <div className="text-xs font-semibold text-white">{item.title}</div>
                  <div className="text-[11px] text-emerald-100/65 mt-0.5">{item.desc}</div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="relative z-10 flex flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-5 text-[11px] text-emerald-100/70">
          <div className="flex items-center gap-5 tabular-nums">
            <div>
              <div className="text-base font-bold text-white">296.4 t</div>
              <div>Daily volume</div>
            </div>
            <div>
              <div className="text-base font-bold text-emerald-300">81.9%</div>
              <div>Segregation rate</div>
            </div>
            <div>
              <div className="text-base font-bold text-white">96.4%</div>
              <div>EcoNet mAP</div>
            </div>
          </div>
          <div className="font-mono text-[10px] opacity-80">
            Mock CV mode · API-ready
          </div>
        </div>
      </div>

      {/* Right Sign-In Form */}
      <div className="flex-1 flex flex-col justify-between p-6 sm:p-10 lg:p-12">
        <div className="flex items-center justify-end">
          <button
            onClick={toggleTheme}
            className="inline-flex items-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-1.5 text-xs font-medium text-[var(--ink-secondary)] hover:bg-[var(--surface-muted)] cursor-pointer"
          >
            {theme === "light" ? <Moon className="h-3.5 w-3.5" /> : <Sun className="h-3.5 w-3.5" />}
            {theme === "light" ? "Dark Mode" : "Light Mode"}
          </button>
        </div>

        <div className="mx-auto w-full max-w-md space-y-6 my-8">
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.12em] text-[var(--accent)]">
              <ShieldCheck className="h-3.5 w-3.5" />
              Stage 1 · Municipal Sign-In
            </div>
            <h2 className="text-2xl font-bold tracking-tight text-[var(--ink)]">
              Access EcoSort AI Command
            </h2>
            <p className="text-xs text-[var(--ink-muted)]">
              Sign in with your municipal credentials or launch a pre-configured role demo below.
            </p>
          </div>

          <form
            onSubmit={handleSubmit}
            className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 sm:p-6 shadow-sm space-y-4"
          >
            {error ? (
              <div className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700 dark:border-red-900 dark:bg-red-950/50 dark:text-red-300">
                {error}
              </div>
            ) : null}

            <div className="space-y-1.5">
              <label
                htmlFor="email"
                className="text-xs font-semibold text-[var(--ink-secondary)]"
              >
                Municipal Email
              </label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[var(--ink-muted)]" />
                <input
                  id="email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@ecosort.gov"
                  className="h-10 w-full rounded-xl border border-[var(--border-strong)] bg-[var(--surface-elevated)] pl-9 pr-3 text-sm text-[var(--ink)] outline-none focus:border-[var(--accent)] focus:ring-2 focus:ring-[var(--accent)]/15"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="password"
                className="text-xs font-semibold text-[var(--ink-secondary)]"
              >
                Password
              </label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[var(--ink-muted)]" />
                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter password"
                  className="h-10 w-full rounded-xl border border-[var(--border-strong)] bg-[var(--surface-elevated)] pl-9 pr-10 text-sm text-[var(--ink)] outline-none focus:border-[var(--accent)] focus:ring-2 focus:ring-[var(--accent)]/15"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--ink-muted)] hover:text-[var(--ink)] cursor-pointer"
                  aria-label="Toggle password visibility"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            <Button type="submit" size="lg" className="w-full" disabled={loading}>
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Verifying session…
                </>
              ) : (
                <>
                  Sign In to City Dashboard
                  <ArrowRight className="h-4 w-4" />
                </>
              )}
            </Button>
          </form>

          {/* Demo Role Quick-Fill Cards */}
          <div className="space-y-2.5">
            <div className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-wider text-[var(--ink-muted)]">
              <span className="h-px flex-1 bg-[var(--border)]" />
              One-Click Demo Role Access
              <span className="h-px flex-1 bg-[var(--border)]" />
            </div>
            <div className="space-y-2">
              {DEMO_ACCOUNTS.map((acct) => {
                const meta = ROLE_META[acct.role];
                return (
                  <button
                    key={acct.id}
                    type="button"
                    disabled={loading}
                    onClick={() => handleQuickSignIn(acct.email, acct.password)}
                    className="group w-full flex items-center justify-between gap-3 rounded-xl border border-[var(--border)] bg-[var(--surface)] p-3 text-left transition-all hover:border-[var(--accent)] hover:shadow-xs cursor-pointer disabled:opacity-60"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[var(--accent-soft)] text-xs font-bold text-[var(--accent)]">
                        {acct.avatarInitials}
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center flex-wrap gap-1.5">
                          <span className="text-xs font-bold text-[var(--ink)]">
                            {acct.name}
                          </span>
                          <span
                            className={cn(
                              "rounded-full border px-1.5 py-0.5 text-[10px] font-semibold",
                              meta.badgeClass
                            )}
                          >
                            {meta.shortLabel}
                          </span>
                        </div>
                        <div className="text-[11px] text-[var(--ink-muted)] truncate">
                          {acct.summary}
                        </div>
                      </div>
                    </div>
                    <ArrowRight className="h-4 w-4 shrink-0 text-[var(--ink-muted)] group-hover:text-[var(--accent)] transition-transform group-hover:translate-x-0.5" />
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        <p className="text-center text-[11px] text-[var(--ink-muted)]">
          EcoSort AI · Simulated municipal telemetry workspace ready for live backend & CV model integration.
        </p>
      </div>
      <ToastViewport toasts={toasts} onDismiss={dismissToast} />
    </div>
  );
}
