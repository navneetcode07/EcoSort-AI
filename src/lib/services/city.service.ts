import {
  DAILY_TRENDS_30D,
  INITIAL_ALERTS,
  INITIAL_DETECTIONS,
  INITIAL_DEVICES,
  INITIAL_ZONES,
} from "@/lib/mock-data";
import type {
  AlertItem,
  CameraDevice,
  DailyTrendPoint,
  DetectionItem,
  Zone,
} from "@/lib/types";
import { API_CONFIG, apiRequest, simulatedLatency } from "./api-client";

/**
 * Unified domain service layer for swapping mock datasets with real backend APIs.
 * Each method respects NEXT_PUBLIC_ECOSORT_USE_MOCK.
 */
export const cityService = {
  async listZones(): Promise<Zone[]> {
    if (!API_CONFIG.useMock) return apiRequest<Zone[]>("/zones");
    await simulatedLatency(120);
    return INITIAL_ZONES;
  },

  async listDetections(zoneId?: string): Promise<DetectionItem[]> {
    if (!API_CONFIG.useMock) {
      const qs = zoneId ? `?zoneId=${encodeURIComponent(zoneId)}` : "";
      return apiRequest<DetectionItem[]>(`/detections${qs}`);
    }
    await simulatedLatency(120);
    return zoneId && zoneId !== "all"
      ? INITIAL_DETECTIONS.filter((d) => d.zoneId === zoneId)
      : INITIAL_DETECTIONS;
  },

  async listAlerts(): Promise<AlertItem[]> {
    if (!API_CONFIG.useMock) return apiRequest<AlertItem[]>("/alerts");
    await simulatedLatency(120);
    return INITIAL_ALERTS;
  },

  async listDevices(): Promise<CameraDevice[]> {
    if (!API_CONFIG.useMock) return apiRequest<CameraDevice[]>("/devices");
    await simulatedLatency(120);
    return INITIAL_DEVICES;
  },

  async getTrends(days = 30): Promise<DailyTrendPoint[]> {
    if (!API_CONFIG.useMock) {
      return apiRequest<DailyTrendPoint[]>(`/analytics/trends?days=${days}`);
    }
    await simulatedLatency(120);
    return DAILY_TRENDS_30D.slice(-days);
  },
};
