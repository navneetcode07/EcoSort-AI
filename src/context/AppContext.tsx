"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import {
  INITIAL_ALERTS,
  INITIAL_AUDIT_LOGS,
  INITIAL_DETECTIONS,
  INITIAL_DEVICES,
  INITIAL_DISPATCHES,
  INITIAL_IOT_SENSORS,
  INITIAL_RECOMMENDATIONS,
  INITIAL_THRESHOLDS,
  INITIAL_ZONES,
} from "@/lib/mock-data";
import { ROLE_META } from "@/lib/constants";
import type {
  AlertItem,
  AlertSeverity,
  AlertStatus,
  AlertType,
  AuditLogEntry,
  CameraDevice,
  DetectionItem,
  DeviceStatus,
  FleetDispatch,
  IoTSensorReading,
  Recommendation,
  RecoverySuggestion,
  SystemThresholds,
  UserRole,
  UserSession,
  WasteCategory,
  Zone,
  ZoneStatus,
} from "@/lib/types";

export interface ToastItem {
  id: string;
  title: string;
  description?: string;
  variant: "success" | "info" | "warning" | "error";
}

interface PersistedState {
  session: UserSession | null;
  theme: "light" | "dark";
  activeZoneId: string;
  zones: Zone[];
  detections: DetectionItem[];
  alerts: AlertItem[];
  devices: CameraDevice[];
  thresholds: SystemThresholds;
  dispatches: FleetDispatch[];
  recommendations: Recommendation[];
  auditLogs: AuditLogEntry[];
}

const STORAGE_KEY = "ecosort_ai_state_v1";

interface AppContextValue {
  hydrated: boolean;
  session: UserSession | null;
  theme: "light" | "dark";
  activeZoneId: string;
  activeZone: Zone | null;
  zones: Zone[];
  detections: DetectionItem[];
  sensors: IoTSensorReading[];
  alerts: AlertItem[];
  devices: CameraDevice[];
  thresholds: SystemThresholds;
  dispatches: FleetDispatch[];
  recommendations: Recommendation[];
  auditLogs: AuditLogEntry[];
  toasts: ToastItem[];
  sidebarOpen: boolean;
  setSidebarOpen: (open: boolean) => void;
  setTheme: (theme: "light" | "dark") => void;
  toggleTheme: () => void;
  setSession: (session: UserSession | null) => void;
  signOut: () => void;
  switchRoleDemo: (role: UserRole) => void;
  setActiveZoneId: (zoneId: string) => void;
  // Mutations
  addDetections: (items: DetectionItem[], sourceLabel?: string) => void;
  updateDetection: (id: string, patch: Partial<DetectionItem>) => void;
  overrideClassification: (
    id: string,
    category: WasteCategory,
    recoverySuggestion: RecoverySuggestion
  ) => void;
  toggleVerifyDetection: (id: string) => void;
  flagDetectionDispatch: (id: string) => void;
  // Alerts
  updateAlertStatus: (id: string, status: AlertStatus) => void;
  assignAlert: (id: string, assignee: string) => void;
  addAlertNote: (id: string, text: string) => void;
  createAlert: (input: {
    type: AlertType;
    severity: AlertSeverity;
    title: string;
    description: string;
    zoneId: string;
    deviceId: string;
    metricValue: string;
    thresholdValue: string;
  }) => void;
  // Zones & Devices
  addZone: (zone: Omit<Zone, "id" | "updatedAt" | "activeAlerts">) => void;
  updateZoneStatus: (zoneId: string, status: ZoneStatus) => void;
  updateDeviceStatus: (deviceId: string, status: DeviceStatus) => void;
  addDevice: (device: Omit<CameraDevice, "lastHeartbeat" | "uptimePercent" | "dailyScans">) => void;
  // Thresholds
  updateThresholds: (patch: Partial<SystemThresholds>) => void;
  // Dispatch
  dispatchTruck: (zoneId: string, targetLabel: string, priority?: "Standard" | "Urgent") => void;
  // Recommendations
  updateRecommendationStatus: (id: string, status: Recommendation["status"]) => void;
  // Sensors sim tick
  simulateSensorSpike: (sensorId: string) => void;
  // Reset demo data
  resetDemoData: () => void;
  // Toasts
  pushToast: (toast: Omit<ToastItem, "id">) => void;
  dismissToast: (id: string) => void;
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [hydrated, setHydrated] = useState(false);
  const [session, setSessionState] = useState<UserSession | null>(null);
  const [theme, setThemeState] = useState<"light" | "dark">("light");
  const [activeZoneId, setActiveZoneIdState] = useState<string>("all");
  const [zones, setZones] = useState<Zone[]>(INITIAL_ZONES);
  const [detections, setDetections] = useState<DetectionItem[]>(INITIAL_DETECTIONS);
  const [sensors, setSensors] = useState<IoTSensorReading[]>(INITIAL_IOT_SENSORS);
  const [alerts, setAlerts] = useState<AlertItem[]>(INITIAL_ALERTS);
  const [devices, setDevices] = useState<CameraDevice[]>(INITIAL_DEVICES);
  const [thresholds, setThresholds] = useState<SystemThresholds>(INITIAL_THRESHOLDS);
  const [dispatches, setDispatches] = useState<FleetDispatch[]>(INITIAL_DISPATCHES);
  const [recommendations, setRecommendations] = useState<Recommendation[]>(INITIAL_RECOMMENDATIONS);
  const [auditLogs, setAuditLogs] = useState<AuditLogEntry[]>(INITIAL_AUDIT_LOGS);
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const pushToast = useCallback((toast: Omit<ToastItem, "id">) => {
    const id = `tst-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev.slice(-3), { ...toast, id }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4200);
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  // Hydrate from localStorage safely
  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<PersistedState>;
        if (parsed.session !== undefined) setSessionState(parsed.session);
        if (parsed.theme === "dark" || parsed.theme === "light") setThemeState(parsed.theme);
        if (parsed.activeZoneId) setActiveZoneIdState(parsed.activeZoneId);
        if (parsed.zones?.length) setZones(parsed.zones);
        if (parsed.detections?.length) setDetections(parsed.detections);
        if (parsed.alerts?.length) setAlerts(parsed.alerts);
        if (parsed.devices?.length) setDevices(parsed.devices);
        if (parsed.thresholds) setThresholds({ ...INITIAL_THRESHOLDS, ...parsed.thresholds });
        if (parsed.dispatches?.length) setDispatches(parsed.dispatches);
        if (parsed.recommendations?.length) setRecommendations(parsed.recommendations);
        if (parsed.auditLogs?.length) setAuditLogs(parsed.auditLogs);
      }
    } catch {
      // Ignore corrupt storage
    } finally {
      setHydrated(true);
    }
  }, []);

  // Persist changes
  useEffect(() => {
    if (!hydrated) return;
    try {
      const payload: PersistedState = {
        session,
        theme,
        activeZoneId,
        zones,
        detections,
        alerts,
        devices,
        thresholds,
        dispatches,
        recommendations,
        auditLogs,
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // Quota exceeded or unavailable
    }
  }, [
    hydrated,
    session,
    theme,
    activeZoneId,
    zones,
    detections,
    alerts,
    devices,
    thresholds,
    dispatches,
    recommendations,
    auditLogs,
  ]);

  // Apply dark mode class to <html>
  useEffect(() => {
    const root = document.documentElement;
    if (theme === "dark") {
      root.classList.add("dark");
    } else {
      root.classList.remove("dark");
    }
  }, [theme]);

  // Subtle live IoT sensor heartbeat jitter (non-blocking)
  useEffect(() => {
    const interval = setInterval(() => {
      setSensors((prev) =>
        prev.map((s) => {
          const delta = Math.random() > 0.7 ? (Math.random() > 0.35 ? 1 : 0) : 0;
          const nextFill = Math.min(99, Math.max(20, s.fillPercent + delta));
          const tempJitter = Math.round((s.temperatureC + (Math.random() - 0.5) * 0.2) * 10) / 10;
          return {
            ...s,
            fillPercent: nextFill,
            temperatureC: tempJitter,
            lastPing: new Date().toISOString(),
            trend: delta ? [...s.trend.slice(-6), nextFill] : s.trend,
          };
        })
      );
    }, 6500);
    return () => clearInterval(interval);
  }, []);

  const appendAudit = useCallback(
    (action: string, target: string, details: string) => {
      const entry: AuditLogEntry = {
        id: `aud-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
        timestamp: new Date().toISOString(),
        actor: session?.name ?? "System",
        role: session?.role ?? "admin",
        action,
        target,
        details,
      };
      setAuditLogs((prev) => [entry, ...prev].slice(0, 60));
    },
    [session]
  );

  const setTheme = useCallback((t: "light" | "dark") => setThemeState(t), []);
  const toggleTheme = useCallback(
    () => setThemeState((t) => (t === "light" ? "dark" : "light")),
    []
  );

  const setSession = useCallback((next: UserSession | null) => {
    setSessionState(next);
  }, []);

  const signOut = useCallback(() => {
    setSessionState(null);
    pushToast({ title: "Signed out", description: "Your municipal session has ended.", variant: "info" });
  }, [pushToast]);

  const switchRoleDemo = useCallback(
    (role: UserRole) => {
      const roleInfo = ROLE_META[role];
      const names: Record<UserRole, { name: string; email: string; title: string; initials: string }> = {
        admin: {
          name: "Elena Vance",
          email: "admin@ecosort.gov",
          title: "Director of Smart Sanitation",
          initials: "EV",
        },
        operator: {
          name: "Marcus Thorne",
          email: "operator@ecosort.gov",
          title: "Lead Sorting & Dispatch Operator",
          initials: "MT",
        },
        analyst: {
          name: "Dr. Aria Lin",
          email: "analyst@ecosort.gov",
          title: "Circular Economy Analyst",
          initials: "AL",
        },
      };
      const meta = names[role];
      setSessionState({
        id: `usr-${role}`,
        email: meta.email,
        name: meta.name,
        role,
        title: meta.title,
        department: "MetroVerde Smart Sanitation",
        avatarInitials: meta.initials,
        signedInAt: new Date().toISOString(),
      });
      pushToast({
        title: `Switched view to ${roleInfo.label}`,
        description: "Navigation and controls updated for this role.",
        variant: "info",
      });
    },
    [pushToast]
  );

  const setActiveZoneId = useCallback((zoneId: string) => {
    setActiveZoneIdState(zoneId);
  }, []);

  const addDetections = useCallback(
    (items: DetectionItem[], sourceLabel = "AI Studio Scan") => {
      setDetections((prev) => [...items, ...prev]);
      appendAudit(
        "Scan Saved to Ledger",
        sourceLabel,
        `Recorded ${items.length} detection groups (${items.reduce((a, i) => a + i.count, 0)} items).`
      );
      pushToast({
        title: "Saved to City Ledger",
        description: `${items.length} detection records added to Inspector & Analytics.`,
        variant: "success",
      });
    },
    [appendAudit, pushToast]
  );

  const updateDetection = useCallback(
    (id: string, patch: Partial<DetectionItem>) => {
      setDetections((prev) => prev.map((d) => (d.id === id ? { ...d, ...patch } : d)));
    },
    []
  );

  const overrideClassification = useCallback(
    (id: string, category: WasteCategory, recoverySuggestion: RecoverySuggestion) => {
      const actor = session?.name ?? "Operator";
      setDetections((prev) =>
        prev.map((d) =>
          d.id === id
            ? { ...d, category, recoverySuggestion, verified: true, overriddenBy: actor }
            : d
        )
      );
      appendAudit(
        "Classification Overridden",
        id,
        `Updated to ${category} → ${recoverySuggestion} by ${actor}.`
      );
      pushToast({
        title: "Classification updated",
        description: `Overridden to ${category} (${recoverySuggestion}).`,
        variant: "success",
      });
    },
    [session, appendAudit, pushToast]
  );

  const toggleVerifyDetection = useCallback(
    (id: string) => {
      setDetections((prev) =>
        prev.map((d) => (d.id === id ? { ...d, verified: !d.verified } : d))
      );
    },
    []
  );

  const flagDetectionDispatch = useCallback(
    (id: string) => {
      setDetections((prev) =>
        prev.map((d) =>
          d.id === id ? { ...d, dispatchFlagged: !d.dispatchFlagged } : d
        )
      );
      pushToast({
        title: "Salvage pickup toggled",
        description: "Updated reuse dispatch queue for this item.",
        variant: "info",
      });
    },
    [pushToast]
  );

  const updateAlertStatus = useCallback(
    (id: string, status: AlertStatus) => {
      setAlerts((prev) =>
        prev.map((a) =>
          a.id === id ? { ...a, status, updatedAt: new Date().toISOString() } : a
        )
      );
      appendAudit("Alert Status Changed", id, `Marked as ${status}.`);
      pushToast({
        title: `Alert ${status}`,
        description: `${id} status updated.`,
        variant: status === "Resolved" ? "success" : "info",
      });
    },
    [appendAudit, pushToast]
  );

  const assignAlert = useCallback(
    (id: string, assignee: string) => {
      setAlerts((prev) =>
        prev.map((a) =>
          a.id === id
            ? {
                ...a,
                assignedTo: assignee,
                status: a.status === "Active" ? "Assigned" : a.status,
                updatedAt: new Date().toISOString(),
              }
            : a
        )
      );
      appendAudit("Alert Assigned", id, `Assigned to ${assignee}.`);
      pushToast({
        title: "Crew assigned",
        description: `${id} assigned to ${assignee}.`,
        variant: "success",
      });
    },
    [appendAudit, pushToast]
  );

  const addAlertNote = useCallback(
    (id: string, text: string) => {
      if (!text.trim()) return;
      const author = session?.name ?? "Operator";
      setAlerts((prev) =>
        prev.map((a) =>
          a.id === id
            ? {
                ...a,
                updatedAt: new Date().toISOString(),
                notes: [
                  ...a.notes,
                  {
                    id: `n-${Date.now()}`,
                    author,
                    text: text.trim(),
                    createdAt: new Date().toISOString(),
                  },
                ],
              }
            : a
        )
      );
      pushToast({ title: "Note added", variant: "success" });
    },
    [session, pushToast]
  );

  const createAlert = useCallback(
    (input: {
      type: AlertType;
      severity: AlertSeverity;
      title: string;
      description: string;
      zoneId: string;
      deviceId: string;
      metricValue: string;
      thresholdValue: string;
    }) => {
      const zone = zones.find((z) => z.id === input.zoneId);
      const id = `ALT-${Math.floor(2100 + Math.random() * 800)}`;
      const now = new Date().toISOString();
      const newAlert: AlertItem = {
        id,
        ...input,
        status: "Active",
        zoneName: zone?.name ?? "City Network",
        createdAt: now,
        updatedAt: now,
        assignedTo: null,
        notes: [],
      };
      setAlerts((prev) => [newAlert, ...prev]);
      appendAudit("Alert Triggered", id, input.title);
      pushToast({
        title: `${input.severity} Alert Created`,
        description: input.title,
        variant: input.severity === "Critical" ? "error" : "warning",
      });
    },
    [zones, appendAudit, pushToast]
  );

  const addZone = useCallback(
    (zone: Omit<Zone, "id" | "updatedAt" | "activeAlerts">) => {
      const id = `zone-${Date.now()}`;
      setZones((prev) => [
        ...prev,
        {
          ...zone,
          id,
          activeAlerts: 0,
          updatedAt: new Date().toISOString(),
        },
      ]);
      appendAudit("Zone Added", zone.code, `${zone.name} (${zone.type})`);
      pushToast({ title: "Zone registered", description: zone.name, variant: "success" });
    },
    [appendAudit, pushToast]
  );

  const updateZoneStatus = useCallback(
    (zoneId: string, status: ZoneStatus) => {
      setZones((prev) =>
        prev.map((z) =>
          z.id === zoneId
            ? { ...z, status, updatedAt: new Date().toISOString() }
            : z
        )
      );
      appendAudit("Zone Status Updated", zoneId, `Set to ${status}.`);
      pushToast({ title: "Zone updated", description: `Status set to ${status}.`, variant: "info" });
    },
    [appendAudit, pushToast]
  );

  const updateDeviceStatus = useCallback(
    (deviceId: string, status: DeviceStatus) => {
      setDevices((prev) =>
        prev.map((d) =>
          d.id === deviceId
            ? {
                ...d,
                status,
                fps: status === "Offline" ? 0 : status === "Degraded" ? 12 : d.kind === "AI Camera" ? 24 : 1,
                lastHeartbeat: new Date().toISOString(),
              }
            : d
        )
      );
      appendAudit("Device Status Updated", deviceId, `Switched device to ${status}.`);
      pushToast({ title: `Device ${status}`, description: deviceId, variant: status === "Offline" ? "warning" : "success" });
    },
    [appendAudit, pushToast]
  );

  const addDevice = useCallback(
    (device: Omit<CameraDevice, "lastHeartbeat" | "uptimePercent" | "dailyScans">) => {
      setDevices((prev) => [
        {
          ...device,
          lastHeartbeat: new Date().toISOString(),
          uptimePercent: 100,
          dailyScans: 0,
        },
        ...prev,
      ]);
      appendAudit("Device Provisioned", device.id, `${device.name} (${device.kind})`);
      pushToast({ title: "Device added", description: device.name, variant: "success" });
    },
    [appendAudit, pushToast]
  );

  const updateThresholds = useCallback(
    (patch: Partial<SystemThresholds>) => {
      setThresholds((prev) => ({ ...prev, ...patch }));
      appendAudit("AI Thresholds Updated", "Global Rules", Object.keys(patch).join(", "));
      pushToast({ title: "Thresholds saved", description: "Rules applied city-wide.", variant: "success" });
    },
    [appendAudit, pushToast]
  );

  const dispatchTruck = useCallback(
    (zoneId: string, targetLabel: string, priority: "Standard" | "Urgent" = "Urgent") => {
      const targetZone = zones.find((z) => z.id === zoneId);
      const depotZone = zones.find((z) => z.id === "zone-central-mrf") ?? zones[0];
      const newDispatch: FleetDispatch = {
        id: `dsp-${Date.now()}`,
        truckId: `EV-TRK-${Math.floor(10 + Math.random() * 89)}`,
        driverName: priority === "Urgent" ? "K. Chen" : "S. Morales",
        zoneId,
        targetLabel,
        status: "En Route",
        etaMinutes: Math.floor(6 + Math.random() * 14),
        dispatchedAt: new Date().toISOString(),
        fromCoords: depotZone.coordinates,
        toCoords: targetZone?.coordinates ?? { x: 470, y: 275 },
        priority,
      };
      setDispatches((prev) => [newDispatch, ...prev]);
      appendAudit("Fleet Dispatched", targetLabel, `${newDispatch.truckId} (${priority}) ETA ${newDispatch.etaMinutes}m`);
      pushToast({
        title: `${newDispatch.truckId} dispatched`,
        description: `En route to ${targetLabel} · ETA ${newDispatch.etaMinutes} min.`,
        variant: "success",
      });
    },
    [zones, appendAudit, pushToast]
  );

  const updateRecommendationStatus = useCallback(
    (id: string, status: Recommendation["status"]) => {
      setRecommendations((prev) =>
        prev.map((r) => (r.id === id ? { ...r, status } : r))
      );
      appendAudit("Recommendation Updated", id, `Status set to ${status}.`);
      pushToast({ title: `Recommendation ${status}`, variant: "success" });
    },
    [appendAudit, pushToast]
  );

  const simulateSensorSpike = useCallback(
    (sensorId: string) => {
      const sensor = sensors.find((s) => s.id === sensorId);
      if (!sensor) return;
      setSensors((prev) =>
        prev.map((s) =>
          s.id === sensorId
            ? {
                ...s,
                fillPercent: Math.min(99, s.fillPercent + 16),
                vocPpm: s.vocPpm + 185,
                temperatureC: Math.round((s.temperatureC + 6.5) * 10) / 10,
                trend: [...s.trend.slice(-6), Math.min(99, s.fillPercent + 16)],
                lastPing: new Date().toISOString(),
              }
            : s
        )
      );
      createAlert({
        type: sensor.vocPpm + 185 > 300 ? "Hazardous Spike" : "Overflowing Bin",
        severity: "Critical",
        title: `Sensor anomaly on ${sensor.binCode}`,
        description: `Simulated telemetry spike: VOC jumped to ${sensor.vocPpm + 185} ppm and fill reached ${Math.min(99, sensor.fillPercent + 16)}%.`,
        zoneId: sensor.zoneId,
        deviceId: sensor.binCode,
        metricValue: `${Math.min(99, sensor.fillPercent + 16)}% · ${sensor.vocPpm + 185} ppm`,
        thresholdValue: `${thresholds.criticalOverflowPercent}% · 300 ppm`,
      });
    },
    [sensors, createAlert, thresholds.criticalOverflowPercent]
  );

  const resetDemoData = useCallback(() => {
    setZones(INITIAL_ZONES);
    setDetections(INITIAL_DETECTIONS);
    setSensors(INITIAL_IOT_SENSORS);
    setAlerts(INITIAL_ALERTS);
    setDevices(INITIAL_DEVICES);
    setThresholds(INITIAL_THRESHOLDS);
    setDispatches(INITIAL_DISPATCHES);
    setRecommendations(INITIAL_RECOMMENDATIONS);
    setAuditLogs(INITIAL_AUDIT_LOGS);
    setActiveZoneIdState("all");
    pushToast({ title: "Demo data restored", description: "Reset all modules to initial city snapshot.", variant: "info" });
  }, [pushToast]);

  const activeZone = useMemo(
    () => (activeZoneId === "all" ? null : zones.find((z) => z.id === activeZoneId) ?? null),
    [activeZoneId, zones]
  );

  const value = useMemo<AppContextValue>(
    () => ({
      hydrated,
      session,
      theme,
      activeZoneId,
      activeZone,
      zones,
      detections,
      sensors,
      alerts,
      devices,
      thresholds,
      dispatches,
      recommendations,
      auditLogs,
      toasts,
      sidebarOpen,
      setSidebarOpen,
      setTheme,
      toggleTheme,
      setSession,
      signOut,
      switchRoleDemo,
      setActiveZoneId,
      addDetections,
      updateDetection,
      overrideClassification,
      toggleVerifyDetection,
      flagDetectionDispatch,
      updateAlertStatus,
      assignAlert,
      addAlertNote,
      createAlert,
      addZone,
      updateZoneStatus,
      updateDeviceStatus,
      addDevice,
      updateThresholds,
      dispatchTruck,
      updateRecommendationStatus,
      simulateSensorSpike,
      resetDemoData,
      pushToast,
      dismissToast,
    }),
    [
      hydrated,
      session,
      theme,
      activeZoneId,
      activeZone,
      zones,
      detections,
      sensors,
      alerts,
      devices,
      thresholds,
      dispatches,
      recommendations,
      auditLogs,
      toasts,
      sidebarOpen,
      setTheme,
      toggleTheme,
      setSession,
      signOut,
      switchRoleDemo,
      setActiveZoneId,
      addDetections,
      updateDetection,
      overrideClassification,
      toggleVerifyDetection,
      flagDetectionDispatch,
      updateAlertStatus,
      assignAlert,
      addAlertNote,
      createAlert,
      addZone,
      updateZoneStatus,
      updateDeviceStatus,
      addDevice,
      updateThresholds,
      dispatchTruck,
      updateRecommendationStatus,
      simulateSensorSpike,
      resetDemoData,
      pushToast,
      dismissToast,
    ]
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used inside AppProvider");
  return ctx;
}
