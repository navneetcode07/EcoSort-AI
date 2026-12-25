import type {
  AlertSeverity,
  AlertStatus,
  ConditionLevel,
  PipelineStage,
  RecoverySuggestion,
  UserRole,
  WasteCategory,
  ZoneStatus,
} from "./types";

export const WASTE_CATEGORIES: WasteCategory[] = [
  "Recyclable",
  "Organic",
  "Hazardous",
  "E-Waste",
  "General",
];

export const CONDITION_LEVELS: ConditionLevel[] = [
  "New",
  "Good",
  "Fair",
  "Damaged",
];

export const RECOVERY_SUGGESTIONS: RecoverySuggestion[] = [
  "Refurbish",
  "Donate",
  "Compost",
  "Melt/Recycle",
  "Safe Disposal",
];

export const CATEGORY_META: Record<
  WasteCategory,
  {
    color: string;
    bgClass: string;
    textClass: string;
    borderClass: string;
    dotClass: string;
    stroke: string;
    fillRgba: string;
  }
> = {
  Recyclable: {
    color: "#0284c7",
    bgClass: "bg-sky-50 dark:bg-sky-950/60",
    textClass: "text-sky-700 dark:text-sky-300",
    borderClass: "border-sky-200 dark:border-sky-800/70",
    dotClass: "bg-sky-500",
    stroke: "#0284c7",
    fillRgba: "rgba(2, 132, 199, 0.22)",
  },
  Organic: {
    color: "#16a34a",
    bgClass: "bg-emerald-50 dark:bg-emerald-950/60",
    textClass: "text-emerald-700 dark:text-emerald-300",
    borderClass: "border-emerald-200 dark:border-emerald-800/70",
    dotClass: "bg-emerald-500",
    stroke: "#16a34a",
    fillRgba: "rgba(22, 163, 74, 0.22)",
  },
  Hazardous: {
    color: "#dc2626",
    bgClass: "bg-red-50 dark:bg-red-950/60",
    textClass: "text-red-700 dark:text-red-300",
    borderClass: "border-red-200 dark:border-red-800/70",
    dotClass: "bg-red-500",
    stroke: "#dc2626",
    fillRgba: "rgba(220, 38, 38, 0.24)",
  },
  "E-Waste": {
    color: "#7c3aed",
    bgClass: "bg-violet-50 dark:bg-violet-950/60",
    textClass: "text-violet-700 dark:text-violet-300",
    borderClass: "border-violet-200 dark:border-violet-800/70",
    dotClass: "bg-violet-500",
    stroke: "#7c3aed",
    fillRgba: "rgba(124, 58, 237, 0.22)",
  },
  General: {
    color: "#64748b",
    bgClass: "bg-slate-100 dark:bg-slate-800/70",
    textClass: "text-slate-700 dark:text-slate-300",
    borderClass: "border-slate-200 dark:border-slate-700",
    dotClass: "bg-slate-500",
    stroke: "#64748b",
    fillRgba: "rgba(100, 116, 139, 0.20)",
  },
};

export const CONDITION_META: Record<
  ConditionLevel,
  { bgClass: string; textClass: string; borderClass: string }
> = {
  New: {
    bgClass: "bg-emerald-50 dark:bg-emerald-950/60",
    textClass: "text-emerald-700 dark:text-emerald-300",
    borderClass: "border-emerald-200 dark:border-emerald-800",
  },
  Good: {
    bgClass: "bg-teal-50 dark:bg-teal-950/60",
    textClass: "text-teal-700 dark:text-teal-300",
    borderClass: "border-teal-200 dark:border-teal-800",
  },
  Fair: {
    bgClass: "bg-amber-50 dark:bg-amber-950/60",
    textClass: "text-amber-700 dark:text-amber-300",
    borderClass: "border-amber-200 dark:border-amber-800",
  },
  Damaged: {
    bgClass: "bg-rose-50 dark:bg-rose-950/60",
    textClass: "text-rose-700 dark:text-rose-300",
    borderClass: "border-rose-200 dark:border-rose-800",
  },
};

export const RECOVERY_META: Record<
  RecoverySuggestion,
  { bgClass: string; textClass: string; borderClass: string }
> = {
  Refurbish: {
    bgClass: "bg-violet-50 dark:bg-violet-950/60",
    textClass: "text-violet-700 dark:text-violet-300",
    borderClass: "border-violet-200 dark:border-violet-800",
  },
  Donate: {
    bgClass: "bg-amber-50 dark:bg-amber-950/60",
    textClass: "text-amber-800 dark:text-amber-300",
    borderClass: "border-amber-200 dark:border-amber-800",
  },
  Compost: {
    bgClass: "bg-emerald-50 dark:bg-emerald-950/60",
    textClass: "text-emerald-700 dark:text-emerald-300",
    borderClass: "border-emerald-200 dark:border-emerald-800",
  },
  "Melt/Recycle": {
    bgClass: "bg-sky-50 dark:bg-sky-950/60",
    textClass: "text-sky-700 dark:text-sky-300",
    borderClass: "border-sky-200 dark:border-sky-800",
  },
  "Safe Disposal": {
    bgClass: "bg-red-50 dark:bg-red-950/60",
    textClass: "text-red-700 dark:text-red-300",
    borderClass: "border-red-200 dark:border-red-800",
  },
};

export const SEVERITY_META: Record<
  AlertSeverity,
  { bgClass: string; textClass: string; borderClass: string; dotClass: string }
> = {
  Critical: {
    bgClass: "bg-red-50 dark:bg-red-950/70",
    textClass: "text-red-700 dark:text-red-300",
    borderClass: "border-red-200 dark:border-red-800/80",
    dotClass: "bg-red-500",
  },
  High: {
    bgClass: "bg-orange-50 dark:bg-orange-950/60",
    textClass: "text-orange-700 dark:text-orange-300",
    borderClass: "border-orange-200 dark:border-orange-800/80",
    dotClass: "bg-orange-500",
  },
  Medium: {
    bgClass: "bg-amber-50 dark:bg-amber-950/60",
    textClass: "text-amber-700 dark:text-amber-300",
    borderClass: "border-amber-200 dark:border-amber-800/80",
    dotClass: "bg-amber-500",
  },
  Low: {
    bgClass: "bg-sky-50 dark:bg-sky-950/60",
    textClass: "text-sky-700 dark:text-sky-300",
    borderClass: "border-sky-200 dark:border-sky-800/80",
    dotClass: "bg-sky-500",
  },
};

export const ALERT_STATUS_META: Record<
  AlertStatus,
  { bgClass: string; textClass: string; borderClass: string }
> = {
  Active: {
    bgClass: "bg-rose-50 dark:bg-rose-950/60",
    textClass: "text-rose-700 dark:text-rose-300",
    borderClass: "border-rose-200 dark:border-rose-800",
  },
  Acknowledged: {
    bgClass: "bg-amber-50 dark:bg-amber-950/60",
    textClass: "text-amber-700 dark:text-amber-300",
    borderClass: "border-amber-200 dark:border-amber-800",
  },
  Assigned: {
    bgClass: "bg-sky-50 dark:bg-sky-950/60",
    textClass: "text-sky-700 dark:text-sky-300",
    borderClass: "border-sky-200 dark:border-sky-800",
  },
  Resolved: {
    bgClass: "bg-emerald-50 dark:bg-emerald-950/60",
    textClass: "text-emerald-700 dark:text-emerald-300",
    borderClass: "border-emerald-200 dark:border-emerald-800",
  },
};

export const ZONE_STATUS_META: Record<
  ZoneStatus,
  { bgClass: string; textClass: string; borderClass: string; dotClass: string }
> = {
  Operational: {
    bgClass: "bg-emerald-50 dark:bg-emerald-950/60",
    textClass: "text-emerald-700 dark:text-emerald-300",
    borderClass: "border-emerald-200 dark:border-emerald-800",
    dotClass: "bg-emerald-500",
  },
  "High Load": {
    bgClass: "bg-amber-50 dark:bg-amber-950/60",
    textClass: "text-amber-700 dark:text-amber-300",
    borderClass: "border-amber-200 dark:border-amber-800",
    dotClass: "bg-amber-500",
  },
  Maintenance: {
    bgClass: "bg-slate-100 dark:bg-slate-800/70",
    textClass: "text-slate-700 dark:text-slate-300",
    borderClass: "border-slate-200 dark:border-slate-700",
    dotClass: "bg-slate-400",
  },
  Alert: {
    bgClass: "bg-red-50 dark:bg-red-950/60",
    textClass: "text-red-700 dark:text-red-300",
    borderClass: "border-red-200 dark:border-red-800",
    dotClass: "bg-red-500",
  },
};

export const ROLE_META: Record<
  UserRole,
  {
    label: string;
    shortLabel: string;
    badgeClass: string;
    canEditConfig: boolean;
    canManageZones: boolean;
    canDispatch: boolean;
    canResolveAlerts: boolean;
    canOverrideDetections: boolean;
    canExport: boolean;
  }
> = {
  admin: {
    label: "Municipal Admin",
    shortLabel: "Admin",
    badgeClass:
      "bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/70 dark:text-emerald-300 dark:border-emerald-800",
    canEditConfig: true,
    canManageZones: true,
    canDispatch: true,
    canResolveAlerts: true,
    canOverrideDetections: true,
    canExport: true,
  },
  operator: {
    label: "Field Operator",
    shortLabel: "Operator",
    badgeClass:
      "bg-sky-50 text-sky-700 border-sky-200 dark:bg-sky-950/70 dark:text-sky-300 dark:border-sky-800",
    canEditConfig: false,
    canManageZones: false,
    canDispatch: true,
    canResolveAlerts: true,
    canOverrideDetections: true,
    canExport: true,
  },
  analyst: {
    label: "Sustainability Analyst",
    shortLabel: "Analyst",
    badgeClass:
      "bg-violet-50 text-violet-700 border-violet-200 dark:bg-violet-950/70 dark:text-violet-300 dark:border-violet-800",
    canEditConfig: false,
    canManageZones: false,
    canDispatch: false,
    canResolveAlerts: false,
    canOverrideDetections: false,
    canExport: true,
  },
};

export const PIPELINE_STAGES: PipelineStage[] = [
  {
    id: "admin-login",
    stepNumber: 1,
    label: "Admin Login",
    shortLabel: "Login",
    route: "/login",
    group: "Access & Intake",
    description: "Role-aware municipal authentication and session token verification.",
    latencyLabel: "SSO / Local",
    metricLabel: "RBAC Active",
  },
  {
    id: "location-selection",
    stepNumber: 2,
    label: "Location Selection",
    shortLabel: "Location",
    route: "/locations",
    group: "Access & Intake",
    description: "Select ward, collection point, transfer station, or sorting plant.",
    latencyLabel: "Live Sync",
    metricLabel: "8 Zones",
  },
  {
    id: "multi-source-input",
    stepNumber: 3,
    label: "Multi-Source Input",
    shortLabel: "Intake",
    route: "/studio",
    group: "Access & Intake",
    description: "Ingest RTSP cameras, uploaded videos, image batches, and IoT sensors.",
    latencyLabel: "24 FPS",
    metricLabel: "4 Channels",
  },
  {
    id: "ai-scanning",
    stepNumber: 4,
    label: "AI Scanning",
    shortLabel: "Scan",
    route: "/studio",
    group: "AI Vision Pipeline",
    description: "Frame pre-processing, lighting normalization, and edge inference dispatch.",
    latencyLabel: "18 ms",
    metricLabel: "EcoNet v4.2",
  },
  {
    id: "bulk-detection",
    stepNumber: 5,
    label: "Bulk Detection",
    shortLabel: "Bulk Det.",
    route: "/studio",
    group: "AI Vision Pipeline",
    description: "Multi-object candidate proposals across dense mixed-waste piles.",
    latencyLabel: "29 ms",
    metricLabel: "96.4% mAP",
  },
  {
    id: "smart-segmentation",
    stepNumber: 6,
    label: "Smart Segmentation",
    shortLabel: "Segment",
    route: "/studio",
    group: "AI Vision Pipeline",
    description: "Instance-level polygon masks isolating overlapping waste objects.",
    latencyLabel: "42 ms",
    metricLabel: "Mask R-CNN",
  },
  {
    id: "waste-classification",
    stepNumber: 7,
    label: "Waste Classification",
    shortLabel: "Classify",
    route: "/studio",
    group: "AI Vision Pipeline",
    description: "Assigns Recyclable, Organic, Hazardous, E-Waste, or General labels.",
    latencyLabel: "14 ms",
    metricLabel: "5 Classes",
  },
  {
    id: "object-tracking",
    stepNumber: 8,
    label: "Object Tracking",
    shortLabel: "Track",
    route: "/studio",
    group: "AI Vision Pipeline",
    description: "Persistent ByteTrack IDs prevent double-counting along conveyors.",
    latencyLabel: "9 ms",
    metricLabel: "TRK-IDs",
  },
  {
    id: "waste-counting",
    stepNumber: 9,
    label: "Waste Counting",
    shortLabel: "Count",
    route: "/studio",
    group: "AI Vision Pipeline",
    description: "Aggregates line-crossing counts by material stream and minute.",
    latencyLabel: "4 ms",
    metricLabel: "Real-Time",
  },
  {
    id: "useful-object-detection",
    stepNumber: 10,
    label: "Useful Object Detection",
    shortLabel: "Useful",
    route: "/inspector",
    group: "Value & Recovery",
    description: "Flags intact appliances, electronics, crates, and reusable goods.",
    latencyLabel: "16 ms",
    metricLabel: "Salvage Flag",
  },
  {
    id: "condition-assessment",
    stepNumber: 11,
    label: "Condition Assessment",
    shortLabel: "Condition",
    route: "/inspector",
    group: "Value & Recovery",
    description: "Rates structural integrity as New, Good, Fair, or Damaged.",
    latencyLabel: "21 ms",
    metricLabel: "4 Grades",
  },
  {
    id: "reusability-assessment",
    stepNumber: 12,
    label: "Reusability Assessment",
    shortLabel: "Reuse Score",
    route: "/inspector",
    group: "Value & Recovery",
    description: "Computes 0–100 circularity score combining material, demand, and wear.",
    latencyLabel: "11 ms",
    metricLabel: "0–100 Index",
  },
  {
    id: "recovery-suggestions",
    stepNumber: 13,
    label: "Recovery Suggestions",
    shortLabel: "Recovery",
    route: "/inspector",
    group: "Value & Recovery",
    description: "Recommends Refurbish, Donate, Compost, Melt/Recycle, or Safe Disposal.",
    latencyLabel: "7 ms",
    metricLabel: "5 Pathways",
  },
  {
    id: "quantity-estimation",
    stepNumber: 14,
    label: "Quantity Estimation",
    shortLabel: "Weight/Vol",
    route: "/inspector",
    group: "Value & Recovery",
    description: "Estimates mass (kg), volume (L), CO₂ avoided, and material value.",
    latencyLabel: "8 ms",
    metricLabel: "kg / L / $",
  },
  {
    id: "city-dashboard",
    stepNumber: 15,
    label: "City Dashboard",
    shortLabel: "Dashboard",
    route: "/dashboard",
    group: "City Operations",
    description: "Executive municipal KPIs spanning volume, diversion, and utilization.",
    latencyLabel: "Live",
    metricLabel: "City-Wide",
  },
  {
    id: "live-monitoring",
    stepNumber: 16,
    label: "Live Monitoring",
    shortLabel: "Live Feeds",
    route: "/dashboard",
    group: "City Operations",
    description: "Continuous camera health, stream status, and zone throughput strip.",
    latencyLabel: "2s Poll",
    metricLabel: "Streams",
  },
  {
    id: "ai-analytics",
    stepNumber: 17,
    label: "AI Analytics",
    shortLabel: "Analytics",
    route: "/analytics",
    group: "City Operations",
    description: "Composition trends, diversion performance, and efficiency benchmarks.",
    latencyLabel: "Aggregated",
    metricLabel: "30D Trends",
  },
  {
    id: "garbage-map",
    stepNumber: 18,
    label: "Garbage Map",
    shortLabel: "Map",
    route: "/map",
    group: "City Operations",
    description: "Ward heat clusters, smart bin fill telemetry, and truck dispatch routing.",
    latencyLabel: "GPS/Grid",
    metricLabel: "Interactive",
  },
  {
    id: "smart-alerts",
    stepNumber: 19,
    label: "Smart Alerts",
    shortLabel: "Alerts",
    route: "/alerts",
    group: "City Operations",
    description: "Overflow, hazardous spikes, contamination, and camera outage triage.",
    latencyLabel: "Instant",
    metricLabel: "SLA Tracked",
  },
  {
    id: "recycling-intelligence",
    stepNumber: 20,
    label: "Recycling Intelligence",
    shortLabel: "Intel",
    route: "/analytics#intelligence",
    group: "City Operations",
    description: "Actionable AI recommendations to lift recovery and reduce contamination.",
    latencyLabel: "Daily",
    metricLabel: "ROI + CO₂",
  },
  {
    id: "central-management",
    stepNumber: 21,
    label: "Central Management",
    shortLabel: "Manage",
    route: "/management",
    group: "City Operations",
    description: "Zones, devices, alert thresholds, RBAC roles, and CSV/JSON exports.",
    latencyLabel: "Admin",
    metricLabel: "Control",
  },
];

export const FIELD_CREW = [
  "R. Patel — Route Team A",
  "M. Santos — HazMat Unit 2",
  "K. Chen — Rapid Response",
  "D. Okafor — MRF Maintenance",
  "A. Verma — Camera Ops",
  "S. Morales — Composting Crew",
];
