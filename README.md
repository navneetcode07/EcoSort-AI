# EcoSort AI — Municipal Waste Intelligence Platform

EcoSort AI is a modern, responsive **Next.js (App Router) + Tailwind CSS + Recharts + Lucide Icons** web application for centralized city-wide AI waste management, detection, segregation, reusability scoring, and monitoring.

## Running Locally

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

### Demo Municipal Credentials (or use 1-Click Cards on `/login`)

| Role | Email | Password | Capabilities |
| :--- | :--- | :--- | :--- |
| Municipal Admin | `admin@ecosort.gov` | `EcoSort!2026` | Full access: zones, devices, thresholds, dispatch, overrides, exports |
| Field Operator | `operator@ecosort.gov` | `OpsField!2026` | Run scans, override classifications, triage alerts, dispatch fleet |
| Sustainability Analyst | `analyst@ecosort.gov` | `EcoData!2026` | Read dashboards & analytics, inspect items, export CSV/JSON reports |

You can also switch between all three roles live inside the sidebar to inspect RBAC behavior.

## Folder Structure

```text
public/
  samples/                    # Realistic municipal CCTV & inspection sample photos
src/
  app/
    layout.tsx                # Root layout, AppProvider, theme support
    globals.css               # Tailwind v4 tokens (light default + dark mode)
    error.tsx / loading.tsx / not-found.tsx
    page.tsx                  # Auth-aware entry redirect (/login or /dashboard)
    login/page.tsx            # Admin Login & Auth Flow
    dashboard/page.tsx        # City Dashboard, KPIs, Live Feeds & 21-Stage Stepper
    locations/page.tsx        # Location Selection & Global Zone Switcher
    studio/page.tsx           # Multi-Source Input & AI Scanning Studio
    inspector/page.tsx        # Detection, Reusability & Recovery Inspector
    analytics/page.tsx        # AI Analytics Charts & Recycling Intelligence
    map/page.tsx              # Interactive SVG Garbage Map & Fleet Dispatch
    alerts/page.tsx           # Smart Alerts Center & Escalation Controls
    management/page.tsx       # Zones, Devices, Thresholds, Audit Log & Exports
  components/
    layout/                   # AppShell, Sidebar, Topbar Zone Switcher, BrandMark
    pipeline/                 # Interactive 21-stage PipelineStepper
    studio/                   # ScanOverlayViewer (boxes, segmentation masks, tracks)
    map/                      # CivicGarbageMap (pan/zoom, heat halos, routes)
    ui/                       # Reusable Cards, Buttons, Badges, Drawers, Modals, Toasts
  context/
    AppContext.tsx            # Unified reactive state with localStorage persistence
  lib/
    types.ts                  # Full TypeScript domain schemas
    constants.ts              # 21 pipeline stages, category palettes, RBAC rules
    utils.ts                  # Formatting, thresholds, CSV & JSON export helpers
    mock-data/                # Realistic MetroVerde municipal datasets
    services/                 # API abstraction layer (mock vs. live backend switch)
```

## 21-Stage End-to-End Working Process

Every workflow stage is represented and clickable from the **Pipeline** modal and Dashboard stepper:

1. **Access & Intake**: Admin Login (`/login`) → Location Selection (`/locations` + global topbar switcher) → Multi-Source Input (`/studio`)
2. **AI Vision Pipeline**: AI Scanning → Bulk Detection → Smart Segmentation → Waste Classification → Object Tracking → Waste Counting (`/studio`)
3. **Value & Recovery**: Useful Object Detection → Condition Assessment → Reusability Assessment → Recovery Suggestions → Quantity Estimation (`/inspector`)
4. **City Operations**: City Dashboard & Live Monitoring (`/dashboard`) → AI Analytics & Recycling Intelligence (`/analytics`) → Interactive Garbage Map (`/map`) → Smart Alerts (`/alerts`) → Central Management (`/management`)

## Mock vs. Real AI / Backend Integration Points

All data fetching and AI inference run through `src/lib/services/` and are toggled by environment variables:

```env
NEXT_PUBLIC_ECOSORT_USE_MOCK=false
NEXT_PUBLIC_ECOSORT_API_URL=https://api.your-municipality.gov/v1
NEXT_PUBLIC_ECOSORT_WS_URL=wss://api.your-municipality.gov/ws
```

- **`src/lib/services/api-client.ts`**: Central `apiRequest` fetch wrapper and mock flag.
- **`src/lib/services/auth.service.ts`**: Replace simulated sign-in with SSO/OIDC or JWT `/auth/login`.
- **`src/lib/services/scan.service.ts`**: Replace `runScanPipeline` with a multipart `POST /ai/scan` hitting your real vision stack (e.g., YOLOv11 / RT-DETR + SAM2 segmentation + ByteTrack + condition classifier). Returns normalized `%` bounding boxes, polygons, track IDs, reusability scores, and mass/value estimates.
- **`src/lib/services/city.service.ts`**: Swap mock zones, detections, alerts, devices, and trend series for REST/Postgres/TimescaleDB endpoints.
- **Interactive Map**: Currently uses a zero-dependency offline-ready SVG ward grid (`CivicGarbageMap.tsx`) with pan/zoom, heat halos, hotspot clusters, smart bins, and animated truck routes. Swap in MapLibre GL / Leaflet when live tile servers and GeoJSON boundaries are available.
- **Live Camera**: The Studio Camera tab supports both municipal simulated CCTV streams and real browser `getUserMedia` webcam capture. Production deployments can proxy RTSP cameras via WebRTC/HLS.

## Build & Verify

```bash
npm run typecheck
npm run lint
npm run build
```
