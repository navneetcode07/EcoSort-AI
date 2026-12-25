import { SAMPLE_SCENES } from "@/lib/mock-data";
import type {
  ConditionLevel,
  DetectionItem,
  InputSourceType,
  RecoverySuggestion,
  ScanPipelineResult,
  WasteCategory,
} from "@/lib/types";
import { API_CONFIG, apiRequest } from "./api-client";

export interface ScanStepProgress {
  stepKey: string;
  label: string;
  detail: string;
  progress: number; // 0..100
  stageIndex: number;
  elapsedMs: number;
}

export const AI_SCAN_STEPS = [
  { key: "bulk-detection", label: "Bulk Detection", detail: "Proposing dense candidate regions (EcoNet v4.2)" },
  { key: "smart-segmentation", label: "Smart Segmentation", detail: "Generating instance-level polygon masks" },
  { key: "waste-classification", label: "Waste Classification", detail: "Classifying Recyclable / Organic / Hazardous / E-Waste / General" },
  { key: "object-tracking", label: "Object Tracking", detail: "Assigning persistent ByteTrack IDs to avoid double-counting" },
  { key: "waste-counting", label: "Waste Counting", detail: "Aggregating item counts across stream categories" },
  { key: "useful-object-detection", label: "Useful Object Detection", detail: "Flagging intact salvageable goods for circular reuse" },
  { key: "condition-assessment", label: "Condition Assessment", detail: "Scoring wear & damage grades (New / Good / Fair / Damaged)" },
  { key: "reusability-assessment", label: "Reusability Assessment", detail: "Calculating 0–100 circularity & reuse indices" },
  { key: "recovery-suggestions", label: "Recovery Suggestions", detail: "Mapping Refurbish / Donate / Compost / Recycle / Safe Disposal" },
  { key: "quantity-estimation", label: "Quantity Estimation", detail: "Estimating weight (kg), volume (L), CO₂ & resale value" },
];

export const scanService = {
  /**
   * Simulates the full 10-stage EcoSort AI computer vision & recovery pipeline.
   * Replace with multipart POST to `${API_CONFIG.baseUrl}/ai/scan` when connecting
   * a real PyTorch / ONNX / TensorRT backend.
   */
  async runScanPipeline(params: {
    sceneId?: string;
    customTitle?: string;
    customImageUrl?: string;
    sourceType: InputSourceType;
    zoneId: string;
    cameraId: string;
    onProgress?: (progress: ScanStepProgress) => void;
  }): Promise<ScanPipelineResult> {
    if (!API_CONFIG.useMock) {
      return apiRequest<ScanPipelineResult>("/ai/scan", {
        method: "POST",
        body: JSON.stringify(params),
      });
    }

    const startTime = Date.now();
    const scanId = `SCN-${Math.floor(4100 + Math.random() * 5800)}`;

    for (let i = 0; i < AI_SCAN_STEPS.length; i++) {
      const step = AI_SCAN_STEPS[i];
      params.onProgress?.({
        stepKey: step.key,
        label: step.label,
        detail: step.detail,
        progress: Math.round(((i + 1) / AI_SCAN_STEPS.length) * 100),
        stageIndex: i,
        elapsedMs: Date.now() - startTime,
      });
      await new Promise((r) => setTimeout(r, 240));
    }

    const matchedScene = SAMPLE_SCENES.find((s) => s.id === params.sceneId);
    const nowIso = new Date().toISOString();

    let rawDetections: DetectionItem[];
    if (matchedScene) {
      rawDetections = matchedScene.detections.map((d, idx) => ({
        ...d,
        id: `det-${scanId}-${idx + 1}`,
        trackId: `TRK-${Math.floor(9500 + Math.random() * 499)}`,
        scanId,
        zoneId: params.zoneId || d.zoneId,
        cameraId: params.cameraId || d.cameraId,
        sourceType: params.sourceType,
        detectedAt: nowIso,
        verified: false,
        confidence: Math.min(0.99, Math.max(0.68, d.confidence + (Math.random() - 0.5) * 0.04)),
      }));
    } else {
      // Synthesize plausible detections for uploaded images, videos, or webcam captures
      rawDetections = synthesizeCustomDetections({
        scanId,
        zoneId: params.zoneId,
        cameraId: params.cameraId,
        sourceType: params.sourceType,
        imageUrl: params.customImageUrl,
        detectedAt: nowIso,
      });
    }

    const totalItems = rawDetections.reduce((acc, d) => acc + d.count, 0);
    const usefulObjectsCount = rawDetections.filter((d) => d.usefulObject).length;
    const totalWeightKg = rawDetections.reduce((acc, d) => acc + d.estimatedWeightKg, 0);
    const estimatedValueUsd = rawDetections.reduce((acc, d) => acc + d.estimatedValueUsd, 0);
    const co2SavingsKg = rawDetections.reduce((acc, d) => acc + d.co2SavingsKg, 0);
    const avgConfidence =
      rawDetections.reduce((acc, d) => acc + d.confidence, 0) / (rawDetections.length || 1);
    const avgReusability =
      rawDetections.reduce((acc, d) => acc + d.reusabilityScore, 0) / (rawDetections.length || 1);

    return {
      scanId,
      sceneTitle: params.customTitle ?? matchedScene?.title ?? "Custom Upload Scan",
      sourceType: params.sourceType,
      zoneId: params.zoneId,
      cameraId: params.cameraId,
      completedAt: nowIso,
      durationMs: Date.now() - startTime,
      frameCount: params.sourceType === "Video Upload" ? 184 : params.sourceType === "Camera Feed" ? 24 : 1,
      detections: rawDetections,
      summary: {
        totalItems,
        usefulObjectsCount,
        totalWeightKg: Math.round(totalWeightKg * 100) / 100,
        estimatedValueUsd: Math.round(estimatedValueUsd * 100) / 100,
        co2SavingsKg: Math.round(co2SavingsKg * 100) / 100,
        avgConfidence: Math.round(avgConfidence * 1000) / 10,
        avgReusability: Math.round(avgReusability),
      },
    };
  },
};

const SYNTH_CATALOG: Array<{
  label: string;
  category: WasteCategory;
  subcategory: string;
  count: number;
  usefulObject: boolean;
  usefulReason?: string;
  condition: ConditionLevel;
  reusabilityScore: number;
  recoverySuggestion: RecoverySuggestion;
  weight: number;
  volume: number;
  co2: number;
  value: number;
  bbox: { x: number; y: number; w: number; h: number };
}> = [
  {
    label: "Corrugated Shipping Carton",
    category: "Recyclable",
    subcategory: "OCC Fiber",
    count: 2,
    usefulObject: true,
    usefulReason: "Intact structural flaps suitable for parcel reuse",
    condition: "Good",
    reusabilityScore: 84,
    recoverySuggestion: "Donate",
    weight: 1.25,
    volume: 16.0,
    co2: 2.8,
    value: 0.35,
    bbox: { x: 10, y: 20, w: 26, h: 32 },
  },
  {
    label: "Clear PET Bottles",
    category: "Recyclable",
    subcategory: "PET #1 Polymer",
    count: 3,
    usefulObject: false,
    condition: "Good",
    reusabilityScore: 76,
    recoverySuggestion: "Melt/Recycle",
    weight: 0.12,
    volume: 2.4,
    co2: 0.38,
    value: 0.14,
    bbox: { x: 42, y: 24, w: 20, h: 28 },
  },
  {
    label: "Organic Produce Trim",
    category: "Organic",
    subcategory: "Compostable Bio-Waste",
    count: 1,
    usefulObject: false,
    condition: "Fair",
    reusabilityScore: 69,
    recoverySuggestion: "Compost",
    weight: 2.4,
    volume: 8.5,
    co2: 1.9,
    value: 0.25,
    bbox: { x: 66, y: 28, w: 22, h: 30 },
  },
  {
    label: "Compact Electronic Module",
    category: "E-Waste",
    subcategory: "Consumer Electronics",
    count: 1,
    usefulObject: true,
    usefulReason: "Enclosure undamaged; diagnostic test recommended",
    condition: "Fair",
    reusabilityScore: 73,
    recoverySuggestion: "Refurbish",
    weight: 0.85,
    volume: 1.6,
    co2: 26.4,
    value: 34.0,
    bbox: { x: 24, y: 58, w: 24, h: 24 },
  },
  {
    label: "Spent Aerosol Canister",
    category: "Hazardous",
    subcategory: "Pressurized Container",
    count: 1,
    usefulObject: false,
    condition: "Damaged",
    reusabilityScore: 9,
    recoverySuggestion: "Safe Disposal",
    weight: 0.34,
    volume: 0.65,
    co2: 0.15,
    value: 0.0,
    bbox: { x: 58, y: 60, w: 18, h: 24 },
  },
];

function synthesizeCustomDetections(params: {
  scanId: string;
  zoneId: string;
  cameraId: string;
  sourceType: InputSourceType;
  imageUrl?: string;
  detectedAt: string;
}): DetectionItem[] {
  return SYNTH_CATALOG.map((item, idx) => ({
    id: `det-${params.scanId}-${idx + 1}`,
    trackId: `TRK-${Math.floor(9600 + Math.random() * 399)}`,
    label: item.label,
    category: item.category,
    subcategory: item.subcategory,
    count: item.count,
    confidence: Math.round((0.83 + Math.random() * 0.14) * 100) / 100,
    usefulObject: item.usefulObject,
    usefulReason: item.usefulReason,
    condition: item.condition,
    conditionNotes: `Detected via ${params.sourceType} inference pass.`,
    reusabilityScore: item.reusabilityScore,
    recoverySuggestion: item.recoverySuggestion,
    estimatedWeightKg: item.weight,
    estimatedVolumeL: item.volume,
    co2SavingsKg: item.co2,
    estimatedValueUsd: item.value,
    zoneId: params.zoneId,
    cameraId: params.cameraId,
    sourceType: params.sourceType,
    scanId: params.scanId,
    detectedAt: params.detectedAt,
    verified: false,
    bbox: item.bbox,
    polygon: [
      [item.bbox.x + 1, item.bbox.y + 1],
      [item.bbox.x + item.bbox.w - 1, item.bbox.y + 2],
      [item.bbox.x + item.bbox.w - 2, item.bbox.y + item.bbox.h - 1],
      [item.bbox.x + 1, item.bbox.y + item.bbox.h - 2],
    ],
    imageUrl: params.imageUrl,
  }));
}
