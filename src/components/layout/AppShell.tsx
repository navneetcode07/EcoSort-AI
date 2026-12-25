"use client";

import React, { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard,
  MapPin,
  ScanLine,
  PackageSearch,
  BarChart3,
  Map,
  Bell,
  SlidersHorizontal,
  Sun,
  Moon,
  LogOut,
  Menu,
  X,
  ChevronDown,
  Globe2,
  GitBranch,
  Check,
  ShieldCheck,
} from "lucide-react";
import { useApp } from "@/context/AppContext";
import { ROLE_META, ZONE_STATUS_META } from "@/lib/constants";
import { cn } from "@/lib/utils";
import type { UserRole } from "@/lib/types";
import { BrandMark } from "./BrandMark";
import { PipelineStepper } from "@/components/pipeline/PipelineStepper";
import { Modal, ToastViewport } from "@/components/ui";

interface NavItem {
  label: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
  badgeKey?: "alerts" | "useful";
  section: "Operations" | "AI Intelligence" | "Governance";
}

const NAV_ITEMS: NavItem[] = [
  { label: "City Dashboard", href: "/dashboard", icon: LayoutDashboard, section: "Operations" },
  { label: "Locations & Zones", href: "/locations", icon: MapPin, section: "Operations" },
  { label: "Garbage Map", href: "/map", icon: Map, section: "Operations" },
  { label: "AI Scanning Studio", href: "/studio", icon: ScanLine, section: "AI Intelligence" },
  { label: "Recovery Inspector", href: "/inspector", icon: PackageSearch, badgeKey: "useful", section: "AI Intelligence" },
  { label: "Analytics & Intel", href: "/analytics", icon: BarChart3, section: "AI Intelligence" },
  { label: "Smart Alerts", href: "/alerts", icon: Bell, badgeKey: "alerts", section: "Governance" },
  { label: "Central Management", href: "/management", icon: SlidersHorizontal, section: "Governance" },
];

const ROUTE_ACTIVE_STAGES: Record<string, string[]> = {
  "/dashboard": ["city-dashboard", "live-monitoring"],
  "/locations": ["location-selection"],
  "/studio": [
    "multi-source-input",
    "ai-scanning",
    "bulk-detection",
    "smart-segmentation",
    "waste-classification",
    "object-tracking",
    "waste-counting",
  ],
  "/inspector": [
    "useful-object-detection",
    "condition-assessment",
    "reusability-assessment",
    "recovery-suggestions",
    "quantity-estimation",
  ],
  "/analytics": ["ai-analytics", "recycling-intelligence"],
  "/map": ["garbage-map"],
  "/alerts": ["smart-alerts"],
  "/management": ["central-management"],
};

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const {
    hydrated,
    session,
    theme,
    toggleTheme,
    zones,
    activeZoneId,
    activeZone,
    setActiveZoneId,
    alerts,
    detections,
    sidebarOpen,
    setSidebarOpen,
    signOut,
    switchRoleDemo,
    toasts,
    dismissToast,
  } = useApp();

  const [zoneMenuOpen, setZoneMenuOpen] = useState(false);
  const [pipelineModalOpen, setPipelineModalOpen] = useState(false);
  const zoneRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (zoneRef.current && !zoneRef.current.contains(e.target as Node)) {
        setZoneMenuOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Automatically create a demo admin session indicator if someone lands directly on a protected route
  // after hydration with no session — redirect gently to /login so Auth Flow is genuinely enforced.
  useEffect(() => {
    if (hydrated && !session && pathname !== "/login") {
      router.replace("/login");
    }
  }, [hydrated, session, pathname, router]);

  if (!hydrated) {
    return (
      <div className="min-h-screen bg-[var(--bg)] flex items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <BrandMark size={44} />
          <div className="text-sm font-semibold text-[var(--ink-secondary)]">
            Initializing EcoSort AI…
          </div>
        </div>
      </div>
    );
  }

  if (!session) {
    return (
      <div className="min-h-screen bg-[var(--bg)] flex items-center justify-center">
        <ToastViewport toasts={toasts} onDismiss={dismissToast} />
        <div className="text-xs text-[var(--ink-muted)]">Redirecting to municipal sign-in…</div>
      </div>
    );
  }

  const activeAlertsCount = alerts.filter(
    (a) => a.status !== "Resolved" && (activeZoneId === "all" || a.zoneId === activeZoneId)
  ).length;
  const criticalCount = alerts.filter(
    (a) =>
      a.severity === "Critical" &&
      a.status !== "Resolved" &&
      (activeZoneId === "all" || a.zoneId === activeZoneId)
  ).length;
  const usefulCount = detections.filter(
    (d) => d.usefulObject && (activeZoneId === "all" || d.zoneId === activeZoneId)
  ).length;

  const roleInfo = ROLE_META[session.role];
  const sections: Array<NavItem["section"]> = [
    "Operations",
    "AI Intelligence",
    "Governance",
  ];
  const activeStageIds = ROUTE_ACTIVE_STAGES[pathname] ?? ["city-dashboard"];

  const sidebarContent = (
    <div className="flex h-full flex-col bg-[var(--surface)] border-r border-[var(--border)]">
      {/* Brand */}
      <div className="flex h-16 items-center justify-between px-4 border-b border-[var(--border)]">
        <Link
          href="/dashboard"
          className="flex items-center gap-2.5"
          onClick={() => setSidebarOpen(false)}
        >
          <BrandMark size={34} />
          <div className="leading-tight">
            <div className="text-[15px] font-bold tracking-tight text-[var(--ink)]">
              EcoSort <span className="text-[var(--accent)]">AI</span>
            </div>
            <div className="text-[10px] font-medium uppercase tracking-[0.08em] text-[var(--ink-muted)]">
              MetroVerde City OS
            </div>
          </div>
        </Link>
        <button
          onClick={() => setSidebarOpen(false)}
          className="lg:hidden rounded-lg p-1.5 text-[var(--ink-muted)] hover:bg-[var(--surface-muted)]"
          aria-label="Close navigation"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      {/* Nav sections */}
      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-5">
        {sections.map((section) => {
          const items = NAV_ITEMS.filter((n) => n.section === section);
          return (
            <div key={section}>
              <div className="mb-1.5 px-2.5 text-[10px] font-bold uppercase tracking-[0.12em] text-[var(--ink-muted)]">
                {section}
              </div>
              <div className="space-y-0.5">
                {items.map((item) => {
                  const Icon = item.icon;
                  const active =
                    pathname === item.href ||
                    pathname.startsWith(`${item.href}/`);
                  const badgeVal =
                    item.badgeKey === "alerts"
                      ? activeAlertsCount
                      : item.badgeKey === "useful"
                        ? usefulCount
                        : 0;
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={() => setSidebarOpen(false)}
                      className={cn(
                        "flex items-center justify-between gap-2 rounded-xl px-3 py-2 text-[13px] font-medium transition-all",
                        active
                          ? "bg-[var(--accent-soft)] text-[var(--accent)] font-semibold shadow-[inset_0_0_0_1px_rgba(13,122,95,0.16)]"
                          : "text-[var(--ink-secondary)] hover:bg-[var(--surface-muted)] hover:text-[var(--ink)]"
                      )}
                    >
                      <span className="flex items-center gap-2.5 truncate">
                        <Icon className="h-4 w-4 shrink-0" />
                        <span className="truncate">{item.label}</span>
                      </span>
                      {badgeVal > 0 ? (
                        <span
                          className={cn(
                            "rounded-full px-1.5 py-0.5 text-[10px] font-bold tabular-nums",
                            item.badgeKey === "alerts" && criticalCount > 0
                              ? "bg-red-600 text-white"
                              : item.badgeKey === "alerts"
                                ? "bg-amber-500/20 text-amber-800 dark:text-amber-300"
                                : "bg-[var(--surface-muted)] text-[var(--ink-secondary)]"
                          )}
                        >
                          {badgeVal}
                        </span>
                      ) : null}
                    </Link>
                  );
                })}
              </div>
            </div>
          );
        })}

        {/* Quick 21-stage pipeline link */}
        <button
          onClick={() => {
            setPipelineModalOpen(true);
            setSidebarOpen(false);
          }}
          className="w-full flex items-center justify-between rounded-xl border border-dashed border-[var(--border-strong)] bg-[var(--surface-muted)]/60 px-3 py-2.5 text-left transition-colors hover:border-[var(--accent)] cursor-pointer"
        >
          <div className="flex items-center gap-2 min-w-0">
            <GitBranch className="h-4 w-4 text-[var(--accent)] shrink-0" />
            <div className="min-w-0">
              <div className="text-xs font-semibold text-[var(--ink)] truncate">
                21-Stage Workflow
              </div>
              <div className="text-[10px] text-[var(--ink-muted)] truncate">
                Inspect full AI pipeline
              </div>
            </div>
          </div>
          <span className="rounded-md bg-[var(--surface)] px-1.5 py-0.5 text-[10px] font-mono font-semibold text-[var(--accent)] border border-[var(--border)]">
            Live
          </span>
        </button>
      </nav>

      {/* Role & Session Card */}
      <div className="border-t border-[var(--border)] p-3 space-y-2.5">
        <div className="rounded-xl bg-[var(--surface-muted)]/75 p-2.5">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[var(--accent)] text-xs font-bold text-white">
              {session.avatarInitials}
            </div>
            <div className="min-w-0 flex-1">
              <div className="text-xs font-semibold text-[var(--ink)] truncate">
                {session.name}
              </div>
              <div className="text-[10px] text-[var(--ink-muted)] truncate">
                {session.email}
              </div>
            </div>
          </div>
          <div className="mt-2 flex items-center justify-between gap-1">
            <span
              className={cn(
                "inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-semibold",
                roleInfo.badgeClass
              )}
            >
              <ShieldCheck className="h-3 w-3" />
              {roleInfo.label}
            </span>
          </div>
          {/* Instant demo role toggle */}
          <div className="mt-2 grid grid-cols-3 gap-1">
            {(["admin", "operator", "analyst"] as UserRole[]).map((r) => (
              <button
                key={r}
                onClick={() => switchRoleDemo(r)}
                className={cn(
                  "rounded-md py-1 text-[10px] font-semibold capitalize transition-colors cursor-pointer",
                  session.role === r
                    ? "bg-[var(--surface)] text-[var(--accent)] shadow-xs border border-[var(--border)]"
                    : "text-[var(--ink-muted)] hover:text-[var(--ink)]"
                )}
              >
                {r}
              </button>
            ))}
          </div>
        </div>
        <button
          onClick={() => {
            signOut();
            router.push("/login");
          }}
          className="flex w-full items-center justify-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-xs font-medium text-[var(--ink-secondary)] hover:bg-red-50 hover:text-red-700 hover:border-red-200 dark:hover:bg-red-950/40 dark:hover:text-red-300 dark:hover:border-red-900 transition-colors cursor-pointer"
        >
          <LogOut className="h-3.5 w-3.5" />
          Sign Out
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[var(--bg)] text-[var(--ink)] flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block lg:w-64 lg:shrink-0 lg:sticky lg:top-0 lg:h-screen no-print">
        {sidebarContent}
      </aside>

      {/* Mobile Drawer Sidebar */}
      {sidebarOpen ? (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/40 backdrop-blur-[2px]"
            onClick={() => setSidebarOpen(false)}
          />
          <aside className="relative z-10 w-68 max-w-[85vw] h-full shadow-2xl">
            {sidebarContent}
          </aside>
        </div>
      ) : null}

      {/* Main content area */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Topbar */}
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-3 border-b border-[var(--border)] bg-[var(--surface)]/90 px-4 backdrop-blur-md sm:px-6 no-print">
          <div className="flex items-center gap-3 min-w-0">
            <button
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden rounded-lg border border-[var(--border)] p-2 text-[var(--ink-secondary)] hover:bg-[var(--surface-muted)]"
              aria-label="Open menu"
            >
              <Menu className="h-4 w-4" />
            </button>

            {/* Global Zone Switcher */}
            <div className="relative" ref={zoneRef}>
              <button
                onClick={() => setZoneMenuOpen((v) => !v)}
                className="flex items-center gap-2 rounded-xl border border-[var(--border-strong)] bg-[var(--surface)] px-3 py-1.5 text-left transition-colors hover:border-[var(--accent)] cursor-pointer max-w-[260px] sm:max-w-xs"
              >
                {activeZone ? (
                  <MapPin className="h-3.5 w-3.5 shrink-0 text-[var(--accent)]" />
                ) : (
                  <Globe2 className="h-3.5 w-3.5 shrink-0 text-[var(--accent)]" />
                )}
                <div className="min-w-0">
                  <div className="text-[10px] font-medium uppercase tracking-wider text-[var(--ink-muted)] leading-none">
                    Active Scope
                  </div>
                  <div className="text-xs font-semibold text-[var(--ink)] truncate leading-tight mt-0.5">
                    {activeZone ? `${activeZone.code} · ${activeZone.name}` : `All City Zones (${zones.length})`}
                  </div>
                </div>
                <ChevronDown className="h-3.5 w-3.5 shrink-0 text-[var(--ink-muted)]" />
              </button>

              {zoneMenuOpen ? (
                <div className="absolute left-0 mt-2 w-80 max-w-[calc(100vw-2rem)] rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-2 shadow-xl z-50">
                  <button
                    onClick={() => {
                      setActiveZoneId("all");
                      setZoneMenuOpen(false);
                    }}
                    className={cn(
                      "flex w-full items-center justify-between gap-2 rounded-xl px-3 py-2 text-left transition-colors cursor-pointer",
                      activeZoneId === "all"
                        ? "bg-[var(--accent-soft)] text-[var(--accent)]"
                        : "hover:bg-[var(--surface-muted)]"
                    )}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <Globe2 className="h-4 w-4 shrink-0" />
                      <div>
                        <div className="text-xs font-bold">All City Zones</div>
                        <div className="text-[10px] text-[var(--ink-muted)]">
                          Aggregated MetroVerde telemetry ({zones.length} sites)
                        </div>
                      </div>
                    </div>
                    {activeZoneId === "all" ? <Check className="h-4 w-4 shrink-0" /> : null}
                  </button>
                  <div className="my-1.5 border-t border-[var(--border)]" />
                  <div className="max-h-68 overflow-y-auto space-y-0.5">
                    {zones.map((z) => {
                      const zMeta = ZONE_STATUS_META[z.status];
                      const selected = activeZoneId === z.id;
                      return (
                        <button
                          key={z.id}
                          onClick={() => {
                            setActiveZoneId(z.id);
                            setZoneMenuOpen(false);
                          }}
                          className={cn(
                            "flex w-full items-center justify-between gap-2 rounded-xl px-3 py-2 text-left transition-colors cursor-pointer",
                            selected
                              ? "bg-[var(--accent-soft)] text-[var(--accent)]"
                              : "hover:bg-[var(--surface-muted)]"
                          )}
                        >
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center gap-1.5">
                              <span
                                className={cn("h-1.5 w-1.5 rounded-full shrink-0", zMeta.dotClass)}
                              />
                              <span className="text-xs font-semibold text-[var(--ink)] truncate">
                                {z.name}
                              </span>
                            </div>
                            <div className="text-[10px] text-[var(--ink-muted)] truncate pl-3">
                              {z.code} · {z.type} · {z.fillLevelPercent}% full
                            </div>
                          </div>
                          {selected ? <Check className="h-3.5 w-3.5 shrink-0" /> : null}
                        </button>
                      );
                    })}
                  </div>
                  <div className="mt-1.5 border-t border-[var(--border)] pt-1.5">
                    <Link
                      href="/locations"
                      onClick={() => setZoneMenuOpen(false)}
                      className="block w-full rounded-lg px-3 py-1.5 text-center text-xs font-semibold text-[var(--accent)] hover:bg-[var(--accent-soft)]"
                    >
                      Manage all locations →
                    </Link>
                  </div>
                </div>
              ) : null}
            </div>
          </div>

          {/* Right Controls */}
          <div className="flex items-center gap-2">
            <div className="hidden xl:flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50/80 px-2.5 py-1 text-[11px] font-semibold text-emerald-700 dark:border-emerald-800/80 dark:bg-emerald-950/50 dark:text-emerald-300">
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full rounded-full bg-emerald-500 animate-pulse-ring" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500" />
              </span>
              EcoNet v4.2 · 96.4% mAP
            </div>

            <button
              onClick={() => setPipelineModalOpen(true)}
              className="hidden sm:inline-flex items-center gap-1.5 rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-1.5 text-xs font-semibold text-[var(--ink-secondary)] hover:border-[var(--accent)] hover:text-[var(--accent)] transition-colors cursor-pointer"
            >
              <GitBranch className="h-3.5 w-3.5" />
              Pipeline
            </button>

            <button
              onClick={toggleTheme}
              className="flex h-9 w-9 items-center justify-center rounded-xl border border-[var(--border)] bg-[var(--surface)] text-[var(--ink-secondary)] hover:bg-[var(--surface-muted)] hover:text-[var(--ink)] transition-colors cursor-pointer"
              aria-label="Toggle theme"
              title={`Switch to ${theme === "light" ? "dark" : "light"} mode`}
            >
              {theme === "light" ? (
                <Moon className="h-4 w-4" />
              ) : (
                <Sun className="h-4 w-4" />
              )}
            </button>

            <Link
              href="/alerts"
              className="relative flex h-9 w-9 items-center justify-center rounded-xl border border-[var(--border)] bg-[var(--surface)] text-[var(--ink-secondary)] hover:bg-[var(--surface-muted)] hover:text-[var(--ink)] transition-colors"
              aria-label="Smart alerts"
            >
              <Bell className="h-4 w-4" />
              {activeAlertsCount > 0 ? (
                <span
                  className={cn(
                    "absolute -right-1 -top-1 flex h-4.5 min-w-4.5 items-center justify-center rounded-full px-1 text-[10px] font-bold text-white tabular-nums",
                    criticalCount > 0 ? "bg-red-600" : "bg-amber-500"
                  )}
                >
                  {activeAlertsCount}
                </span>
              ) : null}
            </Link>
          </div>
        </header>

        {/* Page body */}
        <main className="flex-1 bg-civic-grid px-4 py-5 sm:px-6 sm:py-6 max-w-[1600px] w-full mx-auto">
          {children}
        </main>
      </div>

      {/* 21-Stage End-to-End Pipeline Overview Modal */}
      <Modal
        open={pipelineModalOpen}
        onClose={() => setPipelineModalOpen(false)}
        title="EcoSort AI End-to-End Pipeline (21 Stages)"
        subtitle="Click any stage to jump directly to its operational module."
        maxWidthClass="max-w-5xl"
      >
        <div onClick={() => setPipelineModalOpen(false)}>
          <PipelineStepper activeStageIds={activeStageIds} />
        </div>
      </Modal>

      <ToastViewport toasts={toasts} onDismiss={dismissToast} />
    </div>
  );
}
