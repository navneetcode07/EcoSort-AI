"use client";

import React, { useMemo, useState } from "react";
import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  AreaChart,
  Area,
  ComposedChart,
  Line,
  Legend,
} from "recharts";
import {
  Sparkles,
  Leaf,
  TrendingUp,
  DollarSign,
  Recycle,
  CheckCircle2,
  CalendarClock,
  Download,
} from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { Card, PageHeader, StatCard, Button, Badge } from "@/components/ui";
import { useApp } from "@/context/AppContext";
import {
  DAILY_TRENDS_30D,
  HOURLY_FLOW,
  REUSABILITY_DISTRIBUTION,
} from "@/lib/mock-data";
import { CATEGORY_META, WASTE_CATEGORIES } from "@/lib/constants";
import type { Recommendation, WasteCategory } from "@/lib/types";
import { cn, downloadCsv, formatCurrency, formatNumber, formatPercent } from "@/lib/utils";

const TOOLTIP_STYLE = {
  backgroundColor: "var(--surface)",
  borderColor: "var(--border)",
  borderRadius: "12px",
  fontSize: "12px",
  color: "var(--ink)",
};

export default function AnalyticsPage() {
  const {
    zones,
    activeZoneId,
    activeZone,
    recommendations,
    updateRecommendationStatus,
    pushToast,
  } = useApp();

  const [rangeDays, setRangeDays] = useState<7 | 14 | 30>(14);
  const [impactFilter, setImpactFilter] = useState<"All" | "High" | "Medium">("All");

  const trendData = useMemo(() => DAILY_TRENDS_30D.slice(-rangeDays), [rangeDays]);

  const scopedZones = useMemo(
    () => (activeZoneId === "all" ? zones : zones.filter((z) => z.id === activeZoneId)),
    [zones, activeZoneId]
  );

  // Composition breakdown weighted by volume
  const compositionData = useMemo(() => {
    const totals: Record<WasteCategory, number> = {
      Recyclable: 0,
      Organic: 0,
      Hazardous: 0,
      "E-Waste": 0,
      General: 0,
    };
    scopedZones.forEach((z) => {
      WASTE_CATEGORIES.forEach((cat) => {
        totals[cat] += z.dailyVolumeTons * (z.composition[cat] / 100);
      });
    });
    const sum = Object.values(totals).reduce((a, b) => a + b, 0) || 1;
    return WASTE_CATEGORIES.map((cat) => ({
      name: cat,
      tons: Math.round(totals[cat] * 10) / 10,
      pct: Math.round((totals[cat] / sum) * 1000) / 10,
      color: CATEGORY_META[cat].color,
    }));
  }, [scopedZones]);

  const zoneComparison = useMemo(
    () =>
      zones.map((z) => ({
        code: z.code,
        name: z.name,
        segregation: z.segregationRate,
        recovery: z.recoveryRate,
        contamination: z.contaminationRate,
      })),
    [zones]
  );

  const filteredRecs = useMemo(
    () =>
      recommendations.filter((r) => {
        if (impactFilter !== "All" && r.impact !== impactFilter) return false;
        if (activeZoneId !== "all" && r.zoneId !== "all" && r.zoneId !== activeZoneId) {
          return false;
        }
        return true;
      }),
    [recommendations, impactFilter, activeZoneId]
  );

  const kpis = useMemo(() => {
    const avgDiversion =
      trendData.reduce((a, t) => a + t.recoveryRate, 0) / (trendData.length || 1);
    const totalCo2 = filteredRecs.reduce((a, r) => a + r.estimatedCo2SavingsTons, 0);
    const totalSavings = filteredRecs.reduce((a, r) => a + r.estimatedAnnualSavingsUsd, 0);
    const totalPotentialDiversion = filteredRecs.reduce(
      (a, r) => a + r.estimatedDiversionTonsPerMonth,
      0
    );
    return { avgDiversion, totalCo2, totalSavings, totalPotentialDiversion };
  }, [trendData, filteredRecs]);

  function advanceRecStatus(rec: Recommendation) {
    const next: Recommendation["status"] =
      rec.status === "Proposed"
        ? "Scheduled"
        : rec.status === "Scheduled"
          ? "Applied"
          : "Proposed";
    updateRecommendationStatus(rec.id, next);
  }

  function exportAnalytics() {
    downloadCsv(
      trendData.map((t) => ({
        date: t.date,
        totalTons: t.totalTons,
        recyclable: t.recyclable,
        organic: t.organic,
        hazardous: t.hazardous,
        eWaste: t.eWaste,
        general: t.general,
        segregationRate: t.segregationRate,
        recoveryRate: t.recoveryRate,
        landfillDiverted: t.landfillDiverted,
        recoveryPotential: t.recoveryPotential,
      })),
      `ecosort-analytics-${rangeDays}d.csv`
    );
    pushToast({ title: "Analytics CSV exported", variant: "success" });
  }

  return (
    <AppShell>
      <PageHeader
        eyebrow="Stages 17 & 20 · AI Analytics & Recycling Intelligence"
        title={activeZone ? `${activeZone.code} Analytics` : "AI Analytics & Recycling Intelligence"}
        description="Deep material-stream insights, diversion benchmarks, contamination telemetry, and prioritized circular-economy recommendations."
        actions={
          <>
            <div className="flex rounded-xl border border-[var(--border)] bg-[var(--surface)] p-0.5">
              {([7, 14, 30] as const).map((d) => (
                <button
                  key={d}
                  onClick={() => setRangeDays(d)}
                  className={cn(
                    "rounded-lg px-3 py-1.5 text-xs font-semibold cursor-pointer transition-colors",
                    rangeDays === d
                      ? "bg-[var(--accent-soft)] text-[var(--accent)]"
                      : "text-[var(--ink-muted)] hover:text-[var(--ink)]"
                  )}
                >
                  {d}D
                </button>
              ))}
            </div>
            <Button variant="secondary" size="sm" onClick={exportAnalytics}>
              <Download className="h-3.5 w-3.5" /> Export CSV
            </Button>
          </>
        }
      />

      {/* Executive Summary Cards */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4 mb-6">
        <StatCard
          label={`Avg. Recovery (${rangeDays}D)`}
          value={formatPercent(kpis.avgDiversion)}
          delta="+3.8% trend"
          deltaTone="positive"
          sublabel="vs prior period"
          icon={<Recycle className="h-4 w-4" />}
        />
        <StatCard
          label="Monthly Diversion Uplift"
          value={`+${formatNumber(kpis.totalPotentialDiversion, 1)} t`}
          delta={`${filteredRecs.length} initiatives`}
          deltaTone="neutral"
          sublabel="projected from AI intel"
          icon={<TrendingUp className="h-4 w-4" />}
          accentClass="bg-sky-50 text-sky-700 dark:bg-sky-950/60 dark:text-sky-300"
        />
        <StatCard
          label="CO₂e Reduction Potential"
          value={`${formatNumber(kpis.totalCo2, 1)} t`}
          delta="Monthly est."
          deltaTone="positive"
          sublabel="Scope 3 landfill avoided"
          icon={<Leaf className="h-4 w-4" />}
        />
        <StatCard
          label="Annualized Value & Savings"
          value={formatCurrency(kpis.totalSavings)}
          delta="ROI verified"
          deltaTone="positive"
          sublabel="resale + hauling savings"
          icon={<DollarSign className="h-4 w-4" />}
          accentClass="bg-violet-50 text-violet-700 dark:bg-violet-950/60 dark:text-violet-300"
        />
      </div>

      {/* Charts Row 1: Composition Donut + Trend Over Time */}
      <div className="grid gap-5 lg:grid-cols-12 mb-5">
        <Card className="p-5 lg:col-span-5 flex flex-col">
          <div className="mb-3">
            <h2 className="text-sm font-bold text-[var(--ink)]">
              Waste Composition Breakdown
            </h2>
            <p className="text-xs text-[var(--ink-muted)]">
              Daily material share across {activeZone ? activeZone.name : "all 8 zones"}
            </p>
          </div>
          <div className="h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={compositionData}
                  dataKey="tons"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius={56}
                  outerRadius={86}
                  paddingAngle={3}
                  stroke="var(--surface)"
                  strokeWidth={2}
                >
                  {compositionData.map((entry) => (
                    <Cell key={entry.name} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip contentStyle={TOOLTIP_STYLE} />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="mt-2 grid grid-cols-2 gap-2">
            {compositionData.map((item) => (
              <div
                key={item.name}
                className="flex items-center justify-between rounded-lg bg-[var(--surface-muted)]/60 px-2.5 py-1.5 text-xs"
              >
                <span className="flex items-center gap-1.5">
                  <span
                    className="h-2.5 w-2.5 rounded-full shrink-0"
                    style={{ backgroundColor: item.color }}
                  />
                  <span className="font-medium text-[var(--ink)]">{item.name}</span>
                </span>
                <span className="font-bold tabular-nums text-[var(--ink)]">
                  {item.pct}%
                </span>
              </div>
            ))}
          </div>
        </Card>

        <Card className="p-5 lg:col-span-7 flex flex-col">
          <div className="mb-3">
            <h2 className="text-sm font-bold text-[var(--ink)]">
              Daily Volume & Segregation Rate Trend
            </h2>
            <p className="text-xs text-[var(--ink-muted)]">
              Stacked material stream tonnage paired with AI-measured segregation efficiency (%)
            </p>
          </div>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart data={trendData} margin={{ top: 8, right: 4, left: -16, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
                <XAxis dataKey="label" tick={{ fill: "var(--ink-muted)", fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis yAxisId="left" tick={{ fill: "var(--ink-muted)", fontSize: 11 }} axisLine={false} tickLine={false} unit="t" />
                <YAxis yAxisId="right" orientation="right" domain={[60, 100]} tick={{ fill: "var(--ink-muted)", fontSize: 11 }} axisLine={false} tickLine={false} unit="%" />
                <Tooltip contentStyle={TOOLTIP_STYLE} />
                <Legend wrapperStyle={{ fontSize: "11px" }} />
                <Area yAxisId="left" type="monotone" dataKey="recyclable" name="Recyclable" stackId="1" stroke="#0284c7" fill="#0284c7" fillOpacity={0.3} />
                <Area yAxisId="left" type="monotone" dataKey="organic" name="Organic" stackId="1" stroke="#16a34a" fill="#16a34a" fillOpacity={0.3} />
                <Area yAxisId="left" type="monotone" dataKey="general" name="General" stackId="1" stroke="#64748b" fill="#64748b" fillOpacity={0.25} />
                <Line yAxisId="right" type="monotone" dataKey="segregationRate" name="Segregation %" stroke="#0d7a5f" strokeWidth={2.6} dot={{ r: 2.5 }} />
              </ComposedChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>

      {/* Charts Row 2: Recovery Potential vs Landfill Diversion + Zone Efficiency */}
      <div className="grid gap-5 lg:grid-cols-2 mb-5">
        <Card className="p-5">
          <div className="mb-3">
            <h2 className="text-sm font-bold text-[var(--ink)]">
              Recovery Potential vs. Landfill Diversion
            </h2>
            <p className="text-xs text-[var(--ink-muted)]">
              Comparing actual diverted tonnage against AI-identified circular recovery ceiling
            </p>
          </div>
          <div className="h-68 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={trendData.slice(-7)} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
                <XAxis dataKey="label" tick={{ fill: "var(--ink-muted)", fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: "var(--ink-muted)", fontSize: 11 }} axisLine={false} tickLine={false} unit="t" />
                <Tooltip contentStyle={TOOLTIP_STYLE} />
                <Legend wrapperStyle={{ fontSize: "11px" }} />
                <Bar dataKey="recoveryPotential" name="Recovery Ceiling (t)" fill="#7c3aed" radius={[6, 6, 0, 0]} maxBarSize={24} fillOpacity={0.85} />
                <Bar dataKey="landfillDiverted" name="Actual Diverted (t)" fill="#0d7a5f" radius={[6, 6, 0, 0]} maxBarSize={24} />
                <Bar dataKey="landfillSent" name="Residual Landfill (t)" fill="#94a3b8" radius={[6, 6, 0, 0]} maxBarSize={24} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card className="p-5">
          <div className="mb-3">
            <h2 className="text-sm font-bold text-[var(--ink)]">
              Zone Efficiency & Contamination Comparison
            </h2>
            <p className="text-xs text-[var(--ink-muted)]">
              Side-by-side segregation, recovery, and contamination % across all 8 wards
            </p>
          </div>
          <div className="h-68 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={zoneComparison} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
                <XAxis dataKey="code" tick={{ fill: "var(--ink-muted)", fontSize: 10 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: "var(--ink-muted)", fontSize: 11 }} axisLine={false} tickLine={false} unit="%" />
                <Tooltip contentStyle={TOOLTIP_STYLE} />
                <Legend wrapperStyle={{ fontSize: "11px" }} />
                <Bar dataKey="segregation" name="Segregation %" fill="#0284c7" radius={[5, 5, 0, 0]} maxBarSize={18} />
                <Bar dataKey="recovery" name="Recovery %" fill="#16a34a" radius={[5, 5, 0, 0]} maxBarSize={18} />
                <Bar dataKey="contamination" name="Contamination %" fill="#dc2626" radius={[5, 5, 0, 0]} maxBarSize={18} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>

      {/* Charts Row 3: Reusability Distribution + Hourly Throughput */}
      <div className="grid gap-5 lg:grid-cols-2 mb-6">
        <Card className="p-5">
          <div className="mb-3">
            <h2 className="text-sm font-bold text-[var(--ink)]">
              Reusability Score Distribution
            </h2>
            <p className="text-xs text-[var(--ink-muted)]">
              Scanned object counts bucketed by EcoSort circularity index (0–100)
            </p>
          </div>
          <div className="h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={REUSABILITY_DISTRIBUTION} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
                <XAxis dataKey="bucket" tick={{ fill: "var(--ink-muted)", fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: "var(--ink-muted)", fontSize: 11 }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={TOOLTIP_STYLE} />
                <Bar dataKey="count" name="Objects" radius={[6, 6, 0, 0]} maxBarSize={42}>
                  {REUSABILITY_DISTRIBUTION.map((b) => (
                    <Cell key={b.bucket} fill={b.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card className="p-5">
          <div className="mb-3">
            <h2 className="text-sm font-bold text-[var(--ink)]">
              Hourly Scanning Throughput & Useful Salvage
            </h2>
            <p className="text-xs text-[var(--ink-muted)]">
              Objects processed per hour vs. intact useful items detected
            </p>
          </div>
          <div className="h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={HOURLY_FLOW} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
                <XAxis dataKey="hour" tick={{ fill: "var(--ink-muted)", fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: "var(--ink-muted)", fontSize: 11 }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={TOOLTIP_STYLE} />
                <Legend wrapperStyle={{ fontSize: "11px" }} />
                <Area type="monotone" dataKey="itemsScanned" name="Items Scanned" stroke="#0d7a5f" fill="#0d7a5f" fillOpacity={0.22} strokeWidth={2} />
                <Area type="monotone" dataKey="usefulObjects" name="Useful Objects" stroke="#f59e0b" fill="#f59e0b" fillOpacity={0.35} strokeWidth={2} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>

      {/* Actionable Recycling Intelligence Section */}
      <section id="intelligence" className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div>
            <div className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.12em] text-[var(--accent)]">
              <Sparkles className="h-3.5 w-3.5" />
              Stage 20 · Recycling Intelligence Engine
            </div>
            <h2 className="text-lg font-bold text-[var(--ink)] mt-0.5">
              Actionable Recovery & Contamination Recommendations
            </h2>
            <p className="text-xs text-[var(--ink-muted)]">
              AI-synthesized municipal interventions ranked by landfill diversion and cost recovery.
            </p>
          </div>
          <div className="flex items-center gap-1.5">
            {(["All", "High", "Medium"] as const).map((imp) => (
              <button
                key={imp}
                onClick={() => setImpactFilter(imp)}
                className={cn(
                  "rounded-lg border px-2.5 py-1 text-xs font-semibold cursor-pointer",
                  impactFilter === imp
                    ? "border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]"
                    : "border-[var(--border)] bg-[var(--surface)] text-[var(--ink-secondary)]"
                )}
              >
                {imp === "All" ? "All Impact" : `${imp} Impact`}
              </button>
            ))}
          </div>
        </div>

        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {filteredRecs.map((rec) => {
            const zName =
              rec.zoneId === "all"
                ? "All Zones"
                : zones.find((z) => z.id === rec.zoneId)?.code ?? rec.zoneId;
            return (
              <Card key={rec.id} className="p-5 flex flex-col justify-between gap-4">
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5">
                      <Badge
                        className={
                          rec.impact === "High"
                            ? "border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300"
                            : "border-sky-200 bg-sky-50 text-sky-700 dark:border-sky-800 dark:bg-sky-950/60 dark:text-sky-300"
                        }
                      >
                        {rec.impact} Impact
                      </Badge>
                      <Badge className="border-[var(--border)] bg-[var(--surface-muted)] text-[var(--ink-secondary)]">
                        {zName}
                      </Badge>
                    </div>
                    <Badge
                      className={
                        rec.status === "Applied"
                          ? "border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300"
                          : rec.status === "Scheduled"
                            ? "border-amber-200 bg-amber-50 text-amber-800 dark:border-amber-800 dark:bg-amber-950/60 dark:text-amber-300"
                            : "border-[var(--border)] bg-[var(--surface)] text-[var(--ink-muted)]"
                      }
                    >
                      {rec.status}
                    </Badge>
                  </div>
                  <h3 className="text-sm font-bold text-[var(--ink)] leading-snug">
                    {rec.title}
                  </h3>
                  <p className="text-xs text-[var(--ink-muted)] leading-relaxed">
                    {rec.summary}
                  </p>
                  <div className="grid grid-cols-3 gap-2 rounded-xl bg-[var(--surface-muted)]/60 p-2.5 text-center">
                    <div>
                      <div className="text-xs font-bold tabular-nums text-[var(--ink)]">
                        +{rec.estimatedDiversionTonsPerMonth}t
                      </div>
                      <div className="text-[10px] text-[var(--ink-muted)]">Diversion/mo</div>
                    </div>
                    <div>
                      <div className="text-xs font-bold tabular-nums text-emerald-700 dark:text-emerald-300">
                        {rec.estimatedCo2SavingsTons}t
                      </div>
                      <div className="text-[10px] text-[var(--ink-muted)]">CO₂e/mo</div>
                    </div>
                    <div>
                      <div className="text-xs font-bold tabular-nums text-[var(--ink)]">
                        {formatCurrency(rec.estimatedAnnualSavingsUsd / 1000, 0)}k
                      </div>
                      <div className="text-[10px] text-[var(--ink-muted)]">Est./yr</div>
                    </div>
                  </div>
                </div>
                <div className="flex items-center justify-between pt-2 border-t border-[var(--border)]">
                  <span className="text-[10px] font-medium text-[var(--ink-muted)]">
                    Effort: {rec.effort} · {rec.category}
                  </span>
                  <Button
                    size="sm"
                    variant={rec.status === "Applied" ? "subtle" : "primary"}
                    onClick={() => advanceRecStatus(rec)}
                  >
                    {rec.status === "Proposed" ? (
                      <>
                        <CalendarClock className="h-3.5 w-3.5" /> Schedule
                      </>
                    ) : rec.status === "Scheduled" ? (
                      <>
                        <CheckCircle2 className="h-3.5 w-3.5" /> Mark Applied
                      </>
                    ) : (
                      "Applied ✓"
                    )}
                  </Button>
                </div>
              </Card>
            );
          })}
        </div>
      </section>
    </AppShell>
  );
}
