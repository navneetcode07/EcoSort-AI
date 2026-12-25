"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  MapPin,
  Search,
  CheckCircle2,
  Camera,
  Box,
  ArrowUpRight,
  Globe2,
  AlertTriangle,
} from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import {
  Card,
  PageHeader,
  Button,
  ZoneStatusBadge,
  EmptyState,
} from "@/components/ui";
import { useApp } from "@/context/AppContext";
import type { ZoneType } from "@/lib/types";
import { cn, getFillColor } from "@/lib/utils";

const ZONE_TYPES: Array<"All" | ZoneType> = [
  "All",
  "Sorting Plant",
  "Transfer Station",
  "Collection Point",
  "E-Waste Depot",
  "Composting Hub",
];

export default function LocationsPage() {
  const { zones, activeZoneId, setActiveZoneId, thresholds, pushToast } = useApp();
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState<"All" | ZoneType>("All");

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return zones.filter((z) => {
      if (typeFilter !== "All" && z.type !== typeFilter) return false;
      if (
        q &&
        !`${z.name} ${z.ward} ${z.code} ${z.address} ${z.managerName}`
          .toLowerCase()
          .includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [zones, search, typeFilter]);

  function selectZone(id: string, label: string) {
    setActiveZoneId(id);
    pushToast({
      title: "Active zone switched",
      description: `Dashboard, map, inspector & feeds now scoped to ${label}.`,
      variant: "info",
    });
  }

  return (
    <AppShell>
      <PageHeader
        eyebrow="Stage 2 · Location Selection & Zone Switcher"
        title="Wards, Facilities & Smart Hubs"
        description="Pick an operating zone to scope live KPIs, AI scanning feeds, maps, detections, and alerts across the entire EcoSort AI platform."
        actions={
          <Button
            variant={activeZoneId === "all" ? "primary" : "secondary"}
            size="sm"
            onClick={() => selectZone("all", "All City Zones")}
          >
            <Globe2 className="h-3.5 w-3.5" />
            {activeZoneId === "all" ? "Viewing All Zones" : "Switch to All City Zones"}
          </Button>
        }
      />

      {/* Filter Bar */}
      <Card className="p-4 mb-6">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[var(--ink-muted)]" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search ward, zone code, address, or manager…"
              className="h-9.5 w-full rounded-xl border border-[var(--border-strong)] bg-[var(--surface-elevated)] pl-9 pr-3 text-sm text-[var(--ink)] outline-none focus:border-[var(--accent)]"
            />
          </div>
          <div className="flex flex-wrap items-center gap-1.5">
            {ZONE_TYPES.map((t) => (
              <button
                key={t}
                onClick={() => setTypeFilter(t)}
                className={cn(
                  "rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer",
                  typeFilter === t
                    ? "border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]"
                    : "border-[var(--border)] bg-[var(--surface)] text-[var(--ink-secondary)] hover:bg-[var(--surface-muted)]"
                )}
              >
                {t}
              </button>
            ))}
          </div>
        </div>
      </Card>

      {filtered.length === 0 ? (
        <EmptyState
          icon={<MapPin className="h-5 w-5" />}
          title="No zones match your search"
          description="Try clearing the facility type filter or searching by a different ward name."
          action={
            <Button
              variant="secondary"
              size="sm"
              onClick={() => {
                setSearch("");
                setTypeFilter("All");
              }}
            >
              Reset filters
            </Button>
          }
        />
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {filtered.map((z) => {
            const isSelected = activeZoneId === z.id;
            const barColor = getFillColor(
              z.fillLevelPercent,
              thresholds.binOverflowPercent,
              thresholds.criticalOverflowPercent
            );
            return (
              <Card
                key={z.id}
                className={cn(
                  "p-5 flex flex-col justify-between gap-4 transition-all",
                  isSelected
                    ? "border-[var(--accent)] ring-2 ring-[var(--accent)]/15"
                    : "hover:border-[var(--border-strong)]"
                )}
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="rounded-md bg-[var(--surface-muted)] px-1.5 py-0.5 font-mono text-[10px] font-bold text-[var(--ink-secondary)]">
                          {z.code}
                        </span>
                        <span className="text-[11px] font-medium text-[var(--ink-muted)] truncate">
                          {z.type}
                        </span>
                      </div>
                      <h3 className="mt-1.5 text-[15px] font-bold text-[var(--ink)] leading-snug">
                        {z.name}
                      </h3>
                      <p className="text-xs text-[var(--ink-muted)]">{z.ward}</p>
                    </div>
                    <ZoneStatusBadge status={z.status} />
                  </div>

                  {/* Capacity Bar */}
                  <div className="space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-[var(--ink-muted)]">Fill / Load Level</span>
                      <span className="font-bold tabular-nums text-[var(--ink)]">
                        {z.fillLevelPercent}% · {z.dailyVolumeTons}/{z.capacityTons}t
                      </span>
                    </div>
                    <div className="h-2 w-full overflow-hidden rounded-full bg-[var(--surface-muted)]">
                      <div
                        className="h-full rounded-full transition-all"
                        style={{ width: `${z.fillLevelPercent}%`, backgroundColor: barColor }}
                      />
                    </div>
                  </div>

                  {/* Key Rates */}
                  <div className="grid grid-cols-3 gap-2 rounded-xl bg-[var(--surface-muted)]/60 p-2.5 text-center">
                    <div>
                      <div className="text-xs font-bold tabular-nums text-[var(--ink)]">
                        {z.segregationRate}%
                      </div>
                      <div className="text-[10px] text-[var(--ink-muted)]">Segreg.</div>
                    </div>
                    <div>
                      <div className="text-xs font-bold tabular-nums text-emerald-700 dark:text-emerald-300">
                        {z.recoveryRate}%
                      </div>
                      <div className="text-[10px] text-[var(--ink-muted)]">Recovery</div>
                    </div>
                    <div>
                      <div
                        className={cn(
                          "text-xs font-bold tabular-nums",
                          z.contaminationRate > thresholds.contaminationWarningPercent
                            ? "text-amber-600 dark:text-amber-300"
                            : "text-[var(--ink)]"
                        )}
                      >
                        {z.contaminationRate}%
                      </div>
                      <div className="text-[10px] text-[var(--ink-muted)]">Contam.</div>
                    </div>
                  </div>

                  {/* Meta */}
                  <div className="flex items-center justify-between text-[11px] text-[var(--ink-muted)]">
                    <span className="inline-flex items-center gap-1">
                      <Camera className="h-3.5 w-3.5" />
                      {z.activeCameras}/{z.totalCameras} cameras
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Box className="h-3.5 w-3.5" />
                      {z.smartBinsCount} smart bins
                    </span>
                    {z.activeAlerts > 0 ? (
                      <span className="inline-flex items-center gap-1 font-semibold text-red-600 dark:text-red-400">
                        <AlertTriangle className="h-3.5 w-3.5" />
                        {z.activeAlerts} alerts
                      </span>
                    ) : (
                      <span className="text-emerald-600 dark:text-emerald-400 font-medium">
                        Clear
                      </span>
                    )}
                  </div>
                </div>

                {/* Actions */}
                <div className="flex items-center gap-2 pt-2 border-t border-[var(--border)]">
                  <Button
                    size="sm"
                    variant={isSelected ? "subtle" : "primary"}
                    className="flex-1"
                    onClick={() => selectZone(z.id, z.name)}
                  >
                    {isSelected ? (
                      <>
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        Active Zone
                      </>
                    ) : (
                      "Set Active Zone"
                    )}
                  </Button>
                  <Link href={`/map?zone=${z.id}`}>
                    <Button variant="secondary" size="sm">
                      Map
                      <ArrowUpRight className="h-3 w-3" />
                    </Button>
                  </Link>
                  <Link href="/studio">
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() => setActiveZoneId(z.id)}
                    >
                      Scan
                    </Button>
                  </Link>
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </AppShell>
  );
}
