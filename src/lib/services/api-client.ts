/**
 * API Client Abstraction Layer
 * ----------------------------
 * By default EcoSort AI runs against realistic simulated datasets so the full
 * platform works out of the box without external credentials or GPU inference servers.
 *
 * To connect real FastAPI / Node REST APIs or a live CV inference endpoint
 * (e.g., YOLOv11 / RT-DETR + Segment Anything + ByteTrack), configure:
 *   NEXT_PUBLIC_ECOSORT_API_URL=https://api.your-municipality.gov/v1
 *   NEXT_PUBLIC_ECOSORT_USE_MOCK=false
 */

export const API_CONFIG = {
  baseUrl: process.env.NEXT_PUBLIC_ECOSORT_API_URL ?? "",
  useMock:
    process.env.NEXT_PUBLIC_ECOSORT_USE_MOCK !== "false" ||
    !process.env.NEXT_PUBLIC_ECOSORT_API_URL,
  wsUrl: process.env.NEXT_PUBLIC_ECOSORT_WS_URL ?? "",
};

export async function simulatedLatency(ms = 220): Promise<void> {
  await new Promise((resolve) => setTimeout(resolve, ms));
}

export async function apiRequest<T>(
  path: string,
  options?: RequestInit
): Promise<T> {
  if (API_CONFIG.useMock) {
    throw new Error(
      `apiRequest("${path}") called while NEXT_PUBLIC_ECOSORT_USE_MOCK is enabled.`
    );
  }
  const response = await fetch(`${API_CONFIG.baseUrl}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...options?.headers,
    },
  });
  if (!response.ok) {
    throw new Error(`API ${response.status}: ${response.statusText}`);
  }
  return response.json() as Promise<T>;
}
