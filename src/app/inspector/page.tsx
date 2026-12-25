"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  Search,
  LayoutGrid,
  Table2,
  Sparkles,
  Download,
  CheckCircle2,
  Truck,
  ArrowUpDown,
  PackageSearch,
  RotateCcw,
} from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import {
  Card,
  PageHeader,
  Button,
  CategoryBadge,
  ConditionBadge,
  RecoveryBadge,
  Drawer,
  EmptyState,
} from "@/components/ui";
import { useApp } from "@/context/AppContext";
import {
  CONDITION_LEVELS,
  RECOVERY_SUGGESTIONS,
  ROLE_META,
  WASTE_CATEGORIES,
} from "@/lib/constants";
import type {
  ConditionLevel,
  DetectionItem,
  RecoverySuggestion,
  WasteCategory,
} from "@/lib/types";
import {
  cn,
  downloadCsv,
  downloadJson,
  formatCurrency,
  formatRelativeTime,
  formatWeight,
} from "@/lib/utils";

type SortKey = "detectedAt" | "reusabilityScore" | "estimatedWeightKg" | "count" | "confidence";

export default function InspectorPage() {
  const {
    detections,
    zones,
    activeZoneId,
    session,
    overrideClassification,
    toggleVerifyDetection,
    flagDetectionDispatch,
    pushToast,
  } = useApp();

  const [viewMode, setViewMode] = useState<"table" | "grid">("table");
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState<"All" | WasteCategory>("All");
  const [conditionFilter, setConditionFilter] = useState<"All" | ConditionLevel>("All");
  const [recoveryFilter, setRecoveryFilter] = useState<"All" | RecoverySuggestion>("All");
  const [usefulOnly, setUsefulOnly] = useState(false);
  const [minReuse, setMinReuse] = useState(0);
  const [sortKey, setSortKey] = useState<SortKey>("detectedAt");
  const [sortDesc, setSortDesc] = useState(true);
  const [inspectItem, setInspectItem] = useState<DetectionItem | null>(null);

  // Override form state
  const [editCategory, setEditCategory] = useState<WasteCategory>("Recyclable");
  const [editRecovery, setEditRecovery] = useState<RecoverySuggestion>("Melt/Recycle");

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get("useful") === "1") setUsefulOnly(true);
  }, []);

  useEffect(() => {
    if (inspectItem) {
      setEditCategory(inspectItem.category);
      setEditRecovery(inspectItem.recoverySuggestion);
    }
  }, [inspectItem]);

  const canOverride = session ? ROLE_META[session.role].canOverrideDetections : false;

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = detections.filter((d) => {
      if (activeZoneId !== "all" && d.zoneId !== activeZoneId) return false;
      if (categoryFilter !== "All" && d.category !== categoryFilter) return false;
      if (conditionFilter !== "All" && d.condition !== conditionFilter) return false;
      if (recoveryFilter !== "All" && d.recoverySuggestion !== recoveryFilter) return false;
      if (usefulOnly && !d.usefulObject) return false;
      if (d.reusabilityScore < minReuse) return false;
      if (
        q &&
        !`${d.label} ${d.trackId} ${d.subcategory} ${d.cameraId} ${d.recoverySuggestion}`
          .toLowerCase()
          .includes(q)
      ) {
        return false;
      }
      return true;
    });

    return [...list].sort((a, b) => {
      let cmp = 0;
      if (sortKey === "detectedAt") {
        cmp = new Date(a.detectedAt).getTime() - new Date(b.detectedAt).getTime();
      } else {
        cmp = a[sortKey] - b[sortKey];
      }
      return sortDesc ? -cmp : cmp;
    });
  }, [
    detections,
    activeZoneId,
    search,
    categoryFilter,
    conditionFilter,
    recoveryFilter,
    usefulOnly,
    minReuse,
    sortKey,
    sortDesc,
  ]);

  const liveInspect = useMemo(
    () =>
      inspectItem
        ? detections.find((d) => d.id === inspectItem.id) ?? inspectItem
        : null,
    [inspectItem, detections]
  );

  function toggleSort(key: SortKey) {
    if (sortKey === key) setSortDesc((v) => !v);
    else {
      setSortKey(key);
      setSortDesc(true);
    }
  }

  function handleExportCsv() {
    downloadCsv(
      filtered.map((d) => ({
        trackId: d.trackId,
        label: d.label,
        category: d.category,
        count: d.count,
        usefulObject: d.usefulObject ? "Yes" : "No",
        condition: d.condition,
        reusabilityScore: d.reusabilityScore,
        recoverySuggestion: d.recoverySuggestion,
        estimatedWeightKg: d.estimatedWeightKg,
        estimatedValueUsd: d.estimatedValueUsd,
        co2SavingsKg: d.co2SavingsKg,
        confidence: `${Math.round(d.confidence * 100)}%`,
        zoneId: d.zoneId,
        detectedAt: d.detectedAt,
      })),
      "ecosort-detections-ledger.csv"
    );
    pushToast({ title: "CSV exported", description: `${filtered.length} records downloaded.`, variant: "success" });
  }

  function handleExportJson() {
    downloadJson(filtered, "ecosort-detections-ledger.json");
    pushToast({ title: "JSON exported", description: `${filtered.length} records downloaded.`, variant: "success" });
  }

  const totalUnits = filtered.reduce((a, d) => a + d.count, 0);
  const totalWeight = filtered.reduce((a, d) => a + d.estimatedWeightKg, 0);
  const totalValue = filtered.reduce((a, d) => a + d.estimatedValueUsd, 0);
  const usefulCount = filtered.filter((d) => d.usefulObject).length;

  return (
    <AppShell>
      <PageHeader
        eyebrow="Stages 10–14 · Detection, Reusability & Recovery"
        title="Recovery & Detection Inspector"
        description="Review every tracked waste object with condition grading, reusability scoring, salvage flags, recovery routing suggestions, and estimated weight & value."
        actions={
          <>
            <Button variant="secondary" size="sm" onClick={handleExportCsv}>
              <Download className="h-3.5 w-3.5" /> CSV
            </Button>
            <Button variant="secondary" size="sm" onClick={handleExportJson}>
              <Download className="h-3.5 w-3.5" /> JSON
            </Button>
            <div className="flex rounded-xl border border-[var(--border)] bg-[var(--surface)] p-0.5">
              <button
                onClick={() => setViewMode("table")}
                className={cn(
                  "rounded-lg px-2.5 py-1.5 text-xs font-semibold flex items-center gap-1 cursor-pointer",
                  viewMode === "table"
                    ? "bg-[var(--accent-soft)] text-[var(--accent)]"
                    : "text-[var(--ink-muted)]"
                )}
              >
                <Table2 className="h-3.5 w-3.5" /> Table
              </button>
              <button
                onClick={() => setViewMode("grid")}
                className={cn(
                  "rounded-lg px-2.5 py-1.5 text-xs font-semibold flex items-center gap-1 cursor-pointer",
                  viewMode === "grid"
                    ? "bg-[var(--accent-soft)] text-[var(--accent)]"
                    : "text-[var(--ink-muted)]"
                )}
              >
                <LayoutGrid className="h-3.5 w-3.5" /> Cards
              </button>
            </div>
          </>
        }
      />

      {/* Quick Totals */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-5">
        <Card className="p-3.5">
          <div className="text-[11px] text-[var(--ink-muted)]">Matching Items</div>
          <div className="text-xl font-bold tabular-nums text-[var(--ink)]">
            {totalUnits}{" "}
            <span className="text-xs font-normal text-[var(--ink-muted)]">
              ({filtered.length} groups)
            </span>
          </div>
        </Card>
        <Card className="p-3.5">
          <div className="text-[11px] text-[var(--ink-muted)]">Useful / Salvageable</div>
          <div className="text-xl font-bold tabular-nums text-amber-600 dark:text-amber-400">
            {usefulCount}
          </div>
        </Card>
        <Card className="p-3.5">
          <div className="text-[11px] text-[var(--ink-muted)]">Est. Total Weight</div>
          <div className="text-xl font-bold tabular-nums text-[var(--ink)]">
            {formatWeight(totalWeight)}
          </div>
        </Card>
        <Card className="p-3.5">
          <div className="text-[11px] text-[var(--ink-muted)]">Est. Recovery Value</div>
          <div className="text-xl font-bold tabular-nums text-emerald-700 dark:text-emerald-300">
            {formatCurrency(totalValue)}
          </div>
        </Card>
      </div>

      {/* Filters */}
      <Card className="p-4 mb-5 space-y-3">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[var(--ink-muted)]" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search item label, Track ID (TRK-...), camera, or material…"
              className="h-9.5 w-full rounded-xl border border-[var(--border-strong)] bg-[var(--surface-elevated)] pl-9 pr-3 text-sm text-[var(--ink)] outline-none focus:border-[var(--accent)]"
            />
          </div>
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value as "All" | WasteCategory)}
            className="h-9.5 rounded-xl border border-[var(--border-strong)] bg-[var(--surface-elevated)] px-3 text-xs font-semibold text-[var(--ink)] outline-none focus:border-[var(--accent)]"
          >
            <option value="All">All Categories</option>
            {WASTE_CATEGORIES.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
          <select
            value={conditionFilter}
            onChange={(e) => setConditionFilter(e.target.value as "All" | ConditionLevel)}
            className="h-9.5 rounded-xl border border-[var(--border-strong)] bg-[var(--surface-elevated)] px-3 text-xs font-semibold text-[var(--ink)] outline-none focus:border-[var(--accent)]"
          >
            <option value="All">All Conditions</option>
            {CONDITION_LEVELS.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
          <select
            value={recoveryFilter}
            onChange={(e) => setRecoveryFilter(e.target.value as "All" | RecoverySuggestion)}
            className="h-9.5 rounded-xl border border-[var(--border-strong)] bg-[var(--surface-elevated)] px-3 text-xs font-semibold text-[var(--ink)] outline-none focus:border-[var(--accent)]"
          >
            <option value="All">All Recovery Paths</option>
            {RECOVERY_SUGGESTIONS.map((r) => (
              <option key={r} value={r}>{r}</option>
            ))}
          </select>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <div className="flex flex-wrap items-center gap-3">
            <button
              onClick={() => setUsefulOnly((v) => !v)}
              className={cn(
                "inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold cursor-pointer transition-colors",
                usefulOnly
                  ? "border-amber-300 bg-amber-50 text-amber-800 dark:border-amber-700 dark:bg-amber-950/60 dark:text-amber-300"
                  : "border-[var(--border)] bg-[var(--surface)] text-[var(--ink-secondary)]"
              )}
            >
              <Sparkles className="h-3.5 w-3.5" />
              Useful Objects Only
            </button>
            <div className="flex items-center gap-2 text-xs text-[var(--ink-muted)]">
              <span>Min Reusability:</span>
              <input
                type="range"
                min={0}
                max={90}
                step={10}
                value={minReuse}
                onChange={(e) => setMinReuse(Number(e.target.value))}
                className="w-24 accent-[#0d7a5f]"
              />
              <span className="font-mono font-bold text-[var(--ink)] w-8">{minReuse}+</span>
            </div>
          </div>
          {(search || categoryFilter !== "All" || conditionFilter !== "All" || recoveryFilter !== "All" || usefulOnly || minReuse > 0) ? (
            <button
              onClick={() => {
                setSearch("");
                setCategoryFilter("All");
                setConditionFilter("All");
                setRecoveryFilter("All");
                setUsefulOnly(false);
                setMinReuse(0);
              }}
              className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--accent)] hover:underline cursor-pointer"
            >
              <RotateCcw className="h-3 w-3" /> Reset filters
            </button>
          ) : null}
        </div>
      </Card>

      {/* Results */}
      {filtered.length === 0 ? (
        <EmptyState
          icon={<PackageSearch className="h-5 w-5" />}
          title="No detected items match filters"
          description="Relax your category, reusability score, or zone filters to see detected items."
        />
      ) : viewMode === "table" ? (
        <Card className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[var(--border)] bg-[var(--surface-muted)]/60 text-[11px] font-bold uppercase tracking-wider text-[var(--ink-muted)]">
                  <th className="px-4 py-3">Item / Track ID</th>
                  <th className="px-3 py-3">Category</th>
                  <th className="px-3 py-3">
                    <button onClick={() => toggleSort("count")} className="inline-flex items-center gap-1 cursor-pointer hover:text-[var(--ink)]">
                      Qty <ArrowUpDown className="h-3 w-3" />
                    </button>
                  </th>
                  <th className="px-3 py-3">Useful</th>
                  <th className="px-3 py-3">Condition</th>
                  <th className="px-3 py-3">
                    <button onClick={() => toggleSort("reusabilityScore")} className="inline-flex items-center gap-1 cursor-pointer hover:text-[var(--ink)]">
                      Reusability <ArrowUpDown className="h-3 w-3" />
                    </button>
                  </th>
                  <th className="px-3 py-3">Recovery Path</th>
                  <th className="px-3 py-3 text-right">
                    <button onClick={() => toggleSort("estimatedWeightKg")} className="inline-flex items-center gap-1 cursor-pointer hover:text-[var(--ink)]">
                      Est. Weight <ArrowUpDown className="h-3 w-3" />
                    </button>
                  </th>
                  <th className="px-4 py-3 text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border)] text-xs">
                {filtered.map((item) => (
                  <tr
                    key={item.id}
                    onClick={() => setInspectItem(item)}
                    className="hover:bg-[var(--surface-muted)]/50 transition-colors cursor-pointer"
                  >
                    <td className="px-4 py-3">
                      <div className="font-semibold text-[var(--ink)]">{item.label}</div>
                      <div className="flex items-center gap-2 font-mono text-[10px] text-[var(--ink-muted)] mt-0.5">
                        <span>{item.trackId}</span>
                        <span>·</span>
                        <span>{Math.round(item.confidence * 100)}% conf</span>
                      </div>
                    </td>
                    <td className="px-3 py-3">
                      <CategoryBadge category={item.category} />
                    </td>
                    <td className="px-3 py-3 font-bold tabular-nums text-[var(--ink)]">
                      {item.count}
                    </td>
                    <td className="px-3 py-3">
                      {item.usefulObject ? (
                        <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2 py-0.5 text-[10px] font-bold text-amber-700 border border-amber-200 dark:bg-amber-950/60 dark:text-amber-300 dark:border-amber-800">
                          <Sparkles className="h-3 w-3" /> Useful
                        </span>
                      ) : (
                        <span className="text-[var(--ink-muted)]">—</span>
                      )}
                    </td>
                    <td className="px-3 py-3">
                      <ConditionBadge condition={item.condition} />
                    </td>
                    <td className="px-3 py-3">
                      <div className="flex items-center gap-2 min-w-[90px]">
                        <div className="h-1.5 w-14 rounded-full bg-[var(--surface-muted)] overflow-hidden">
                          <div
                            className="h-full rounded-full bg-[var(--accent)]"
                            style={{ width: `${item.reusabilityScore}%` }}
                          />
                        </div>
                        <span className="font-bold tabular-nums text-[var(--ink)]">
                          {item.reusabilityScore}
                        </span>
                      </div>
                    </td>
                    <td className="px-3 py-3">
                      <RecoveryBadge suggestion={item.recoverySuggestion} />
                    </td>
                    <td className="px-3 py-3 text-right font-semibold tabular-nums text-[var(--ink)]">
                      {formatWeight(item.estimatedWeightKg)}
                    </td>
                    <td className="px-4 py-3 text-right">
                      {item.verified ? (
                        <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-700 dark:text-emerald-300">
                          <CheckCircle2 className="h-3.5 w-3.5" /> Verified
                        </span>
                      ) : (
                        <span className="text-[11px] text-[var(--ink-muted)]">Review</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {filtered.map((item) => (
            <Card
              key={item.id}
              onClick={() => setInspectItem(item)}
              className="p-4 space-y-3 cursor-pointer hover:border-[var(--accent)] transition-all"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <span className="font-mono text-[10px] font-bold text-[var(--accent)]">
                    {item.trackId}
                  </span>
                  <h3 className="text-sm font-bold text-[var(--ink)] leading-snug truncate">
                    {item.label}
                  </h3>
                  <p className="text-[11px] text-[var(--ink-muted)] truncate">
                    {item.subcategory}
                  </p>
                </div>
                {item.usefulObject ? (
                  <Sparkles className="h-4 w-4 text-amber-500 shrink-0" />
                ) : null}
              </div>

              <div className="flex flex-wrap gap-1.5">
                <CategoryBadge category={item.category} />
                <ConditionBadge condition={item.condition} />
                <RecoveryBadge suggestion={item.recoverySuggestion} />
              </div>

              <div className="space-y-1">
                <div className="flex items-center justify-between text-[11px]">
                  <span className="text-[var(--ink-muted)]">Reusability</span>
                  <span className="font-bold tabular-nums">{item.reusabilityScore}/100</span>
                </div>
                <div className="h-1.5 rounded-full bg-[var(--surface-muted)] overflow-hidden">
                  <div
                    className="h-full rounded-full bg-[var(--accent)]"
                    style={{ width: `${item.reusabilityScore}%` }}
                  />
                </div>
              </div>

              <div className="flex items-center justify-between pt-2 border-t border-[var(--border)] text-[11px] text-[var(--ink-muted)]">
                <span>Qty: {item.count} · {formatWeight(item.estimatedWeightKg)}</span>
                <span className="font-semibold text-emerald-700 dark:text-emerald-300 tabular-nums">
                  {formatCurrency(item.estimatedValueUsd, 2)}
                </span>
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* Detail Slide-Over Drawer */}
      <Drawer
        open={Boolean(liveInspect)}
        onClose={() => setInspectItem(null)}
        title={liveInspect?.label ?? "Item Details"}
        subtitle={
          liveInspect
            ? `${liveInspect.trackId} · ${liveInspect.cameraId} · ${formatRelativeTime(liveInspect.detectedAt)}`
            : undefined
        }
      >
        {liveInspect ? (
          <div className="space-y-5">
            {liveInspect.imageUrl ? (
              <div className="relative aspect-video w-full overflow-hidden rounded-xl border border-[var(--border)] bg-slate-900">
                <img
                  src={liveInspect.imageUrl}
                  alt={liveInspect.label}
                  className="h-full w-full object-cover"
                />
                <div
                  style={{
                    left: `${liveInspect.bbox.x}%`,
                    top: `${liveInspect.bbox.y}%`,
                    width: `${liveInspect.bbox.w}%`,
                    height: `${liveInspect.bbox.h}%`,
                  }}
                  className="absolute border-2 border-emerald-400 rounded shadow-[0_0_16px_rgba(16,185,129,0.75)]"
                />
              </div>
            ) : null}

            <div className="flex flex-wrap gap-2">
              <CategoryBadge category={liveInspect.category} />
              <ConditionBadge condition={liveInspect.condition} />
              <RecoveryBadge suggestion={liveInspect.recoverySuggestion} />
              {liveInspect.usefulObject ? (
                <span className="inline-flex items-center gap-1 rounded-full border border-amber-200 bg-amber-50 px-2.5 py-0.5 text-[11px] font-semibold text-amber-700 dark:border-amber-800 dark:bg-amber-950/60 dark:text-amber-300">
                  <Sparkles className="h-3 w-3" /> Useful Object
                </span>
              ) : null}
            </div>

            {liveInspect.usefulReason ? (
              <div className="rounded-xl border border-amber-200 bg-amber-50/60 p-3 text-xs text-amber-900 dark:border-amber-800 dark:bg-amber-950/40 dark:text-amber-200">
                <span className="font-bold">Salvage Reason:</span> {liveInspect.usefulReason}
              </div>
            ) : null}

            <div className="grid grid-cols-2 gap-3 text-xs">
              {[
                { k: "Reusability Score", v: `${liveInspect.reusabilityScore} / 100` },
                { k: "AI Confidence", v: `${Math.round(liveInspect.confidence * 100)}%` },
                { k: "Object Count", v: `${liveInspect.count} unit(s)` },
                { k: "Estimated Weight", v: formatWeight(liveInspect.estimatedWeightKg) },
                { k: "Estimated Volume", v: `${liveInspect.estimatedVolumeL.toFixed(1)} L` },
                { k: "CO₂ Avoided", v: `${liveInspect.co2SavingsKg.toFixed(2)} kg CO₂e` },
                { k: "Est. Material Value", v: formatCurrency(liveInspect.estimatedValueUsd, 2) },
                {
                  k: "Zone",
                  v: zones.find((z) => z.id === liveInspect.zoneId)?.code ?? liveInspect.zoneId,
                },
              ].map((row) => (
                <div
                  key={row.k}
                  className="rounded-xl border border-[var(--border)] bg-[var(--surface-muted)]/50 p-3"
                >
                  <div className="text-[10px] text-[var(--ink-muted)]">{row.k}</div>
                  <div className="font-bold text-[var(--ink)] mt-0.5 tabular-nums">
                    {row.v}
                  </div>
                </div>
              ))}
            </div>

            <div className="space-y-1">
              <div className="text-xs font-bold text-[var(--ink)]">Condition Assessment</div>
              <p className="text-xs text-[var(--ink-secondary)] leading-relaxed">
                {liveInspect.conditionNotes}
              </p>
            </div>

            {/* Human-in-the-loop Override */}
            <div className="rounded-xl border border-[var(--border)] bg-[var(--surface-elevated)] p-4 space-y-3">
              <div className="flex items-center justify-between">
                <h4 className="text-xs font-bold text-[var(--ink)]">
                  Human-in-the-Loop Classification Override
                </h4>
                {!canOverride ? (
                  <span className="text-[10px] text-[var(--ink-muted)]">Read-only role</span>
                ) : null}
              </div>
              <div className="grid grid-cols-2 gap-2">
                <select
                  disabled={!canOverride}
                  value={editCategory}
                  onChange={(e) => setEditCategory(e.target.value as WasteCategory)}
                  className="h-9 rounded-lg border border-[var(--border-strong)] bg-[var(--surface)] px-2.5 text-xs font-medium disabled:opacity-60"
                >
                  {WASTE_CATEGORIES.map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
                <select
                  disabled={!canOverride}
                  value={editRecovery}
                  onChange={(e) => setEditRecovery(e.target.value as RecoverySuggestion)}
                  className="h-9 rounded-lg border border-[var(--border-strong)] bg-[var(--surface)] px-2.5 text-xs font-medium disabled:opacity-60"
                >
                  {RECOVERY_SUGGESTIONS.map((r) => (
                    <option key={r} value={r}>{r}</option>
                  ))}
                </select>
              </div>
              <div className="flex flex-wrap gap-2">
                <Button
                  size="sm"
                  disabled={!canOverride}
                  onClick={() =>
                    overrideClassification(liveInspect.id, editCategory, editRecovery)
                  }
                >
                  Apply Override
                </Button>
                <Button
                  variant="secondary"
                  size="sm"
                  disabled={!canOverride}
                  onClick={() => toggleVerifyDetection(liveInspect.id)}
                >
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  {liveInspect.verified ? "Unverify" : "Mark Verified"}
                </Button>
                <Button
                  variant={liveInspect.dispatchFlagged ? "subtle" : "secondary"}
                  size="sm"
                  disabled={!canOverride}
                  onClick={() => flagDetectionDispatch(liveInspect.id)}
                >
                  <Truck className="h-3.5 w-3.5" />
                  {liveInspect.dispatchFlagged ? "Flagged for Pickup" : "Flag Reuse Pickup"}
                </Button>
              </div>
              {liveInspect.overriddenBy ? (
                <p className="text-[11px] text-[var(--ink-muted)]">
                  Last overridden by {liveInspect.overriddenBy}
                </p>
              ) : null}
            </div>
          </div>
        ) : null}
      </Drawer>
    </AppShell>
  );
}
