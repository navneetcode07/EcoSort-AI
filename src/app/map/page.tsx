"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  Flame,
  Radar,
  Route,
  Box,
  Truck,
  Camera,
  AlertTriangle,
  Navigation,
  Thermometer,
  Wind,
  X,
} from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { CivicGarbageMap } from "@/components/map/CivicGarbageMap";
import {
  Card,
  PageHeader,
  Button,
  ZoneStatusBadge,
  CategoryBadge,
  SeverityBadge,
} from "@/components/ui";
import { useApp } from "@/context/AppContext";
import { CATEGORY_META, ROLE_META, WASTE_CATEGORIES } from "@/lib/constants";
import type { IoTSensorReading, Zone } from "@/lib/types";
import { cn, getFillColor } from "@/lib/utils";

export default function GarbageMapPage() {
  const {
    zones,
    sensors,
    alerts,
    dispatches,
    thresholds,
    activeZoneId,
    session,
    dispatchTruck,
  } = useApp();

  const [showHeat, setShowHeat] = useState(true);
  const [showClusters, setShowClusters] = useState(true);
  const [showRoutes, setShowRoutes] = useState(true);
  const [showBins, setShowBins] = useState(true);
  const [severityFilter, setSeverityFilter] = useState<"all" | "warn" | "critical">("all");
  const [selectedZone, setSelectedZone] = useState<Zone | null>(
    zones.find((z) => z.id === "zone-harbor-market") ?? zones[0] ?? null
  );
  const [selectedSensor, setSelectedSensor] = useState<IoTSensorReading | null>(null);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const zParam = params.get("zone") ?? (activeZoneId !== "all" ? activeZoneId : null);
    if (zParam) {
      const found = zones.find((z) => z.id === zParam);
      if (found) {
        setSelectedZone(found);
        setSelectedSensor(null);
      }
    }
  }, [activeZoneId, zones]);

  const canDispatch = session ? ROLE_META[session.role].canDispatch : false;

  const filteredZones = useMemo(() => {
    return zones.filter((z) => {
      if (severityFilter === "warn") return z.fillLevelPercent >= thresholds.binOverflowPercent;
      if (severityFilter === "critical") return z.fillLevelPercent >= thresholds.criticalOverflowPercent;
      return true;
    });
  }, [zones, severityFilter, thresholds]);

  const zoneAlerts = useMemo(
    () =>
      selectedZone
        ? alerts.filter((a) => a.zoneId === selectedZone.id && a.status !== "Resolved")
        : [],
    [alerts, selectedZone]
  );

  const liveSelectedZone = useMemo(
    () => (selectedZone ? zones.find((z) => z.id === selectedZone.id) ?? selectedZone : null),
    [selectedZone, zones]
  );

  return (
    <AppShell>
      <PageHeader
        eyebrow="Stage 18 · Geospatial Monitoring & Routing"
        title="Interactive Garbage Map"
        description="Explore ward-level fill density, hotspot clusters, IoT smart bins, and live fleet dispatch routes across MetroVerde."
        actions={
          <div className="flex flex-wrap items-center gap-1.5">
            {(
              [
                { key: "all", label: "All Zones" },
                { key: "warn", label: `Warn ≥${thresholds.binOverflowPercent}%` },
                { key: "critical", label: `Critical ≥${thresholds.criticalOverflowPercent}%` },
              ] as const
            ).map((f) => (
              <button
                key={f.key}
                onClick={() => setSeverityFilter(f.key)}
                className={cn(
                  "rounded-lg border px-2.5 py-1.5 text-xs font-semibold cursor-pointer",
                  severityFilter === f.key
                    ? "border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]"
                    : "border-[var(--border)] bg-[var(--surface)] text-[var(--ink-secondary)]"
                )}
              >
                {f.label}
              </button>
            ))}
          </div>
        }
      />

      {/* Layer Toggles */}
      <Card className="p-3 mb-4 flex flex-wrap items-center justify-between gap-2.5">
        <div className="flex flex-wrap items-center gap-1.5">
          {[
            { label: "Heat Halos", icon: Flame, active: showHeat, toggle: () => setShowHeat((v) => !v) },
            { label: "Hotspot Clusters", icon: Radar, active: showClusters, toggle: () => setShowClusters((v) => !v) },
            { label: "Dispatch Routes", icon: Route, active: showRoutes, toggle: () => setShowRoutes((v) => !v) },
            { label: "Smart Bins", icon: Box, active: showBins, toggle: () => setShowBins((v) => !v) },
          ].map((lyr) => {
            const Icon = lyr.icon;
            return (
              <button
                key={lyr.label}
                onClick={lyr.toggle}
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-semibold cursor-pointer transition-colors",
                  lyr.active
                    ? "border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]"
                    : "border-[var(--border)] bg-[var(--surface)] text-[var(--ink-muted)]"
                )}
              >
                <Icon className="h-3.5 w-3.5" />
                {lyr.label}
              </button>
            );
          })}
        </div>
        <div className="flex items-center gap-2 text-xs text-[var(--ink-muted)]">
          <Truck className="h-3.5 w-3.5 text-[var(--accent)]" />
          <span>
            <strong className="text-[var(--ink)]">{dispatches.length}</strong> active truck route(s)
          </span>
        </div>
      </Card>

      {/* Map + Inspect Drawer */}
      <div className="grid gap-5 xl:grid-cols-12">
        <div className="xl:col-span-8 space-y-4">
          <CivicGarbageMap
            zones={filteredZones}
            sensors={sensors}
            dispatches={dispatches}
            selectedZoneId={liveSelectedZone?.id ?? null}
            selectedSensorId={selectedSensor?.id ?? null}
            onSelectZone={(z) => {
              setSelectedZone(z);
              setSelectedSensor(null);
            }}
            onSelectSensor={(s) => {
              setSelectedSensor(s);
              const parent = zones.find((z) => z.id === s.zoneId) ?? null;
              setSelectedZone(parent);
            }}
            showHeat={showHeat}
            showClusters={showClusters}
            showRoutes={showRoutes}
            showBins={showBins}
            warnThreshold={thresholds.binOverflowPercent}
            critThreshold={thresholds.criticalOverflowPercent}
          />

          {/* Active Dispatches Strip */}
          <Card className="p-4">
            <h3 className="text-xs font-bold text-[var(--ink)] mb-3 flex items-center gap-2">
              <Navigation className="h-3.5 w-3.5 text-[var(--accent)]" />
              Active Fleet Dispatches
            </h3>
            <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
              {dispatches.map((dsp) => (
                <div
                  key={dsp.id}
                  className="rounded-xl border border-[var(--border)] bg-[var(--surface-elevated)] p-3 text-xs space-y-1"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-mono font-bold text-[var(--ink)]">{dsp.truckId}</span>
                    <span
                      className={cn(
                        "rounded-full px-2 py-0.5 text-[10px] font-bold",
                        dsp.priority === "Urgent"
                          ? "bg-red-50 text-red-700 dark:bg-red-950/60 dark:text-red-300"
                          : "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300"
                      )}
                    >
                      {dsp.priority} · ETA {dsp.etaMinutes}m
                    </span>
                  </div>
                  <div className="font-medium text-[var(--ink)] truncate">{dsp.targetLabel}</div>
                  <div className="text-[11px] text-[var(--ink-muted)]">
                    Driver: {dsp.driverName} · {dsp.status}
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </div>

        {/* Click-to-Inspect Side Panel */}
        <div className="xl:col-span-4">
          <Card className="p-5 sticky top-20 space-y-4">
            {selectedSensor ? (
              <>
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className="font-mono text-[10px] font-bold text-[var(--accent)]">
                      SMART BIN · {selectedSensor.binCode}
                    </span>
                    <h2 className="text-base font-bold text-[var(--ink)]">
                      {selectedSensor.binName}
                    </h2>
                  </div>
                  <button
                    onClick={() => setSelectedSensor(null)}
                    className="rounded-lg p-1 text-[var(--ink-muted)] hover:bg-[var(--surface-muted)] cursor-pointer"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>

                <CategoryBadge category={selectedSensor.category} />

                <div className="space-y-1.5">
                  <div className="flex justify-between text-xs">
                    <span className="text-[var(--ink-muted)]">Fill Level</span>
                    <span className="font-bold tabular-nums">
                      {selectedSensor.fillPercent}% ({selectedSensor.weightKg}/{selectedSensor.maxWeightKg}kg)
                    </span>
                  </div>
                  <div className="h-2.5 rounded-full bg-[var(--surface-muted)] overflow-hidden">
                    <div
                      className="h-full rounded-full"
                      style={{
                        width: `${selectedSensor.fillPercent}%`,
                        backgroundColor: getFillColor(
                          selectedSensor.fillPercent,
                          thresholds.binOverflowPercent,
                          thresholds.criticalOverflowPercent
                        ),
                      }}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2.5 text-xs">
                  <div className="rounded-xl bg-[var(--surface-muted)]/60 p-2.5 flex items-center gap-2">
                    <Thermometer className="h-4 w-4 text-amber-500" />
                    <div>
                      <div className="text-[10px] text-[var(--ink-muted)]">Temp</div>
                      <div className="font-bold font-mono">{selectedSensor.temperatureC}°C</div>
                    </div>
                  </div>
                  <div className="rounded-xl bg-[var(--surface-muted)]/60 p-2.5 flex items-center gap-2">
                    <Wind className="h-4 w-4 text-sky-500" />
                    <div>
                      <div className="text-[10px] text-[var(--ink-muted)]">VOC Gas</div>
                      <div className="font-bold font-mono">{selectedSensor.vocPpm} ppm</div>
                    </div>
                  </div>
                </div>

                <Button
                  className="w-full"
                  disabled={!canDispatch}
                  onClick={() =>
                    dispatchTruck(selectedSensor.zoneId, selectedSensor.binName, "Urgent")
                  }
                >
                  <Truck className="h-4 w-4" />
                  Dispatch Truck to Bin
                </Button>
              </>
            ) : liveSelectedZone ? (
              <>
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <span className="font-mono text-[10px] font-bold text-[var(--accent)]">
                      {liveSelectedZone.code} · {liveSelectedZone.type}
                    </span>
                    <h2 className="text-base font-bold text-[var(--ink)] leading-snug">
                      {liveSelectedZone.name}
                    </h2>
                    <p className="text-xs text-[var(--ink-muted)]">{liveSelectedZone.address}</p>
                  </div>
                  <ZoneStatusBadge status={liveSelectedZone.status} />
                </div>

                {/* Fill Progress */}
                <div className="space-y-1.5">
                  <div className="flex justify-between text-xs">
                    <span className="text-[var(--ink-muted)]">Zone Load</span>
                    <span className="font-bold tabular-nums">
                      {liveSelectedZone.fillLevelPercent}% ({liveSelectedZone.dailyVolumeTons}/{liveSelectedZone.capacityTons}t)
                    </span>
                  </div>
                  <div className="h-2.5 rounded-full bg-[var(--surface-muted)] overflow-hidden">
                    <div
                      className="h-full rounded-full"
                      style={{
                        width: `${liveSelectedZone.fillLevelPercent}%`,
                        backgroundColor: getFillColor(
                          liveSelectedZone.fillLevelPercent,
                          thresholds.binOverflowPercent,
                          thresholds.criticalOverflowPercent
                        ),
                      }}
                    />
                  </div>
                </div>

                {/* Stats */}
                <div className="grid grid-cols-3 gap-2 text-center rounded-xl bg-[var(--surface-muted)]/60 p-2.5">
                  <div>
                    <div className="text-sm font-bold tabular-nums">{liveSelectedZone.segregationRate}%</div>
                    <div className="text-[10px] text-[var(--ink-muted)]">Segreg.</div>
                  </div>
                  <div>
                    <div className="text-sm font-bold tabular-nums text-emerald-700 dark:text-emerald-300">
                      {liveSelectedZone.recoveryRate}%
                    </div>
                    <div className="text-[10px] text-[var(--ink-muted)]">Recovery</div>
                  </div>
                  <div>
                    <div className="text-sm font-bold tabular-nums">{liveSelectedZone.contaminationRate}%</div>
                    <div className="text-[10px] text-[var(--ink-muted)]">Contam.</div>
                  </div>
                </div>

                {/* Composition Bar */}
                <div className="space-y-1.5">
                  <div className="text-[11px] font-bold text-[var(--ink)]">Stream Composition</div>
                  <div className="flex h-3 w-full overflow-hidden rounded-full">
                    {WASTE_CATEGORIES.map((cat) => (
                      <div
                        key={cat}
                        style={{
                          width: `${liveSelectedZone.composition[cat]}%`,
                          backgroundColor: CATEGORY_META[cat].color,
                        }}
                        title={`${cat}: ${liveSelectedZone.composition[cat]}%`}
                      />
                    ))}
                  </div>
                  <div className="flex flex-wrap gap-x-3 gap-y-1 text-[10px] text-[var(--ink-muted)]">
                    {WASTE_CATEGORIES.map((cat) => (
                      <span key={cat} className="inline-flex items-center gap-1">
                        <span
                          className="h-2 w-2 rounded-full"
                          style={{ backgroundColor: CATEGORY_META[cat].color }}
                        />
                        {cat} {liveSelectedZone.composition[cat]}%
                      </span>
                    ))}
                  </div>
                </div>

                {/* Active Zone Alerts */}
                <div className="space-y-2">
                  <div className="text-[11px] font-bold text-[var(--ink)] flex items-center gap-1.5">
                    <AlertTriangle className="h-3.5 w-3.5 text-amber-500" />
                    Active Alerts ({zoneAlerts.length})
                  </div>
                  {zoneAlerts.length === 0 ? (
                    <p className="text-xs text-[var(--ink-muted)]">No open alerts in this zone.</p>
                  ) : (
                    zoneAlerts.slice(0, 3).map((a) => (
                      <div
                        key={a.id}
                        className="rounded-xl border border-[var(--border)] bg-[var(--surface-elevated)] p-2.5 text-xs space-y-1"
                      >
                        <SeverityBadge severity={a.severity} />
                        <div className="font-semibold text-[var(--ink)]">{a.title}</div>
                      </div>
                    ))
                  )}
                </div>

                {/* Actions */}
                <div className="space-y-2 pt-2 border-t border-[var(--border)]">
                  <Button
                    className="w-full"
                    disabled={!canDispatch}
                    onClick={() =>
                      dispatchTruck(
                        liveSelectedZone.id,
                        liveSelectedZone.name,
                        liveSelectedZone.fillLevelPercent >= thresholds.criticalOverflowPercent
                          ? "Urgent"
                          : "Standard"
                      )
                    }
                  >
                    <Truck className="h-4 w-4" />
                    Dispatch Collection Truck
                  </Button>
                  <div className="grid grid-cols-2 gap-2">
                    <Link href="/studio">
                      <Button variant="secondary" size="sm" className="w-full">
                        <Camera className="h-3.5 w-3.5" /> Live Feed
                      </Button>
                    </Link>
                    <Link href="/alerts">
                      <Button variant="secondary" size="sm" className="w-full">
                        Alerts
                      </Button>
                    </Link>
                  </div>
                  {!canDispatch ? (
                    <p className="text-[10px] text-center text-[var(--ink-muted)]">
                      Switch to Admin or Operator role to dispatch trucks.
                    </p>
                  ) : null}
                </div>
              </>
            ) : (
              <div className="py-12 text-center text-xs text-[var(--ink-muted)]">
                Click any ward marker or smart bin on the map to inspect telemetry and dispatch vehicles.
              </div>
            )}
          </Card>
        </div>
      </div>
    </AppShell>
  );
}
