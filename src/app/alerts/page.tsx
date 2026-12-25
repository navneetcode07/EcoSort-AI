"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  Bell,
  Search,
  CheckCircle2,
  UserPlus,
  Plus,
  MapPin,
  MessageSquarePlus,
  RotateCcw,
  AlertOctagon,
  Clock,
  ShieldAlert,
} from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import {
  Card,
  PageHeader,
  Button,
  SeverityBadge,
  AlertStatusBadge,
  EmptyState,
  Modal,
} from "@/components/ui";
import { useApp } from "@/context/AppContext";
import { FIELD_CREW, ROLE_META } from "@/lib/constants";
import type { AlertItem, AlertSeverity, AlertStatus, AlertType } from "@/lib/types";
import { cn, formatRelativeTime } from "@/lib/utils";

const ALERT_TYPES: AlertType[] = [
  "Overflowing Bin",
  "Hazardous Spike",
  "Camera Offline",
  "Contamination Warning",
  "Sensor Anomaly",
  "Thermal Risk",
];

export default function AlertsPage() {
  const {
    alerts,
    zones,
    devices,
    activeZoneId,
    session,
    updateAlertStatus,
    assignAlert,
    addAlertNote,
    createAlert,
  } = useApp();

  const [statusTab, setStatusTab] = useState<"open" | AlertStatus>("open");
  const [severityFilter, setSeverityFilter] = useState<"All" | AlertSeverity>("All");
  const [search, setSearch] = useState("");
  const [noteTarget, setNoteTarget] = useState<AlertItem | null>(null);
  const [noteText, setNoteText] = useState("");
  const [simModalOpen, setSimModalOpen] = useState(false);

  // Simulation form
  const [simType, setSimType] = useState<AlertType>("Contamination Warning");
  const [simSeverity, setSimSeverity] = useState<AlertSeverity>("High");
  const [simZoneId, setSimZoneId] = useState<string>(zones[0]?.id ?? "zone-harbor-market");
  const [simTitle, setSimTitle] = useState("Spike in plastic film contamination");
  const [simDesc, setSimDesc] = useState(
    "EcoNet detected 19.4% flexible LDPE film entering organic tipping bay."
  );

  const canResolve = session ? ROLE_META[session.role].canResolveAlerts : false;

  const scoped = useMemo(
    () =>
      alerts.filter(
        (a) => activeZoneId === "all" || a.zoneId === activeZoneId
      ),
    [alerts, activeZoneId]
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return scoped.filter((a) => {
      if (statusTab === "open" && a.status === "Resolved") return false;
      if (statusTab !== "open" && a.status !== statusTab) return false;
      if (severityFilter !== "All" && a.severity !== severityFilter) return false;
      if (
        q &&
        !`${a.id} ${a.title} ${a.description} ${a.zoneName} ${a.type} ${a.assignedTo ?? ""}`
          .toLowerCase()
          .includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [scoped, statusTab, severityFilter, search]);

  const counts = useMemo(
    () => ({
      critical: scoped.filter((a) => a.severity === "Critical" && a.status !== "Resolved").length,
      unassigned: scoped.filter((a) => !a.assignedTo && a.status !== "Resolved").length,
      inProgress: scoped.filter((a) => a.status === "Acknowledged" || a.status === "Assigned").length,
      resolved: scoped.filter((a) => a.status === "Resolved").length,
    }),
    [scoped]
  );

  function handleCreateSimulated(e: React.FormEvent) {
    e.preventDefault();
    const dev = devices.find((d) => d.zoneId === simZoneId)?.id ?? "CAM-SYS-01";
    createAlert({
      type: simType,
      severity: simSeverity,
      title: simTitle,
      description: simDesc,
      zoneId: simZoneId,
      deviceId: dev,
      metricValue: "Simulated breach",
      thresholdValue: "Policy rule",
    });
    setSimModalOpen(false);
  }

  return (
    <AppShell>
      <PageHeader
        eyebrow="Stage 19 · Incident Triage & SLA Response"
        title="Smart Alerts Center"
        description="Monitor overflowing bins, hazardous spikes, camera outages, and contamination warnings with full acknowledge, assign, note, and resolve controls."
        actions={
          <Button size="sm" onClick={() => setSimModalOpen(true)}>
            <Plus className="h-3.5 w-3.5" />
            Simulate Alert
          </Button>
        }
      />

      {/* Summary Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-5">
        <Card className="p-4 flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-red-50 text-red-600 dark:bg-red-950/60 dark:text-red-300">
            <AlertOctagon className="h-5 w-5" />
          </div>
          <div>
            <div className="text-[11px] text-[var(--ink-muted)]">Critical Open</div>
            <div className="text-xl font-bold tabular-nums text-[var(--ink)]">{counts.critical}</div>
          </div>
        </Card>
        <Card className="p-4 flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-50 text-amber-600 dark:bg-amber-950/60 dark:text-amber-300">
            <UserPlus className="h-5 w-5" />
          </div>
          <div>
            <div className="text-[11px] text-[var(--ink-muted)]">Unassigned</div>
            <div className="text-xl font-bold tabular-nums text-[var(--ink)]">{counts.unassigned}</div>
          </div>
        </Card>
        <Card className="p-4 flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-sky-50 text-sky-600 dark:bg-sky-950/60 dark:text-sky-300">
            <Clock className="h-5 w-5" />
          </div>
          <div>
            <div className="text-[11px] text-[var(--ink-muted)]">In Progress</div>
            <div className="text-xl font-bold tabular-nums text-[var(--ink)]">{counts.inProgress}</div>
          </div>
        </Card>
        <Card className="p-4 flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600 dark:bg-emerald-950/60 dark:text-emerald-300">
            <CheckCircle2 className="h-5 w-5" />
          </div>
          <div>
            <div className="text-[11px] text-[var(--ink-muted)]">Resolved Today</div>
            <div className="text-xl font-bold tabular-nums text-[var(--ink)]">{counts.resolved}</div>
          </div>
        </Card>
      </div>

      {/* Filters */}
      <Card className="p-4 mb-5 space-y-3">
        <div className="flex flex-col lg:flex-row lg:items-center gap-3 justify-between">
          <div className="flex flex-wrap gap-1.5">
            {(
              [
                { key: "open", label: "All Open" },
                { key: "Active", label: "Active" },
                { key: "Acknowledged", label: "Acknowledged" },
                { key: "Assigned", label: "Assigned" },
                { key: "Resolved", label: "Resolved" },
              ] as const
            ).map((t) => (
              <button
                key={t.key}
                onClick={() => setStatusTab(t.key)}
                className={cn(
                  "rounded-lg border px-3 py-1.5 text-xs font-semibold cursor-pointer transition-colors",
                  statusTab === t.key
                    ? "border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]"
                    : "border-[var(--border)] bg-[var(--surface)] text-[var(--ink-secondary)] hover:bg-[var(--surface-muted)]"
                )}
              >
                {t.label}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-[var(--ink-muted)]" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search alerts…"
                className="h-8.5 w-52 rounded-lg border border-[var(--border-strong)] bg-[var(--surface-elevated)] pl-8 pr-3 text-xs outline-none focus:border-[var(--accent)]"
              />
            </div>
            <select
              value={severityFilter}
              onChange={(e) => setSeverityFilter(e.target.value as "All" | AlertSeverity)}
              className="h-8.5 rounded-lg border border-[var(--border-strong)] bg-[var(--surface-elevated)] px-2.5 text-xs font-semibold"
            >
              <option value="All">All Severities</option>
              <option value="Critical">Critical</option>
              <option value="High">High</option>
              <option value="Medium">Medium</option>
              <option value="Low">Low</option>
            </select>
          </div>
        </div>
      </Card>

      {/* Alert List */}
      {filtered.length === 0 ? (
        <EmptyState
          icon={<Bell className="h-5 w-5" />}
          title="No alerts in this queue"
          description="Try switching status tabs or clearing your severity filter."
        />
      ) : (
        <div className="space-y-3">
          {filtered.map((alert) => (
            <Card
              key={alert.id}
              className={cn(
                "p-4 sm:p-5 space-y-3 transition-colors",
                alert.severity === "Critical" && alert.status !== "Resolved"
                  ? "border-red-300 dark:border-red-900/70"
                  : ""
              )}
            >
              <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-3">
                <div className="space-y-1.5 min-w-0 flex-1">
                  <div className="flex items-center flex-wrap gap-2">
                    <SeverityBadge severity={alert.severity} />
                    <AlertStatusBadge status={alert.status} />
                    <span className="rounded-md bg-[var(--surface-muted)] px-2 py-0.5 text-[10px] font-semibold text-[var(--ink-secondary)]">
                      {alert.type}
                    </span>
                    <span className="font-mono text-[10px] text-[var(--ink-muted)]">
                      {alert.id} · {alert.deviceId} · {formatRelativeTime(alert.createdAt)}
                    </span>
                  </div>
                  <h3 className="text-sm font-bold text-[var(--ink)]">{alert.title}</h3>
                  <p className="text-xs text-[var(--ink-muted)] leading-relaxed max-w-3xl">
                    {alert.description}
                  </p>
                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1 pt-1 text-[11px] text-[var(--ink-secondary)]">
                    <Link
                      href={`/map?zone=${alert.zoneId}`}
                      className="inline-flex items-center gap-1 font-medium text-[var(--accent)] hover:underline"
                    >
                      <MapPin className="h-3 w-3" />
                      {alert.zoneName}
                    </Link>
                    <span>
                      Reading: <strong className="font-mono">{alert.metricValue}</strong> (rule:{" "}
                      {alert.thresholdValue})
                    </span>
                    {alert.assignedTo ? (
                      <span>
                        Assigned: <strong>{alert.assignedTo}</strong>
                      </span>
                    ) : (
                      <span className="text-amber-600 dark:text-amber-400 font-medium">
                        Unassigned
                      </span>
                    )}
                  </div>
                </div>

                {/* Controls */}
                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <select
                    disabled={!canResolve}
                    value={alert.assignedTo ?? ""}
                    onChange={(e) => {
                      if (e.target.value) assignAlert(alert.id, e.target.value);
                    }}
                    aria-label="Assign crew"
                    className="h-8 rounded-lg border border-[var(--border-strong)] bg-[var(--surface-elevated)] px-2 text-[11px] font-medium disabled:opacity-50"
                  >
                    <option value="">Assign crew…</option>
                    {FIELD_CREW.map((c) => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>

                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => {
                      setNoteTarget(alert);
                      setNoteText("");
                    }}
                  >
                    <MessageSquarePlus className="h-3.5 w-3.5" />
                    Note ({alert.notes.length})
                  </Button>

                  {alert.status === "Active" ? (
                    <Button
                      variant="subtle"
                      size="sm"
                      disabled={!canResolve}
                      onClick={() => updateAlertStatus(alert.id, "Acknowledged")}
                    >
                      Acknowledge
                    </Button>
                  ) : null}

                  {alert.status !== "Resolved" ? (
                    <Button
                      size="sm"
                      disabled={!canResolve}
                      onClick={() => updateAlertStatus(alert.id, "Resolved")}
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      Resolve
                    </Button>
                  ) : (
                    <Button
                      variant="secondary"
                      size="sm"
                      disabled={!canResolve}
                      onClick={() => updateAlertStatus(alert.id, "Active")}
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
                      Reopen
                    </Button>
                  )}
                </div>
              </div>

              {alert.notes.length > 0 ? (
                <div className="border-t border-[var(--border)] pt-2.5 space-y-1.5">
                  {alert.notes.map((n) => (
                    <div
                      key={n.id}
                      className="rounded-lg bg-[var(--surface-muted)]/60 px-3 py-1.5 text-[11px] flex flex-wrap justify-between gap-2"
                    >
                      <span>
                        <strong className="text-[var(--ink)]">{n.author}:</strong>{" "}
                        <span className="text-[var(--ink-secondary)]">{n.text}</span>
                      </span>
                      <span className="font-mono text-[10px] text-[var(--ink-muted)]">
                        {formatRelativeTime(n.createdAt)}
                      </span>
                    </div>
                  ))}
                </div>
              ) : null}
            </Card>
          ))}
        </div>
      )}

      {/* Note Modal */}
      <Modal
        open={Boolean(noteTarget)}
        onClose={() => setNoteTarget(null)}
        title={`Add note · ${noteTarget?.id ?? ""}`}
        subtitle={noteTarget?.title}
      >
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (noteTarget && noteText.trim()) {
              addAlertNote(noteTarget.id, noteText);
              setNoteTarget(null);
            }
          }}
          className="space-y-3"
        >
          <textarea
            rows={3}
            required
            value={noteText}
            onChange={(e) => setNoteText(e.target.value)}
            placeholder="Record inspection findings, dispatch actions, or sensor notes…"
            className="w-full rounded-xl border border-[var(--border-strong)] bg-[var(--surface-elevated)] p-3 text-sm outline-none focus:border-[var(--accent)]"
          />
          <div className="flex justify-end gap-2">
            <Button variant="secondary" size="sm" onClick={() => setNoteTarget(null)}>
              Cancel
            </Button>
            <Button type="submit" size="sm">
              Save Note
            </Button>
          </div>
        </form>
      </Modal>

      {/* Simulate Alert Modal */}
      <Modal
        open={simModalOpen}
        onClose={() => setSimModalOpen(false)}
        title="Trigger Simulated Smart Alert"
        subtitle="Test live triage badges, map alerts, and escalation workflows."
      >
        <form onSubmit={handleCreateSimulated} className="space-y-3.5">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-semibold text-[var(--ink-secondary)]">Alert Type</label>
              <select
                value={simType}
                onChange={(e) => setSimType(e.target.value as AlertType)}
                className="mt-1 h-9.5 w-full rounded-xl border border-[var(--border-strong)] bg-[var(--surface-elevated)] px-2.5 text-xs"
              >
                {ALERT_TYPES.map((t) => (
                  <option key={t} value={t}>{t}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="text-xs font-semibold text-[var(--ink-secondary)]">Severity</label>
              <select
                value={simSeverity}
                onChange={(e) => setSimSeverity(e.target.value as AlertSeverity)}
                className="mt-1 h-9.5 w-full rounded-xl border border-[var(--border-strong)] bg-[var(--surface-elevated)] px-2.5 text-xs"
              >
                <option value="Critical">Critical</option>
                <option value="High">High</option>
                <option value="Medium">Medium</option>
                <option value="Low">Low</option>
              </select>
            </div>
          </div>
          <div>
            <label className="text-xs font-semibold text-[var(--ink-secondary)]">Zone</label>
            <select
              value={simZoneId}
              onChange={(e) => setSimZoneId(e.target.value)}
              className="mt-1 h-9.5 w-full rounded-xl border border-[var(--border-strong)] bg-[var(--surface-elevated)] px-2.5 text-xs"
            >
              {zones.map((z) => (
                <option key={z.id} value={z.id}>{z.code} · {z.name}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="text-xs font-semibold text-[var(--ink-secondary)]">Alert Title</label>
            <input
              required
              value={simTitle}
              onChange={(e) => setSimTitle(e.target.value)}
              className="mt-1 h-9.5 w-full rounded-xl border border-[var(--border-strong)] bg-[var(--surface-elevated)] px-3 text-xs"
            />
          </div>
          <div>
            <label className="text-xs font-semibold text-[var(--ink-secondary)]">Description</label>
            <textarea
              rows={2}
              required
              value={simDesc}
              onChange={(e) => setSimDesc(e.target.value)}
              className="mt-1 w-full rounded-xl border border-[var(--border-strong)] bg-[var(--surface-elevated)] p-2.5 text-xs"
            />
          </div>
          <div className="flex justify-end gap-2 pt-1">
            <Button variant="secondary" size="sm" onClick={() => setSimModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" size="sm" variant="danger">
              <ShieldAlert className="h-3.5 w-3.5" />
              Trigger Alert
            </Button>
          </div>
        </form>
      </Modal>
    </AppShell>
  );
}
