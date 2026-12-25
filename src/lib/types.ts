export type UserRole = "admin" | "operator" | "analyst";

export interface UserSession {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  title: string;
  department: string;
  avatarInitials: string;
  signedInAt: string;
}

export type WasteCategory =
  | "Recyclable"
  | "Organic"
  | "Hazardous"
  | "E-Waste"
  | "General";

export type ConditionLevel = "New" | "Good" | "Fair" | "Damaged";

export type RecoverySuggestion =
  | "Refurbish"
  | "Donate"
  | "Compost"
  | "Melt/Recycle"
  | "Safe Disposal";

export type ZoneType =
  | "Collection Point"
  | "Transfer Station"
  | "Sorting Plant"
  | "E-Waste Depot"
  | "Composting Hub";

export type ZoneStatus = "Operational" | "High Load" | "Maintenance" | "Alert";

export type AlertSeverity = "Critical" | "High" | "Medium" | "Low";

export type AlertStatus = "Active" | "Acknowledged" | "Assigned" | "Resolved";

export type AlertType =
  | "Overflowing Bin"
  | "Hazardous Spike"
  | "Camera Offline"
  | "Contamination Warning"
  | "Sensor Anomaly"
  | "Thermal Risk";

export type DeviceKind =
  | "AI Camera"
  | "Ultrasonic Sensor"
  | "Gas/VOC Sensor"
  | "Weight Cell"
  | "Thermal Camera";

export type DeviceStatus = "Online" | "Degraded" | "Offline";

export type InputSourceType =
  | "Camera Feed"
  | "Video Upload"
  | "Image Batch"
  | "IoT Sensor";

export interface BoundingBox {
  x: number; // percentage 0..100
  y: number;
  w: number;
  h: number;
}

export interface TrackPoint {
  x: number;
  y: number;
  t: string;
}

export interface DetectionItem {
  id: string;
  trackId: string;
  label: string;
  category: WasteCategory;
  subcategory: string;
  count: number;
  confidence: number; // 0..1
  usefulObject: boolean;
  usefulReason?: string;
  condition: ConditionLevel;
  conditionNotes: string;
  reusabilityScore: number; // 0..100
  recoverySuggestion: RecoverySuggestion;
  estimatedWeightKg: number;
  estimatedVolumeL: number;
  co2SavingsKg: number;
  estimatedValueUsd: number;
  zoneId: string;
  cameraId: string;
  sourceType: InputSourceType;
  scanId: string;
  detectedAt: string;
  verified: boolean;
  overriddenBy?: string;
  dispatchFlagged?: boolean;
  bbox: BoundingBox;
  polygon?: Array<[number, number]>;
  trajectory?: TrackPoint[];
  imageUrl?: string;
}

export interface SampleScene {
  id: string;
  title: string;
  subtitle: string;
  description: string;
  zoneId: string;
  cameraId: string;
  imageUrl: string;
  capturedAt: string;
  resolution: string;
  fps: string;
  detections: DetectionItem[];
}

export interface ZoneComposition {
  Recyclable: number;
  Organic: number;
  Hazardous: number;
  "E-Waste": number;
  General: number;
}

export interface Zone {
  id: string;
  code: string;
  name: string;
  ward: string;
  type: ZoneType;
  status: ZoneStatus;
  dailyVolumeTons: number;
  capacityTons: number;
  fillLevelPercent: number;
  segregationRate: number;
  recoveryRate: number;
  contaminationRate: number;
  activeCameras: number;
  totalCameras: number;
  smartBinsCount: number;
  activeAlerts: number;
  address: string;
  managerName: string;
  updatedAt: string;
  coordinates: { x: number; y: number }; // 0..1000 x 0..640 SVG space
  polygon: Array<[number, number]>;
  composition: ZoneComposition;
  hotspotIntensity: number; // 0..1
}

export interface IoTSensorReading {
  id: string;
  binCode: string;
  binName: string;
  zoneId: string;
  category: WasteCategory;
  fillPercent: number;
  weightKg: number;
  maxWeightKg: number;
  temperatureC: number;
  vocPpm: number;
  methanePpm: number;
  batteryPercent: number;
  lidState: "Closed" | "Open" | "Jammed";
  signalDbm: number;
  lastPing: string;
  trend: number[];
  coordinates: { x: number; y: number };
}

export interface CameraDevice {
  id: string;
  name: string;
  kind: DeviceKind;
  zoneId: string;
  status: DeviceStatus;
  fps: number;
  resolution: string;
  modelVersion: string;
  firmware: string;
  lastHeartbeat: string;
  uptimePercent: number;
  dailyScans: number;
  streamUrlLabel: string;
}

export interface AlertNote {
  id: string;
  author: string;
  text: string;
  createdAt: string;
}

export interface AlertItem {
  id: string;
  type: AlertType;
  severity: AlertSeverity;
  status: AlertStatus;
  title: string;
  description: string;
  zoneId: string;
  zoneName: string;
  deviceId: string;
  createdAt: string;
  updatedAt: string;
  assignedTo: string | null;
  metricValue: string;
  thresholdValue: string;
  notes: AlertNote[];
}

export interface FleetDispatch {
  id: string;
  truckId: string;
  driverName: string;
  zoneId: string;
  targetLabel: string;
  status: "En Route" | "Arriving" | "Collecting" | "Completed";
  etaMinutes: number;
  dispatchedAt: string;
  fromCoords: { x: number; y: number };
  toCoords: { x: number; y: number };
  priority: "Standard" | "Urgent";
}

export interface SystemThresholds {
  binOverflowPercent: number;
  criticalOverflowPercent: number;
  contaminationWarningPercent: number;
  hazardousConfidenceCutoff: number; // 0..100
  minReusabilityForReuse: number; // 0..100
  thermalAlertCelsius: number;
  autoDispatchCritical: boolean;
  scanIntervalSeconds: number;
}

export interface PipelineStage {
  id: string;
  stepNumber: number;
  label: string;
  shortLabel: string;
  route: string;
  group: "Access & Intake" | "AI Vision Pipeline" | "Value & Recovery" | "City Operations";
  description: string;
  latencyLabel: string;
  metricLabel: string;
}

export interface DailyTrendPoint {
  date: string;
  label: string;
  totalTons: number;
  recyclable: number;
  organic: number;
  hazardous: number;
  eWaste: number;
  general: number;
  segregationRate: number;
  recoveryRate: number;
  landfillDiverted: number;
  landfillSent: number;
  recoveryPotential: number;
}

export interface HourlyFlowPoint {
  hour: string;
  itemsScanned: number;
  usefulObjects: number;
  avgConfidence: number;
  contaminationAlerts: number;
}

export interface Recommendation {
  id: string;
  title: string;
  summary: string;
  category: WasteCategory | "Logistics" | "Operations";
  impact: "High" | "Medium";
  zoneId: string | "all";
  estimatedDiversionTonsPerMonth: number;
  estimatedCo2SavingsTons: number;
  estimatedAnnualSavingsUsd: number;
  effort: "Low" | "Medium" | "High";
  status: "Proposed" | "Scheduled" | "Applied";
  tags: string[];
}

export interface AuditLogEntry {
  id: string;
  timestamp: string;
  actor: string;
  role: UserRole;
  action: string;
  target: string;
  details: string;
}

export interface ScanPipelineResult {
  scanId: string;
  sceneTitle: string;
  sourceType: InputSourceType;
  zoneId: string;
  cameraId: string;
  completedAt: string;
  durationMs: number;
  frameCount: number;
  detections: DetectionItem[];
  summary: {
    totalItems: number;
    usefulObjectsCount: number;
    totalWeightKg: number;
    estimatedValueUsd: number;
    co2SavingsKg: number;
    avgConfidence: number;
    avgReusability: number;
  };
}
