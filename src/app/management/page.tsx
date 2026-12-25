"use client";

import React, { useState } from "react";
import {
  MapPin,
  Cpu,
  SlidersHorizontal,
  FileDown,
  ShieldCheck,
  Plus,
  Download,
  RotateCcw,
  Printer,
  CheckCircle2,
  Lock,
} from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import {
  Card,
  PageHeader,
  Button,
  Badge,
  ZoneStatusBadge,
  Modal,
} from "@/components/ui";
import { useApp } from "@/context/AppContext";
import { ROLE_META } from "@/lib/constants";
import type {
  DeviceKind,
  DeviceStatus,
  UserRole,
  ZoneStatus,
  ZoneType,
} from "@/lib/types";
import { cn, downloadCsv, downloadJson, formatRelativeTime } from "@/lib/utils";

type MgmtTab = "zones" | "devices" | "thresholds" | "reports" | "roles";

export default function ManagementPage() {
  const {
    session,
    zones,
    devices,
    detections,
    alerts,
    sensors,
    thresholds,
    auditLogs,
    addZone,
    updateZoneStatus,
    updateDeviceStatus,
    addDevice,
    updateThresholds,
    switchRoleDemo,
    resetDemoData,
    pushToast,
  } = useApp();

  const [tab, setTab] = useState<MgmtTab>("zones");
  const [zoneModal, setZoneModal] = useState(false);
  const [deviceModal, setDeviceModal] = useState(false);

  // Add Zone Form
  const [zName, setZName] = useState("");
  const [zWard, setZWard] = useState("Ward 9 · Lakeside");
  const [zType, setZType] = useState<ZoneType>("Collection Point");
  const [zCap, setZCap] = useState(35);
  const [zAddr, setZAddr] = useState("500 Harbor Pkwy");

  // Add Device Form
  const [dId, setDId] = useState("CAM-NEW-01");
  const [dName, setDName] = useState("");
  const [dKind, setDKind] = useState<DeviceKind>("AI Camera");
  const [dZone, setDZone] = useState(zones[0]?.id ?? "zone-central-mrf");

  const canEditConfig = session ? ROLE_META[session.role].canEditConfig : false;

  const tabs: Array<{ id: MgmtTab; label: string; icon: React.ComponentType<{ className?: string }> }> = [
    { id: "zones", label: "Zones & Facilities", icon: MapPin },
    { id: "devices", label: "Cameras & IoT Sensors", icon: Cpu },
    { id: "thresholds", label: "AI Thresholds & Rules", icon: SlidersHorizontal },
    { id: "reports", label: "Reports & Audit Log", icon: FileDown },
    { id: "roles", label: "Roles & Access", icon: ShieldCheck },
  ];

  function handleAddZone(e: React.FormEvent) {
    e.preventDefault();
    const code = `MV-Z${String(zones.length + 1).padStart(2, "0")}`;
    addZone({
      code,
      name: zName || "Lakeside Smart Hub",
      ward: zWard,
      type: zType,
      status: "Operational",
      dailyVolumeTons: 8.4,
      capacityTons: zCap,
      fillLevelPercent: 28,
      segregationRate: 84.5,
      recoveryRate: 71.2,
      contaminationRate: 6.8,
      activeCameras: 2,
      totalCameras: 2,
      smartBinsCount: 14,
      address: zAddr,
      managerName: session?.name ?? "Elena Vance",
      coordinates: { x: 300 + (zones.length % 4) * 140, y: 155 + (zones.length % 3) * 120 },
      polygon: [
        [270, 130],
        [335, 130],
        [345, 185],
        [265, 185],
      ],
      composition: { Recyclable: 40, Organic: 30, Hazardous: 3, "E-Waste": 5, General: 22 },
      hotspotIntensity: 0.25,
    });
    setZName("");
    setZoneModal(false);
  }

  function handleAddDevice(e: React.FormEvent) {
    e.preventDefault();
    addDevice({
      id: dId.trim() || `DEV-${Date.now()}`,
      name: dName.trim() || "New Intake Sensor",
      kind: dKind,
      zoneId: dZone,
      status: "Online",
      fps: dKind === "AI Camera" || dKind === "Thermal Camera" ? 24 : 1,
      resolution: dKind === "AI Camera" ? "2560×1440" : "Telemetry",
      modelVersion: dKind === "AI Camera" ? "EcoNet v4.2" : "EdgeRule v1.4",
      firmware: "fw-3.9.0",
      streamUrlLabel: dKind === "AI Camera" ? `rtsp://metroverde.gov/${dId.toLowerCase()}` : `mqtt://iot.metroverde.gov/${dId.toLowerCase()}`,
    });
    setDName("");
    setDeviceModal(false);
  }

  function exportReport(key: string, format: "csv" | "json") {
    const stamp = new Date().toISOString().slice(0, 10);
    if (key === "city-summary") {
      const data = {
        exportedAt: new Date().toISOString(),
        zonesCount: zones.length,
        devicesCount: devices.length,
        detectionsCount: detections.length,
        activeAlertsCount: alerts.filter((a) => a.status !== "Resolved").length,
        thresholds,
        zones,
      };
      if (format === "json") downloadJson(data, `ecosort-city-summary-${stamp}.json`);
      else downloadCsv(zones.map((z) => ({ code: z.code, name: z.name, type: z.type, status: z.status, fillPct: z.fillLevelPercent, volumeTons: z.dailyVolumeTons, capacityTons: z.capacityTons, segregationPct: z.segregationRate, recoveryPct: z.recoveryRate, contaminationPct: z.contaminationRate })), `ecosort-city-summary-${stamp}.csv`);
    } else if (key === "detections") {
      if (format === "json") downloadJson(detections, `ecosort-detections-${stamp}.json`);
      else downloadCsv(detections.map((d) => ({ trackId: d.trackId, label: d.label, category: d.category, count: d.count, useful: d.usefulObject, condition: d.condition, reusabilityScore: d.reusabilityScore, recoverySuggestion: d.recoverySuggestion, weightKg: d.estimatedWeightKg, valueUsd: d.estimatedValueUsd, zoneId: d.zoneId, detectedAt: d.detectedAt })), `ecosort-detections-${stamp}.csv`);
    } else if (key === "alerts") {
      if (format === "json") downloadJson(alerts, `ecosort-alerts-${stamp}.json`);
      else downloadCsv(alerts.map((a) => ({ id: a.id, severity: a.severity, status: a.status, type: a.type, title: a.title, zoneName: a.zoneName, deviceId: a.deviceId, assignedTo: a.assignedTo ?? "", createdAt: a.createdAt })), `ecosort-alerts-${stamp}.csv`);
    } else if (key === "sensors") {
      if (format === "json") downloadJson(sensors, `ecosort-sensors-${stamp}.json`);
      else downloadCsv(sensors.map((s) => ({ binCode: s.binCode, binName: s.binName, category: s.category, fillPercent: s.fillPercent, weightKg: s.weightKg, tempC: s.temperatureC, vocPpm: s.vocPpm, batteryPercent: s.batteryPercent, lidState: s.lidState })), `ecosort-sensors-${stamp}.csv`);
    }
    pushToast({ title: `Exported ${key}.${format}`, description: "Report file downloaded locally.", variant: "success" });
  }

  return (
    <AppShell>
      <PageHeader
        eyebrow="Stage 21 · Central Management Console"
        title="City Configuration & Governance"
        description="Administer municipal zones, cameras, IoT bin sensors, AI alert thresholds, RBAC permissions, and exportable compliance reports."
        actions={
          <Button variant="secondary" size="sm" onClick={resetDemoData}>
            <RotateCcw className="h-3.5 w-3.5" />
            Reset Demo Data
          </Button>
        }
      />

      {!canEditConfig ? (
        <div className="mb-5 flex items-center justify-between gap-3 rounded-xl border border-amber-200 bg-amber-50/80 px-4 py-2.5 text-xs text-amber-900 dark:border-amber-800 dark:bg-amber-950/50 dark:text-amber-200">
          <div className="flex items-center gap-2">
            <Lock className="h-4 w-4 shrink-0" />
            <span>
              You are viewing as <strong>{session ? ROLE_META[session.role].label : "User"}</strong>. Configuration writes require Municipal Admin privileges (exports remain unlocked).
            </span>
          </div>
          <Button variant="secondary" size="sm" onClick={() => switchRoleDemo("admin")}>
            Switch to Admin
          </Button>
        </div>
      ) : null}

      {/* Tabs */}
      <div className="mb-5 flex flex-wrap gap-2">
        {tabs.map((t) => {
          const Icon = t.icon;
          return (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={cn(
                "inline-flex items-center gap-2 rounded-xl border px-3.5 py-2 text-xs font-semibold cursor-pointer transition-colors",
                tab === t.id
                  ? "border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]"
                  : "border-[var(--border)] bg-[var(--surface)] text-[var(--ink-secondary)] hover:bg-[var(--surface-muted)]"
              )}
            >
              <Icon className="h-3.5 w-3.5" />
              {t.label}
            </button>
          );
        })}
      </div>

      {/* ZONES TAB */}
      {tab === "zones" ? (
        <Card className="overflow-hidden">
          <div className="flex items-center justify-between gap-3 border-b border-[var(--border)] p-4">
            <div>
              <h2 className="text-sm font-bold text-[var(--ink)]">
                Registered Zones & Facilities ({zones.length})
              </h2>
              <p className="text-xs text-[var(--ink-muted)]">
                Manage operational state and daily capacity across municipal sites.
              </p>
            </div>
            <Button size="sm" disabled={!canEditConfig} onClick={() => setZoneModal(true)}>
              <Plus className="h-3.5 w-3.5" /> Add Zone
            </Button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-[var(--border)] bg-[var(--surface-muted)]/60 text-[11px] font-bold uppercase tracking-wider text-[var(--ink-muted)]">
                  <th className="px-4 py-3">Zone</th>
                  <th className="px-3 py-3">Type</th>
                  <th className="px-3 py-3">Load</th>
                  <th className="px-3 py-3">Segreg. / Recovery</th>
                  <th className="px-3 py-3">Cameras</th>
                  <th className="px-3 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Override Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border)]">
                {zones.map((z) => (
                  <tr key={z.id} className="hover:bg-[var(--surface-muted)]/40">
                    <td className="px-4 py-3">
                      <div className="font-semibold text-[var(--ink)]">{z.name}</div>
                      <div className="font-mono text-[10px] text-[var(--ink-muted)]">{z.code} · {z.ward}</div>
                    </td>
                    <td className="px-3 py-3 text-[var(--ink-secondary)]">{z.type}</td>
                    <td className="px-3 py-3 tabular-nums font-semibold">
                      {z.fillLevelPercent}% ({z.dailyVolumeTons}/{z.capacityTons}t)
                    </td>
                    <td className="px-3 py-3 tabular-nums">
                      {z.segregationRate}% / <span className="text-emerald-700 dark:text-emerald-300 font-semibold">{z.recoveryRate}%</span>
                    </td>
                    <td className="px-3 py-3 tabular-nums">
                      {z.activeCameras}/{z.totalCameras}
                    </td>
                    <td className="px-3 py-3">
                      <ZoneStatusBadge status={z.status} />
                    </td>
                    <td className="px-4 py-3 text-right">
                      <select
                        disabled={!canEditConfig}
                        value={z.status}
                        onChange={(e) => updateZoneStatus(z.id, e.target.value as ZoneStatus)}
                        className="h-8 rounded-lg border border-[var(--border-strong)] bg-[var(--surface)] px-2 text-[11px] font-medium disabled:opacity-50"
                      >
                        <option value="Operational">Operational</option>
                        <option value="High Load">High Load</option>
                        <option value="Maintenance">Maintenance</option>
                        <option value="Alert">Alert</option>
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      ) : null}

      {/* DEVICES TAB */}
      {tab === "devices" ? (
        <Card className="overflow-hidden">
          <div className="flex items-center justify-between gap-3 border-b border-[var(--border)] p-4">
            <div>
              <h2 className="text-sm font-bold text-[var(--ink)]">
                AI Cameras & IoT Sensors ({devices.length})
              </h2>
              <p className="text-xs text-[var(--ink-muted)]">
                Live device inventory, model versions, firmware, and simulated state toggles.
              </p>
            </div>
            <Button size="sm" disabled={!canEditConfig} onClick={() => setDeviceModal(true)}>
              <Plus className="h-3.5 w-3.5" /> Add Device
            </Button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-[var(--border)] bg-[var(--surface-muted)]/60 text-[11px] font-bold uppercase tracking-wider text-[var(--ink-muted)]">
                  <th className="px-4 py-3">Device ID / Name</th>
                  <th className="px-3 py-3">Type</th>
                  <th className="px-3 py-3">Zone</th>
                  <th className="px-3 py-3">Model / FW</th>
                  <th className="px-3 py-3">FPS / Uptime</th>
                  <th className="px-4 py-3 text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border)]">
                {devices.map((d) => {
                  const zoneCode = zones.find((z) => z.id === d.zoneId)?.code ?? d.zoneId;
                  return (
                    <tr key={d.id} className="hover:bg-[var(--surface-muted)]/40">
                      <td className="px-4 py-3">
                        <div className="font-semibold text-[var(--ink)]">{d.name}</div>
                        <div className="font-mono text-[10px] text-[var(--ink-muted)]">
                          {d.id} · {d.streamUrlLabel}
                        </div>
                      </td>
                      <td className="px-3 py-3">{d.kind}</td>
                      <td className="px-3 py-3 font-mono">{zoneCode}</td>
                      <td className="px-3 py-3">
                        <div>{d.modelVersion}</div>
                        <div className="text-[10px] font-mono text-[var(--ink-muted)]">{d.firmware}</div>
                      </td>
                      <td className="px-3 py-3 tabular-nums">
                        {d.fps} FPS · {d.uptimePercent}%
                      </td>
                      <td className="px-4 py-3 text-right">
                        <select
                          disabled={!canEditConfig}
                          value={d.status}
                          onChange={(e) => updateDeviceStatus(d.id, e.target.value as DeviceStatus)}
                          className={cn(
                            "h-8 rounded-lg border px-2 text-[11px] font-semibold disabled:opacity-50",
                            d.status === "Online"
                              ? "border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300"
                              : d.status === "Degraded"
                                ? "border-amber-200 bg-amber-50 text-amber-800 dark:border-amber-800 dark:bg-amber-950/60 dark:text-amber-300"
                                : "border-red-200 bg-red-50 text-red-700 dark:border-red-800 dark:bg-red-950/60 dark:text-red-300"
                          )}
                        >
                          <option value="Online">Online</option>
                          <option value="Degraded">Degraded</option>
                          <option value="Offline">Offline</option>
                        </select>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Card>
      ) : null}

      {/* THRESHOLDS TAB */}
      {tab === "thresholds" ? (
        <Card className="p-5 sm:p-6 space-y-6">
          <div>
            <h2 className="text-sm font-bold text-[var(--ink)]">
              Global AI Detection & Smart Alert Thresholds
            </h2>
            <p className="text-xs text-[var(--ink-muted)]">
              Changes apply immediately across the Garbage Map heat colors, Dashboard warnings, and IoT anomaly checks.
            </p>
          </div>
          <div className="grid gap-5 md:grid-cols-2">
            {[
              {
                key: "binOverflowPercent" as const,
                label: "Bin Overflow Warning (%)",
                desc: "Amber fill-level threshold across map & zones",
                min: 50,
                max: 90,
                unit: "%",
              },
              {
                key: "criticalOverflowPercent" as const,
                label: "Critical Overflow Alert (%)",
                desc: "Red escalation threshold triggering urgent pickup",
                min: 70,
                max: 98,
                unit: "%",
              },
              {
                key: "contaminationWarningPercent" as const,
                label: "Contamination Spike Warning (%)",
                desc: "Flag stream when foreign material exceeds this share",
                min: 3,
                max: 25,
                unit: "%",
              },
              {
                key: "hazardousConfidenceCutoff" as const,
                label: "Hazardous AI Confidence Cutoff (%)",
                desc: "Minimum EcoNet confidence for instant HazMat alarm",
                min: 50,
                max: 95,
                unit: "%",
              },
              {
                key: "minReusabilityForReuse" as const,
                label: "Minimum Reusability Score (0–100)",
                desc: "Score required to auto-flag useful objects for Donate/Refurbish",
                min: 40,
                max: 95,
                unit: " pts",
              },
              {
                key: "thermalAlertCelsius" as const,
                label: "Thermal / Fire Risk Cutoff (°C)",
                desc: "Triggers thermal warning on IR cameras and VOC bins",
                min: 28,
                max: 55,
                unit: "°C",
              },
            ].map((rule) => (
              <div
                key={rule.key}
                className="rounded-xl border border-[var(--border)] bg-[var(--surface-elevated)] p-4 space-y-2.5"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="text-xs font-bold text-[var(--ink)]">{rule.label}</div>
                    <div className="text-[11px] text-[var(--ink-muted)]">{rule.desc}</div>
                  </div>
                  <span className="rounded-lg bg-[var(--accent-soft)] px-2 py-0.5 font-mono text-xs font-bold text-[var(--accent)] tabular-nums shrink-0">
                    {thresholds[rule.key]}
                    {rule.unit}
                  </span>
                </div>
                <input
                  type="range"
                  disabled={!canEditConfig}
                  min={rule.min}
                  max={rule.max}
                  value={thresholds[rule.key]}
                  onChange={(e) => updateThresholds({ [rule.key]: Number(e.target.value) })}
                  className="w-full accent-[#0d7a5f] disabled:opacity-50"
                />
              </div>
            ))}
          </div>

          <div className="flex items-center justify-between rounded-xl border border-[var(--border)] bg-[var(--surface-muted)]/50 p-4">
            <div>
              <div className="text-xs font-bold text-[var(--ink)]">
                Auto-Dispatch Fleet on Critical Overflow
              </div>
              <div className="text-[11px] text-[var(--ink-muted)]">
                Automatically recommend urgent EV truck routing when fill exceeds {thresholds.criticalOverflowPercent}%.
              </div>
            </div>
            <button
              disabled={!canEditConfig}
              onClick={() =>
                updateThresholds({ autoDispatchCritical: !thresholds.autoDispatchCritical })
              }
              className={cn(
                "relative h-6 w-11 rounded-full transition-colors cursor-pointer disabled:opacity-50",
                thresholds.autoDispatchCritical ? "bg-[var(--accent)]" : "bg-slate-400"
              )}
              aria-label="Toggle auto-dispatch"
            >
              <span
                className={cn(
                  "absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform",
                  thresholds.autoDispatchCritical ? "translate-x-5" : "translate-x-0.5"
                )}
              />
            </button>
          </div>
        </Card>
      ) : null}

      {/* REPORTS & AUDIT TAB */}
      {tab === "reports" ? (
        <div className="space-y-5">
          <div className="grid gap-4 md:grid-cols-2">
            {[
              {
                key: "city-summary",
                title: "City-Wide Operations Summary",
                desc: `All ${zones.length} zones, capacity load, segregation/recovery rates, and active thresholds.`,
              },
              {
                key: "detections",
                title: "Detection & Recovery Ledger",
                desc: `${detections.length} tracked AI records including reusability scores, weights, and values.`,
              },
              {
                key: "alerts",
                title: "Smart Alerts & SLA History",
                desc: `${alerts.length} alert incidents with severity, assignment, status, and timestamps.`,
              },
              {
                key: "sensors",
                title: "IoT Bin Telemetry Snapshot",
                desc: `${sensors.length} smart bins with ultrasonic fill, VOC gas, temp, and battery telemetry.`,
              },
            ].map((rep) => (
              <Card key={rep.key} className="p-5 flex flex-col justify-between gap-4">
                <div>
                  <h3 className="text-sm font-bold text-[var(--ink)]">{rep.title}</h3>
                  <p className="text-xs text-[var(--ink-muted)] mt-1">{rep.desc}</p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <Button size="sm" onClick={() => exportReport(rep.key, "csv")}>
                    <Download className="h-3.5 w-3.5" /> Export CSV
                  </Button>
                  <Button variant="secondary" size="sm" onClick={() => exportReport(rep.key, "json")}>
                    <Download className="h-3.5 w-3.5" /> Export JSON
                  </Button>
                </div>
              </Card>
            ))}
          </div>

          <Card className="overflow-hidden">
            <div className="flex items-center justify-between border-b border-[var(--border)] p-4">
              <div>
                <h2 className="text-sm font-bold text-[var(--ink)]">Recent Audit Log</h2>
                <p className="text-xs text-[var(--ink-muted)]">Immutable municipal action ledger for this session.</p>
              </div>
              <Button variant="secondary" size="sm" onClick={() => window.print()}>
                <Printer className="h-3.5 w-3.5" /> Print Briefing
              </Button>
            </div>
            <div className="divide-y divide-[var(--border)] text-xs max-h-80 overflow-y-auto">
              {auditLogs.map((log) => (
                <div key={log.id} className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 px-4 py-3">
                  <div>
                    <span className="font-bold text-[var(--ink)]">{log.action}</span>{" "}
                    <span className="font-mono text-[11px] text-[var(--accent)]">{log.target}</span>
                    <div className="text-[11px] text-[var(--ink-muted)]">{log.details}</div>
                  </div>
                  <div className="text-[11px] text-[var(--ink-muted)] shrink-0 font-mono">
                    {log.actor} · {formatRelativeTime(log.timestamp)}
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </div>
      ) : null}

      {/* ROLES TAB */}
      {tab === "roles" ? (
        <Card className="p-5 space-y-5">
          <div>
            <h2 className="text-sm font-bold text-[var(--ink)]">
              Role-Based Access Control (RBAC) Matrix
            </h2>
            <p className="text-xs text-[var(--ink-muted)]">
              Test how navigation and write actions respond across municipal personas.
            </p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-[var(--border)] bg-[var(--surface-muted)]/60 text-[11px] font-bold uppercase text-[var(--ink-muted)]">
                  <th className="px-4 py-3">Role</th>
                  <th className="px-3 py-3 text-center">Zones & Config</th>
                  <th className="px-3 py-3 text-center">Fleet Dispatch</th>
                  <th className="px-3 py-3 text-center">Alert Triage</th>
                  <th className="px-3 py-3 text-center">AI Overrides</th>
                  <th className="px-3 py-3 text-center">Exports</th>
                  <th className="px-4 py-3 text-right">Demo Switch</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border)]">
                {(["admin", "operator", "analyst"] as UserRole[]).map((role) => {
                  const meta = ROLE_META[role];
                  const active = session?.role === role;
                  return (
                    <tr key={role}>
                      <td className="px-4 py-3">
                        <Badge className={meta.badgeClass}>{meta.label}</Badge>
                      </td>
                      {[
                        meta.canEditConfig,
                        meta.canDispatch,
                        meta.canResolveAlerts,
                        meta.canOverrideDetections,
                        meta.canExport,
                      ].map((ok, i) => (
                        <td key={i} className="px-3 py-3 text-center">
                          {ok ? (
                            <CheckCircle2 className="h-4 w-4 text-emerald-500 mx-auto" />
                          ) : (
                            <span className="text-[var(--ink-muted)]">—</span>
                          )}
                        </td>
                      ))}
                      <td className="px-4 py-3 text-right">
                        <Button
                          size="sm"
                          variant={active ? "subtle" : "secondary"}
                          onClick={() => switchRoleDemo(role)}
                        >
                          {active ? "Active" : `Use ${meta.shortLabel}`}
                        </Button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Card>
      ) : null}

      {/* Add Zone Modal */}
      <Modal
        open={zoneModal}
        onClose={() => setZoneModal(false)}
        title="Register New Municipal Zone"
        subtitle="Add a ward collection point, transfer station, or sorting plant."
      >
        <form onSubmit={handleAddZone} className="space-y-3">
          <div>
            <label className="text-xs font-semibold text-[var(--ink-secondary)]">Facility Name</label>
            <input
              required
              value={zName}
              onChange={(e) => setZName(e.target.value)}
              placeholder="e.g., Lakeside Smart Recycling Hub"
              className="mt-1 h-9.5 w-full rounded-xl border border-[var(--border-strong)] bg-[var(--surface-elevated)] px-3 text-xs"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-semibold text-[var(--ink-secondary)]">Ward</label>
              <input
                value={zWard}
                onChange={(e) => setZWard(e.target.value)}
                className="mt-1 h-9.5 w-full rounded-xl border border-[var(--border-strong)] bg-[var(--surface-elevated)] px-3 text-xs"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-[var(--ink-secondary)]">Type</label>
              <select
                value={zType}
                onChange={(e) => setZType(e.target.value as ZoneType)}
                className="mt-1 h-9.5 w-full rounded-xl border border-[var(--border-strong)] bg-[var(--surface-elevated)] px-2.5 text-xs"
              >
                <option value="Collection Point">Collection Point</option>
                <option value="Transfer Station">Transfer Station</option>
                <option value="Sorting Plant">Sorting Plant</option>
                <option value="E-Waste Depot">E-Waste Depot</option>
                <option value="Composting Hub">Composting Hub</option>
              </select>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-semibold text-[var(--ink-secondary)]">Capacity (tons/day)</label>
              <input
                type="number"
                min={5}
                max={300}
                value={zCap}
                onChange={(e) => setZCap(Number(e.target.value))}
                className="mt-1 h-9.5 w-full rounded-xl border border-[var(--border-strong)] bg-[var(--surface-elevated)] px-3 text-xs"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-[var(--ink-secondary)]">Address</label>
              <input
                value={zAddr}
                onChange={(e) => setZAddr(e.target.value)}
                className="mt-1 h-9.5 w-full rounded-xl border border-[var(--border-strong)] bg-[var(--surface-elevated)] px-3 text-xs"
              />
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="secondary" size="sm" onClick={() => setZoneModal(false)}>Cancel</Button>
            <Button type="submit" size="sm">Create Zone</Button>
          </div>
        </form>
      </Modal>

      {/* Add Device Modal */}
      <Modal
        open={deviceModal}
        onClose={() => setDeviceModal(false)}
        title="Provision Camera or IoT Sensor"
        subtitle="Connect a simulated stream or sensor node to a zone."
      >
        <form onSubmit={handleAddDevice} className="space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-semibold text-[var(--ink-secondary)]">Device ID</label>
              <input
                required
                value={dId}
                onChange={(e) => setDId(e.target.value)}
                className="mt-1 h-9.5 w-full rounded-xl border border-[var(--border-strong)] bg-[var(--surface-elevated)] px-3 text-xs font-mono"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-[var(--ink-secondary)]">Device Type</label>
              <select
                value={dKind}
                onChange={(e) => setDKind(e.target.value as DeviceKind)}
                className="mt-1 h-9.5 w-full rounded-xl border border-[var(--border-strong)] bg-[var(--surface-elevated)] px-2.5 text-xs"
              >
                <option value="AI Camera">AI Camera</option>
                <option value="Thermal Camera">Thermal Camera</option>
                <option value="Ultrasonic Sensor">Ultrasonic Sensor</option>
                <option value="Gas/VOC Sensor">Gas/VOC Sensor</option>
                <option value="Weight Cell">Weight Cell</option>
              </select>
            </div>
          </div>
          <div>
            <label className="text-xs font-semibold text-[var(--ink-secondary)]">Display Name</label>
            <input
              required
              value={dName}
              onChange={(e) => setDName(e.target.value)}
              placeholder="e.g., West Gate Optical Conveyor Cam"
              className="mt-1 h-9.5 w-full rounded-xl border border-[var(--border-strong)] bg-[var(--surface-elevated)] px-3 text-xs"
            />
          </div>
          <div>
            <label className="text-xs font-semibold text-[var(--ink-secondary)]">Assigned Zone</label>
            <select
              value={dZone}
              onChange={(e) => setDZone(e.target.value)}
              className="mt-1 h-9.5 w-full rounded-xl border border-[var(--border-strong)] bg-[var(--surface-elevated)] px-2.5 text-xs"
            >
              {zones.map((z) => (
                <option key={z.id} value={z.id}>{z.code} · {z.name}</option>
              ))}
            </select>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="secondary" size="sm" onClick={() => setDeviceModal(false)}>Cancel</Button>
            <Button type="submit" size="sm">Add Device</Button>
          </div>
        </form>
      </Modal>
    </AppShell>
  );
}
