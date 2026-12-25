"use client";

import React, { useRef, useState } from "react";
import { ZoomIn, ZoomOut, RotateCcw } from "lucide-react";
import type { FleetDispatch, IoTSensorReading, Zone } from "@/lib/types";
import { getFillColor } from "@/lib/utils";

export function CivicGarbageMap({
  zones,
  sensors,
  dispatches,
  selectedZoneId,
  selectedSensorId,
  onSelectZone,
  onSelectSensor,
  showHeat,
  showClusters,
  showRoutes,
  showBins,
  warnThreshold,
  critThreshold,
}: {
  zones: Zone[];
  sensors: IoTSensorReading[];
  dispatches: FleetDispatch[];
  selectedZoneId: string | null;
  selectedSensorId: string | null;
  onSelectZone: (zone: Zone) => void;
  onSelectSensor: (sensor: IoTSensorReading) => void;
  showHeat: boolean;
  showClusters: boolean;
  showRoutes: boolean;
  showBins: boolean;
  warnThreshold: number;
  critThreshold: number;
}) {
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const dragRef = useRef<{ active: boolean; sx: number; sy: number; px: number; py: number }>({
    active: false,
    sx: 0,
    sy: 0,
    px: 0,
    py: 0,
  });

  function handlePointerDown(e: React.PointerEvent<SVGSVGElement>) {
    if ((e.target as Element).closest("[data-map-interactive]")) return;
    dragRef.current = {
      active: true,
      sx: e.clientX,
      sy: e.clientY,
      px: pan.x,
      py: pan.y,
    };
  }

  function handlePointerMove(e: React.PointerEvent<SVGSVGElement>) {
    if (!dragRef.current.active) return;
    setPan({
      x: dragRef.current.px + (e.clientX - dragRef.current.sx),
      y: dragRef.current.py + (e.clientY - dragRef.current.sy),
    });
  }

  function handlePointerUp() {
    dragRef.current.active = false;
  }

  function handleWheel(e: React.WheelEvent<SVGSVGElement>) {
    e.preventDefault();
    setZoom((z) => Math.max(0.75, Math.min(2.2, z + (e.deltaY < 0 ? 0.12 : -0.12))));
  }

  const hotZones = zones.filter((z) => z.fillLevelPercent >= warnThreshold);

  return (
    <div className="relative h-[540px] w-full overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--map-bg)]">
      {/* Zoom controls */}
      <div className="absolute right-3 top-3 z-20 flex flex-col gap-1.5 rounded-xl border border-[var(--border)] bg-[var(--surface)]/95 p-1 shadow-md backdrop-blur-sm">
        <button
          onClick={() => setZoom((z) => Math.min(2.2, z + 0.2))}
          className="flex h-8 w-8 items-center justify-center rounded-lg text-[var(--ink-secondary)] hover:bg-[var(--surface-muted)] cursor-pointer"
          aria-label="Zoom in"
        >
          <ZoomIn className="h-4 w-4" />
        </button>
        <button
          onClick={() => setZoom((z) => Math.max(0.75, z - 0.2))}
          className="flex h-8 w-8 items-center justify-center rounded-lg text-[var(--ink-secondary)] hover:bg-[var(--surface-muted)] cursor-pointer"
          aria-label="Zoom out"
        >
          <ZoomOut className="h-4 w-4" />
        </button>
        <button
          onClick={() => {
            setZoom(1);
            setPan({ x: 0, y: 0 });
          }}
          className="flex h-8 w-8 items-center justify-center rounded-lg text-[var(--ink-secondary)] hover:bg-[var(--surface-muted)] cursor-pointer"
          aria-label="Reset map view"
        >
          <RotateCcw className="h-3.5 w-3.5" />
        </button>
      </div>

      {/* Map Scale & Legend */}
      <div className="absolute bottom-3 left-3 z-20 flex flex-wrap items-center gap-3 rounded-xl border border-[var(--border)] bg-[var(--surface)]/95 px-3 py-2 text-[10px] font-semibold text-[var(--ink-secondary)] shadow-md backdrop-blur-sm">
        <span className="flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-emerald-500" /> Low (&lt;55%)
        </span>
        <span className="flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-sky-500" /> Moderate
        </span>
        <span className="flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-amber-500" /> Warn (≥{warnThreshold}%)
        </span>
        <span className="flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-red-600" /> Critical (≥{critThreshold}%)
        </span>
      </div>

      {/* MetroVerde Compass */}
      <div className="pointer-events-none absolute left-3 top-3 z-20 rounded-xl border border-[var(--border)] bg-[var(--surface)]/90 px-3 py-1.5 backdrop-blur-xs">
        <div className="text-[10px] font-bold uppercase tracking-[0.14em] text-[var(--accent)]">
          MetroVerde Municipal Grid
        </div>
        <div className="text-[10px] text-[var(--ink-muted)] font-mono">
          41.87° N, 87.63° W · Drag to pan · Scroll to zoom
        </div>
      </div>

      <svg
        viewBox="0 0 1000 600"
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerLeave={handlePointerUp}
        onWheel={handleWheel}
        className="h-full w-full cursor-grab active:cursor-grabbing"
      >
        <defs>
          <pattern id="cityGrid" width="40" height="40" patternUnits="userSpaceOnUse">
            <path
              d="M 40 0 L 0 0 0 40"
              fill="none"
              stroke="var(--border)"
              strokeWidth="0.6"
              strokeOpacity="0.65"
            />
          </pattern>
          <radialGradient id="heatHigh" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#dc2626" stopOpacity="0.52" />
            <stop offset="55%" stopColor="#f59e0b" stopOpacity="0.22" />
            <stop offset="100%" stopColor="#f59e0b" stopOpacity="0" />
          </radialGradient>
          <radialGradient id="heatMed" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#f59e0b" stopOpacity="0.4" />
            <stop offset="65%" stopColor="#0284c7" stopOpacity="0.12" />
            <stop offset="100%" stopColor="#0284c7" stopOpacity="0" />
          </radialGradient>
        </defs>

        <g transform={`translate(${pan.x} ${pan.y}) translate(500 300) scale(${zoom}) translate(-500 -300)`}>
          {/* Base Grid */}
          <rect x="-200" y="-200" width="1400" height="1000" fill="url(#cityGrid)" />

          {/* Civic Parks */}
          <path d="M 140 80 Q 220 55 290 105 Q 320 165 215 190 Q 120 175 140 80 Z" fill="var(--map-park)" opacity="0.85" />
          <path d="M 650 60 Q 740 40 815 95 Q 805 140 695 140 Z" fill="var(--map-park)" opacity="0.7" />
          <path d="M 420 510 Q 505 495 585 535 Q 545 585 440 570 Z" fill="var(--map-park)" opacity="0.7" />

          {/* River / Canal cutting through city */}
          <path
            d="M -60 365 C 140 355, 250 345, 390 355 C 530 365, 650 345, 810 348 C 910 350, 990 342, 1080 350"
            fill="none"
            stroke="var(--map-water)"
            strokeWidth="28"
            strokeLinecap="round"
          />
          <text x="86" y="370" fontSize="9.5" fill="#4b7b8f" fontWeight="600" letterSpacing="1.8">
            VERDE RIVER
          </text>

          {/* Arterial Roads */}
          <g stroke="var(--map-road)" strokeWidth="7" strokeLinecap="round" opacity="0.9">
            <line x1="0" y1="200" x2="1000" y2="185" />
            <line x1="0" y1="455" x2="1000" y2="445" />
            <line x1="355" y1="0" x2="395" y2="600" />
            <line x1="590" y1="0" x2="655" y2="600" />
            <line x1="175" y1="0" x2="225" y2="600" strokeWidth="4" />
            <line x1="815" y1="0" x2="845" y2="600" strokeWidth="4" />
          </g>

          {/* Ward Polygons */}
          {zones.map((z) => {
            const fillColor = getFillColor(z.fillLevelPercent, warnThreshold, critThreshold);
            const isSel = selectedZoneId === z.id;
            return (
              <polygon
                key={z.id}
                data-map-interactive="true"
                points={z.polygon.map(([px, py]) => `${px},${py}`).join(" ")}
                fill={fillColor}
                fillOpacity={isSel ? 0.25 : 0.11}
                stroke={isSel ? "var(--accent)" : fillColor}
                strokeWidth={isSel ? 3 : 1.5}
                strokeDasharray={isSel ? undefined : "5 3"}
                className="transition-all cursor-pointer hover:fill-opacity-25"
                onClick={() => onSelectZone(z)}
              />
            );
          })}

          {/* Heat Halos */}
          {showHeat
            ? zones.map((z) => (
                <circle
                  key={`heat-${z.id}`}
                  cx={z.coordinates.x}
                  cy={z.coordinates.y}
                  r={58 + z.hotspotIntensity * 48}
                  fill={z.fillLevelPercent >= critThreshold ? "url(#heatHigh)" : "url(#heatMed)"}
                  className="pointer-events-none"
                />
              ))
            : null}

          {/* Hotspot Clusters */}
          {showClusters
            ? hotZones.map((z) => (
                <g key={`cl-${z.id}`} className="pointer-events-none">
                  <circle
                    cx={z.coordinates.x}
                    cy={z.coordinates.y}
                    r="34"
                    fill="none"
                    stroke={z.fillLevelPercent >= critThreshold ? "#dc2626" : "#f59e0b"}
                    strokeWidth="2"
                    strokeDasharray="4 4"
                    opacity="0.7"
                  />
                </g>
              ))
            : null}

          {/* Active Truck Dispatch Routes */}
          {showRoutes
            ? dispatches.map((dsp) => {
                const midX = (dsp.fromCoords.x + dsp.toCoords.x) / 2;
                const midY = (dsp.fromCoords.y + dsp.toCoords.y) / 2 - 42;
                const dPath = `M ${dsp.fromCoords.x} ${dsp.fromCoords.y} Q ${midX} ${midY} ${dsp.toCoords.x} ${dsp.toCoords.y}`;
                return (
                  <g key={dsp.id} className="pointer-events-none">
                    <path
                      d={dPath}
                      fill="none"
                      stroke={dsp.priority === "Urgent" ? "#dc2626" : "#0d7a5f"}
                      strokeWidth="3.5"
                      strokeDasharray="8 6"
                      className="animate-route-dash"
                    />
                    <circle cx={midX} cy={midY + 20} r="10" fill={dsp.priority === "Urgent" ? "#dc2626" : "#0d7a5f"} />
                    <text
                      x={midX}
                      y={midY + 23.5}
                      textAnchor="middle"
                      fontSize="7"
                      fontWeight="700"
                      fill="#ffffff"
                    >
                      {dsp.etaMinutes}m
                    </text>
                  </g>
                );
              })
            : null}

          {/* Smart Bin IoT Nodes */}
          {showBins
            ? sensors.map((s) => {
                const color = getFillColor(s.fillPercent, warnThreshold, critThreshold);
                const isSel = selectedSensorId === s.id;
                return (
                  <g
                    key={s.id}
                    data-map-interactive="true"
                    transform={`translate(${s.coordinates.x}, ${s.coordinates.y})`}
                    className="cursor-pointer"
                    onClick={() => onSelectSensor(s)}
                  >
                    <circle
                      r={isSel ? 11 : 7.5}
                      fill="var(--surface)"
                      stroke={color}
                      strokeWidth={isSel ? 3 : 2.2}
                    />
                    <circle r="3.2" fill={color} />
                  </g>
                );
              })
            : null}

          {/* Zone Facility Markers */}
          {zones.map((z) => {
            const color = getFillColor(z.fillLevelPercent, warnThreshold, critThreshold);
            const isSel = selectedZoneId === z.id;
            return (
              <g
                key={`mk-${z.id}`}
                data-map-interactive="true"
                transform={`translate(${z.coordinates.x}, ${z.coordinates.y})`}
                className="cursor-pointer"
                onClick={() => onSelectZone(z)}
              >
                {z.fillLevelPercent >= critThreshold ? (
                  <circle r="20" fill={color} fillOpacity="0.22" />
                ) : null}
                <circle
                  r={isSel ? 18 : 15}
                  fill={color}
                  stroke="#ffffff"
                  strokeWidth={isSel ? 3.5 : 2.5}
                />
                <text
                  y="3.5"
                  textAnchor="middle"
                  fontSize="9.5"
                  fontWeight="800"
                  fill="#ffffff"
                  className="pointer-events-none"
                >
                  {z.fillLevelPercent}%
                </text>
                {/* Clean pill label */}
                <g transform="translate(0, 25)">
                  <rect
                    x="-46"
                    y="-8"
                    width="92"
                    height="16"
                    rx="6"
                    fill="var(--surface)"
                    stroke={isSel ? "var(--accent)" : "var(--border-strong)"}
                    strokeWidth="1"
                  />
                  <text
                    y="3"
                    textAnchor="middle"
                    fontSize="8.5"
                    fontWeight="700"
                    fill="var(--ink)"
                  >
                    {z.code} · {z.name.split(" ")[0]}
                  </text>
                </g>
              </g>
            );
          })}
        </g>
      </svg>
    </div>
  );
}
