"use client";

import React from "react";
import { Sparkles } from "lucide-react";
import { CATEGORY_META } from "@/lib/constants";
import type { DetectionItem } from "@/lib/types";
import { cn } from "@/lib/utils";

export function ScanOverlayViewer({
  imageUrl,
  alt,
  detections,
  selectedId,
  onSelect,
  showBoxes,
  showMasks,
  showTracks,
  showUseful,
  isScanning,
  activeScanStageLabel,
  confidenceThreshold,
}: {
  imageUrl: string;
  alt: string;
  detections: DetectionItem[];
  selectedId: string | null;
  onSelect: (id: string) => void;
  showBoxes: boolean;
  showMasks: boolean;
  showTracks: boolean;
  showUseful: boolean;
  isScanning: boolean;
  activeScanStageLabel?: string;
  confidenceThreshold: number;
}) {
  const visible = detections.filter((d) => d.confidence >= confidenceThreshold);

  return (
    <div className="relative w-full overflow-hidden rounded-xl border border-[var(--border)] bg-slate-950 select-none">
      {/* Intrinsic 16:9 wrapper so percentage boxes/polygons align crisply with the image */}
      <div className="relative w-full aspect-video">
        <img
          src={imageUrl}
          alt={alt}
          className={cn(
            "absolute inset-0 h-full w-full object-cover transition-all duration-300",
            isScanning ? "brightness-[0.82] saturate-[0.9]" : "brightness-100"
          )}
        />

        {/* Subtle technical corner reticle */}
        <div className="pointer-events-none absolute inset-2.5 border border-white/10 rounded-lg" />

        {/* Smart Segmentation Polygon Masks & Object Tracking Trajectories */}
        {(showMasks || showTracks) && !isScanning ? (
          <svg
            viewBox="0 0 100 100"
            preserveAspectRatio="none"
            className="pointer-events-none absolute inset-0 h-full w-full"
          >
            {visible.map((d) => {
              const meta = CATEGORY_META[d.category];
              const isSel = selectedId === d.id;
              return (
                <g key={d.id}>
                  {showMasks && d.polygon && d.polygon.length >= 3 ? (
                    <polygon
                      points={d.polygon.map(([px, py]) => `${px},${py}`).join(" ")}
                      fill={meta.fillRgba}
                      fillOpacity={isSel ? 0.95 : 0.72}
                      stroke={meta.stroke}
                      strokeWidth={isSel ? 0.55 : 0.35}
                      strokeDasharray={isSel ? undefined : "1.2 0.7"}
                    />
                  ) : null}
                  {showTracks && d.trajectory && d.trajectory.length >= 2 ? (
                    <polyline
                      points={d.trajectory.map((pt) => `${pt.x},${pt.y}`).join(" ")}
                      fill="none"
                      stroke={meta.stroke}
                      strokeWidth="0.45"
                      strokeDasharray="1.2 0.8"
                    />
                  ) : null}
                </g>
              );
            })}
          </svg>
        ) : null}

        {/* Interactive Bounding Boxes */}
        {showBoxes && !isScanning
          ? visible.map((d) => {
              const meta = CATEGORY_META[d.category];
              const isSel = selectedId === d.id;
              const topEdge = d.bbox.y < 10;
              return (
                <button
                  key={d.id}
                  type="button"
                  onClick={() => onSelect(d.id)}
                  style={{
                    left: `${d.bbox.x}%`,
                    top: `${d.bbox.y}%`,
                    width: `${d.bbox.w}%`,
                    height: `${d.bbox.h}%`,
                    borderColor: meta.stroke,
                    boxShadow: isSel
                      ? `0 0 0 2px #fff, 0 0 18px ${meta.stroke}`
                      : showUseful && d.usefulObject
                        ? "0 0 0 1.5px rgba(250, 204, 21, 0.95), 0 0 12px rgba(250, 204, 21, 0.45)"
                        : undefined,
                  }}
                  className={cn(
                    "absolute rounded-[4px] border-2 transition-all cursor-pointer text-left group focus:outline-none",
                    isSel ? "z-30 bg-white/10" : "z-10 hover:z-20 hover:bg-white/5"
                  )}
                  aria-label={`${d.label} (${Math.round(d.confidence * 100)}%)`}
                >
                  {/* Pill Label */}
                  <span
                    style={{ backgroundColor: meta.stroke }}
                    className={cn(
                      "absolute left-[-2px] flex items-center gap-1 rounded-[4px] px-1.5 py-[2px] text-[10px] font-bold leading-none text-white shadow-sm whitespace-nowrap",
                      topEdge ? "top-1" : "-top-[19px]"
                    )}
                  >
                    {showUseful && d.usefulObject ? (
                      <Sparkles className="h-2.5 w-2.5 text-amber-300 shrink-0" />
                    ) : null}
                    <span className="max-w-[115px] truncate">{d.label}</span>
                    <span className="font-mono opacity-90">
                      {Math.round(d.confidence * 100)}%
                    </span>
                  </span>

                  {/* Track ID corner badge on selection */}
                  {isSel || showTracks ? (
                    <span className="absolute bottom-1 right-1 rounded bg-black/75 px-1 py-0.5 font-mono text-[9px] font-semibold text-white">
                      {d.trackId}
                    </span>
                  ) : null}
                </button>
              );
            })
          : null}

        {/* Active Scanning Sweep Overlay */}
        {isScanning ? (
          <div className="absolute inset-0 z-40 overflow-hidden pointer-events-none">
            <div className="absolute left-0 right-0 h-1 bg-emerald-400 shadow-[0_0_24px_8px_rgba(52,211,153,0.65)] animate-ecosort-scan" />
            <div className="absolute inset-0 bg-[linear-gradient(to_right,rgba(16,185,129,0.14)_1px,transparent_1px),linear-gradient(to_bottom,rgba(16,185,129,0.14)_1px,transparent_1px)] bg-[size:32px_32px]" />
            <div className="absolute bottom-3 left-3 inline-flex items-center gap-2 rounded-xl bg-black/75 px-3 py-1.5 text-xs font-semibold text-emerald-300 backdrop-blur-sm border border-emerald-400/30">
              <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
              {activeScanStageLabel ?? "Scanning frame…"}
            </div>
          </div>
        ) : null}

        {/* Bottom HUD */}
        {!isScanning ? (
          <div className="pointer-events-none absolute bottom-2 left-2 flex items-center gap-2">
            <span className="rounded-md bg-black/65 px-2 py-0.5 font-mono text-[10px] font-medium text-white backdrop-blur-xs">
              {visible.length}/{detections.length} shown (≥{Math.round(confidenceThreshold * 100)}%)
            </span>
          </div>
        ) : null}
      </div>
    </div>
  );
}
