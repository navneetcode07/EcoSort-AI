"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  Scale,
  Recycle,
  Sparkles,
  Bell,
  Truck,
  Video,
  ArrowUpRight,
  MapPin,
  ScanLine,
  Radio,
  CheckCircle2,
  AlertTriangle,
} from "lucide-react";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from "recharts";
import { AppShell } from "@/components/layout/AppShell";
import { PipelineStepper } from "@/components/pipeline/PipelineStepper";
import {
  Card,
  PageHeader,
  StatCard,
  Button,
  CategoryBadge,
  RecoveryBadge,
  SeverityBadge,
  ZoneStatusBadge,
} from "@/components/ui";
import { useApp } from "@/context/AppContext";
import { DAILY_TRENDS_30D, SAMPLE_SCENES } from "@/lib/mock-data";
import {
  cn,
  formatCurrency,
  formatNumber,
  formatPercent,
  formatRelativeTime,
  getFillColor,
} from "@/lib/utils";

export default function DashboardPage() {
  const {
    zones,
    activeZoneId,
    activeZone,
    detections,
    alerts,
    devices,
    dispatches,
    thresholds,
    setActiveZoneId,
  } = useApp();

  const [feedFilter, setFeedFilter] = useState<"all" | "online" | "issues">("all");

  const scopedZones = useMemo(
    () => (activeZoneId === "all" ? zones : zones.filter((z) => z.id === activeZoneId)),
    [zones, activeZoneId]
  );

  const scopedDetections = useMemo(
    () =>
      activeZoneId === "all"
        ? detections
        : detections.filter((d) => d.zoneId === activeZoneId),
    [detections, activeZoneId]
  );

  const scopedAlerts = useMemo(
    () =>
      alerts.filter(
        (a) => a.status !== "Resolved" && (activeZoneId === "all" || a.zoneId === activeZoneId)
      ),
    [alerts, activeZoneId]
  );

  const kpis = useMemo(() => {
    const totalVolume = scopedZones.reduce((acc, z) => acc + z.dailyVolumeTons, 0);
    const totalCapacity = scopedZones.reduce((acc, z) => acc + z.capacityTons, 0);
    const avgSeg =
      scopedZones.reduce((acc, z) => acc + z.segregationRate, 0) / (scopedZones.length || 1);
    const avgRec =
      scopedZones.reduce((acc, z) => acc + z.recoveryRate, 0) / (scopedZones.length || 1);
    const binUtil = totalCapacity > 0 ? (totalVolume / totalCapacity) * 100 : 0;
    const criticalAlerts = scopedAlerts.filter((a) => a.severity === "Critical").length;
    const usefulValue = scopedDetections
      .filter((d) => d.usefulObject)
      .reduce((acc, d) => acc + d.estimatedValueUsd, 0);
    return {
      totalVolume,
      avgSeg,
      avgRec,
      binUtil,
      activeAlerts: scopedAlerts.length,
      criticalAlerts,
      usefulCount: scopedDetections.filter((d) => d.usefulObject).length,
      usefulValue,
    };
  }, [scopedZones, scopedAlerts, scopedDetections]);

  const trend14 = useMemo(() => DAILY_TRENDS_30D.slice(-14), []);

  const liveStreams = useMemo(() => {
    const base = SAMPLE_SCENES.map((scene) => {
      const dev = devices.find((d) => d.id === scene.cameraId);
      const zone = zones.find((z) => z.id === scene.zoneId);
      return {
        ...scene,
        status: dev?.status ?? "Online",
        fps: dev?.fps ?? 24,
        zoneName: zone?.name ?? "Facility",
        zoneCode: zone?.code ?? "MV",
      };
    });
    return base.filter((s) => {
      if (activeZoneId !== "all" && s.zoneId !== activeZoneId) return false;
      if (feedFilter === "online") return s.status === "Online";
      if (feedFilter === "issues") return s.status !== "Online";
      return true;
    });
  }, [devices, zones, activeZoneId, feedFilter]);

  const usefulHighlights = useMemo(
    () => scopedDetections.filter((d) => d.usefulObject).slice(0, 5),
    [scopedDetections]
  );

  return (
    <AppShell>
      <PageHeader
        eyebrow="Stages 15–16 · City Command Overview"
        title={activeZone ? activeZone.name : "City Dashboard & Live Monitoring"}
        description={
          activeZone
            ? `${activeZone.ward} · ${activeZone.type} · ${activeZone.smartBinsCount} smart bins & ${activeZone.activeCameras}/${activeZone.totalCameras} AI cameras streaming.`
            : `Real-time environmental intelligence across ${zones.length} MetroVerde wards, transfer stations, sorting plants, and smart collection hubs.`
        }
        actions={
          <>
            <Link href="/map">
              <Button variant="secondary" size="sm">
                <MapPin className="h-3.5 w-3.5" />
                Open Garbage Map
              </Button>
            </Link>
            <Link href="/studio">
              <Button size="sm">
                <ScanLine className="h-3.5 w-3.5" />
                Run AI Scan
              </Button>
            </Link>
          </>
        }
      />

      {/* Executive KPI Row */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 mb-6">
        <StatCard
          label="Daily Waste Volume"
          value={`${formatNumber(kpis.totalVolume, 1)} t`}
          delta="+3.2% vs 7d avg"
          deltaTone="neutral"
          sublabel="across active scope"
          icon={<Scale className="h-4 w-4" />}
        />
        <StatCard
          label="Segregation Rate"
          value={formatPercent(kpis.avgSeg)}
          delta="+2.4%"
          deltaTone="positive"
          sublabel="optical + manual QA"
          icon={<Recycle className="h-4 w-4" />}
        />
        <StatCard
          label="Recovery Rate"
          value={formatPercent(kpis.avgRec)}
          delta="+4.1%"
          deltaTone="positive"
          sublabel={`${kpis.usefulCount} salvage items (${formatCurrency(kpis.usefulValue)})`}
          icon={<Sparkles className="h-4 w-4" />}
          accentClass="bg-violet-50 text-violet-700 dark:bg-violet-950/60 dark:text-violet-300"
        />
        <StatCard
          label="Active Alerts"
          value={String(kpis.activeAlerts)}
          delta={kpis.criticalAlerts > 0 ? `${kpis.criticalAlerts} critical` : "All clear"}
          deltaTone={kpis.criticalAlerts > 0 ? "negative" : "positive"}
          sublabel="SLA triage active"
          icon={<Bell className="h-4 w-4" />}
          accentClass={
            kpis.criticalAlerts > 0
              ? "bg-red-50 text-red-600 dark:bg-red-950/60 dark:text-red-300"
              : "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300"
          }
        />
        <StatCard
          label="Fleet / Bin Utilization"
          value={formatPercent(kpis.binUtil)}
          delta={`${dispatches.length} trucks active`}
          deltaTone={kpis.binUtil > 82 ? "negative" : "neutral"}
          sublabel="capacity load index"
          icon={<Truck className="h-4 w-4" />}
          accentClass="bg-sky-50 text-sky-700 dark:bg-sky-950/60 dark:text-sky-300"
        />
      </div>

      {/* End-to-End 21-Stage Workflow Stepper */}
      <Card className="p-4 sm:p-5 mb-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-3">
          <div>
            <h2 className="text-sm font-bold text-[var(--ink)]">
              End-to-End AI Pipeline Status
            </h2>
            <p className="text-xs text-[var(--ink-muted)]">
              Select any stage from Admin Login through Central Management to inspect latency and launch its module.
            </p>
          </div>
          <span className="inline-flex items-center gap-1.5 text-[11px] font-mono font-semibold text-[var(--accent)]">
            <CheckCircle2 className="h-3.5 w-3.5" />
            21 / 21 Stages Active
          </span>
        </div>
        <PipelineStepper
          compact
          activeStageIds={["city-dashboard", "live-monitoring"]}
        />
      </Card>

      {/* Live Monitoring Feed Strip */}
      <Card className="p-4 sm:p-5 mb-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-[var(--accent-soft)] text-[var(--accent)]">
              <Video className="h-4 w-4" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-[var(--ink)]">
                Live AI Camera Feeds
              </h2>
              <p className="text-xs text-[var(--ink-muted)]">
                Multi-zone optical streams running EcoNet v4.2 object detection & tracking
              </p>
            </div>
          </div>
          <div className="flex items-center gap-1.5 rounded-xl bg-[var(--surface-muted)] p-1">
            {(
              [
                { key: "all", label: "All Feeds" },
                { key: "online", label: "Online" },
                { key: "issues", label: "Degraded / Watch" },
              ] as const
            ).map((tab) => (
              <button
                key={tab.key}
                onClick={() => setFeedFilter(tab.key)}
                className={cn(
                  "rounded-lg px-2.5 py-1 text-xs font-semibold transition-colors cursor-pointer",
                  feedFilter === tab.key
                    ? "bg-[var(--surface)] text-[var(--ink)] shadow-xs"
                    : "text-[var(--ink-muted)] hover:text-[var(--ink)]"
                )}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {liveStreams.length === 0 ? (
          <div className="rounded-xl border border-dashed border-[var(--border-strong)] p-8 text-center text-xs text-[var(--ink-muted)]">
            No camera feeds match the selected filter in this zone.{" "}
            <button
              onClick={() => {
                setFeedFilter("all");
                setActiveZoneId("all");
              }}
              className="font-semibold text-[var(--accent)] hover:underline cursor-pointer"
            >
              Show all city feeds
            </button>
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {liveStreams.map((stream) => (
              <Link
                key={stream.id}
                href={`/studio?scene=${stream.id}`}
                className="group relative overflow-hidden rounded-xl border border-[var(--border)] bg-[var(--surface-elevated)] transition-all hover:border-[var(--accent)] hover:shadow-md"
              >
                <div className="relative aspect-video overflow-hidden bg-slate-900">
                  <img
                    src={stream.imageUrl}
                    alt={stream.title}
                    className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-black/30" />
                  <div className="absolute top-2 left-2 right-2 flex items-center justify-between gap-2">
                    <span
                      className={cn(
                        "inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold backdrop-blur-sm",
                        stream.status === "Online"
                          ? "bg-emerald-500/90 text-white"
                          : stream.status === "Degraded"
                            ? "bg-amber-500/90 text-white"
                            : "bg-red-600/90 text-white"
                      )}
                    >
                      <Radio className="h-2.5 w-2.5" />
                      {stream.status === "Online" ? "LIVE" : stream.status.toUpperCase()}
                    </span>
                    <span className="rounded-md bg-black/55 px-1.5 py-0.5 text-[10px] font-mono text-white backdrop-blur-xs">
                      {stream.fps} FPS
                    </span>
                  </div>
                  <div className="absolute bottom-2 left-2 right-2 flex items-end justify-between text-white">
                    <div className="min-w-0">
                      <div className="text-[10px] font-mono text-emerald-300">
                        {stream.cameraId} · {stream.zoneCode}
                      </div>
                      <div className="text-xs font-semibold truncate">
                        {stream.title}
                      </div>
                    </div>
                    <span className="rounded-md bg-white/15 px-1.5 py-0.5 text-[10px] font-semibold backdrop-blur-xs shrink-0">
                      {stream.detections.length} obj
                    </span>
                  </div>
                </div>
                <div className="flex items-center justify-between px-3 py-2 text-[11px]">
                  <span className="text-[var(--ink-muted)] truncate">
                    {stream.zoneName}
                  </span>
                  <span className="inline-flex items-center gap-0.5 font-semibold text-[var(--accent)] shrink-0">
                    Scan
                    <ArrowUpRight className="h-3 w-3" />
                  </span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </Card>

      {/* Main Analytics & Operations Grid */}
      <div className="grid gap-5 lg:grid-cols-3 mb-6">
        {/* 14-day Diversion Trend */}
        <Card className="p-4 sm:p-5 lg:col-span-2 flex flex-col">
          <div className="flex items-center justify-between gap-2 mb-4">
            <div>
              <h2 className="text-sm font-bold text-[var(--ink)]">
                14-Day Diversion vs. Landfill Trend
              </h2>
              <p className="text-xs text-[var(--ink-muted)]">
                Daily tonnage diverted to recovery vs. remaining residual stream
              </p>
            </div>
            <Link
              href="/analytics"
              className="text-xs font-semibold text-[var(--accent)] hover:underline inline-flex items-center gap-1"
            >
              Full Analytics <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={trend14} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
                <defs>
                  <linearGradient id="divertedGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#0d7a5f" stopOpacity={0.32} />
                    <stop offset="95%" stopColor="#0d7a5f" stopOpacity={0.02} />
                  </linearGradient>
                  <linearGradient id="landfillGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#64748b" stopOpacity={0.22} />
                    <stop offset="95%" stopColor="#64748b" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
                <XAxis
                  dataKey="label"
                  tick={{ fill: "var(--ink-muted)", fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  tick={{ fill: "var(--ink-muted)", fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                  unit="t"
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "var(--surface)",
                    borderColor: "var(--border)",
                    borderRadius: "12px",
                    fontSize: "12px",
                    color: "var(--ink)",
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="landfillDiverted"
                  name="Diverted / Recovered (t)"
                  stroke="#0d7a5f"
                  strokeWidth={2.2}
                  fill="url(#divertedGrad)"
                />
                <Area
                  type="monotone"
                  dataKey="landfillSent"
                  name="Residual Landfill (t)"
                  stroke="#64748b"
                  strokeWidth={1.8}
                  fill="url(#landfillGrad)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Card>

        {/* Priority Alerts Panel */}
        <Card className="p-4 sm:p-5 flex flex-col">
          <div className="flex items-center justify-between mb-3">
            <div>
              <h2 className="text-sm font-bold text-[var(--ink)]">
                Priority Smart Alerts
              </h2>
              <p className="text-xs text-[var(--ink-muted)]">
                Active municipal incidents requiring triage
              </p>
            </div>
            <Link
              href="/alerts"
              className="text-xs font-semibold text-[var(--accent)] hover:underline"
            >
              View all
            </Link>
          </div>
          <div className="space-y-2.5 flex-1">
            {scopedAlerts.slice(0, 4).map((alert) => (
              <Link
                key={alert.id}
                href="/alerts"
                className="block rounded-xl border border-[var(--border)] bg-[var(--surface-elevated)] p-3 transition-colors hover:border-[var(--accent)]"
              >
                <div className="flex items-center justify-between gap-2 mb-1">
                  <SeverityBadge severity={alert.severity} />
                  <span className="text-[10px] font-mono text-[var(--ink-muted)]">
                    {formatRelativeTime(alert.createdAt)}
                  </span>
                </div>
                <p className="text-xs font-semibold text-[var(--ink)] line-clamp-1">
                  {alert.title}
                </p>
                <p className="text-[11px] text-[var(--ink-muted)] mt-0.5 truncate">
                  {alert.zoneName} · {alert.metricValue}
                </p>
              </Link>
            ))}
            {scopedAlerts.length === 0 ? (
              <div className="flex h-full flex-col items-center justify-center rounded-xl border border-dashed border-[var(--border-strong)] p-6 text-center">
                <CheckCircle2 className="h-6 w-6 text-emerald-500 mb-2" />
                <p className="text-xs font-semibold text-[var(--ink)]">No active alerts</p>
                <p className="text-[11px] text-[var(--ink-muted)]">All systems within configured thresholds.</p>
              </div>
            ) : null}
          </div>
        </Card>
      </div>

      {/* Bottom Split: Zone Load Health + Useful Object Recoveries */}
      <div className="grid gap-5 lg:grid-cols-2">
        {/* Zone Load Snapshot */}
        <Card className="p-4 sm:p-5">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-sm font-bold text-[var(--ink)]">
                Facility & Zone Capacity Snapshot
              </h2>
              <p className="text-xs text-[var(--ink-muted)]">
                Alert threshold: {thresholds.binOverflowPercent}% warn · {thresholds.criticalOverflowPercent}% critical
              </p>
            </div>
            <Link
              href="/locations"
              className="text-xs font-semibold text-[var(--accent)] hover:underline"
            >
              All zones
            </Link>
          </div>
          <div className="space-y-3">
            {zones.slice(0, 6).map((z) => {
              const barColor = getFillColor(
                z.fillLevelPercent,
                thresholds.binOverflowPercent,
                thresholds.criticalOverflowPercent
              );
              const isSelected = activeZoneId === z.id;
              return (
                <button
                  key={z.id}
                  onClick={() => setActiveZoneId(isSelected ? "all" : z.id)}
                  className={cn(
                    "w-full rounded-xl border p-3 text-left transition-all cursor-pointer",
                    isSelected
                      ? "border-[var(--accent)] bg-[var(--accent-soft)]/50"
                      : "border-[var(--border)] hover:border-[var(--border-strong)]"
                  )}
                >
                  <div className="flex items-center justify-between gap-2 mb-1.5">
                    <div className="min-w-0 flex items-center gap-2">
                      <span className="text-[10px] font-mono font-bold text-[var(--ink-muted)]">
                        {z.code}
                      </span>
                      <span className="text-xs font-semibold text-[var(--ink)] truncate">
                        {z.name}
                      </span>
                    </div>
                    <ZoneStatusBadge status={z.status} />
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="h-2 flex-1 overflow-hidden rounded-full bg-[var(--surface-muted)]">
                      <div
                        className="h-full rounded-full transition-all duration-500"
                        style={{ width: `${z.fillLevelPercent}%`, backgroundColor: barColor }}
                      />
                    </div>
                    <span className="w-10 text-right text-xs font-bold tabular-nums text-[var(--ink)]">
                      {z.fillLevelPercent}%
                    </span>
                  </div>
                  <div className="mt-1.5 flex items-center justify-between text-[11px] text-[var(--ink-muted)]">
                    <span>
                      {z.dailyVolumeTons} / {z.capacityTons} t/day · Seg {z.segregationRate}%
                    </span>
                    {z.contaminationRate > thresholds.contaminationWarningPercent ? (
                      <span className="inline-flex items-center gap-1 font-semibold text-amber-700 dark:text-amber-300">
                        <AlertTriangle className="h-3 w-3" />
                        {z.contaminationRate}% contam.
                      </span>
                    ) : (
                      <span>{z.activeCameras}/{z.totalCameras} cams online</span>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </Card>

        {/* High-Value Useful Objects */}
        <Card className="p-4 sm:p-5">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-sm font-bold text-[var(--ink)]">
                High-Value Useful Objects Detected
              </h2>
              <p className="text-xs text-[var(--ink-muted)]">
                Items flagged for refurbishment, reuse, or community donation
              </p>
            </div>
            <Link
              href="/inspector?useful=1"
              className="text-xs font-semibold text-[var(--accent)] hover:underline"
            >
              Inspect all
            </Link>
          </div>
          <div className="space-y-2.5">
            {usefulHighlights.map((item) => (
              <Link
                key={item.id}
                href="/inspector"
                className="flex items-center justify-between gap-3 rounded-xl border border-[var(--border)] bg-[var(--surface-elevated)] p-3 transition-colors hover:border-[var(--accent)]"
              >
                <div className="min-w-0 flex-1 space-y-1">
                  <div className="flex items-center flex-wrap gap-1.5">
                    <span className="text-xs font-bold text-[var(--ink)] truncate">
                      {item.label}
                    </span>
                    <span className="font-mono text-[10px] text-[var(--ink-muted)]">
                      {item.trackId}
                    </span>
                  </div>
                  <div className="flex items-center flex-wrap gap-1.5">
                    <CategoryBadge category={item.category} />
                    <RecoveryBadge suggestion={item.recoverySuggestion} />
                  </div>
                </div>
                <div className="text-right shrink-0">
                  <div className="text-sm font-bold text-emerald-700 dark:text-emerald-300 tabular-nums">
                    {item.reusabilityScore}/100
                  </div>
                  <div className="text-[10px] text-[var(--ink-muted)] tabular-nums">
                    {formatCurrency(item.estimatedValueUsd)} est.
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </Card>
      </div>
    </AppShell>
  );
}
