"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ChevronRight, CheckCircle2, Sparkles, ArrowRight } from "lucide-react";
import { PIPELINE_STAGES } from "@/lib/constants";
import { cn } from "@/lib/utils";
import type { PipelineStage } from "@/lib/types";

const GROUP_COLORS: Record<PipelineStage["group"], string> = {
  "Access & Intake": "border-sky-200 bg-sky-50/70 text-sky-800 dark:border-sky-800/70 dark:bg-sky-950/40 dark:text-sky-300",
  "AI Vision Pipeline": "border-emerald-200 bg-emerald-50/70 text-emerald-800 dark:border-emerald-800/70 dark:bg-emerald-950/40 dark:text-emerald-300",
  "Value & Recovery": "border-violet-200 bg-violet-50/70 text-violet-800 dark:border-violet-800/70 dark:bg-violet-950/40 dark:text-violet-300",
  "City Operations": "border-amber-200 bg-amber-50/70 text-amber-800 dark:border-amber-800/70 dark:bg-amber-950/40 dark:text-amber-300",
};

export function PipelineStepper({
  activeStageIds = [],
  compact = false,
}: {
  activeStageIds?: string[];
  compact?: boolean;
}) {
  const [selectedStage, setSelectedStage] = useState<PipelineStage>(
    PIPELINE_STAGES.find((s) => activeStageIds.includes(s.id)) ??
      PIPELINE_STAGES[3]
  );

  const groups: Array<PipelineStage["group"]> = [
    "Access & Intake",
    "AI Vision Pipeline",
    "Value & Recovery",
    "City Operations",
  ];

  if (compact) {
    return (
      <div className="space-y-3">
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1.5">
          {PIPELINE_STAGES.map((stage, idx) => {
            const isActive = activeStageIds.includes(stage.id);
            const isSelected = selectedStage.id === stage.id;
            return (
              <React.Fragment key={stage.id}>
                <button
                  type="button"
                  onClick={() => setSelectedStage(stage)}
                  className={cn(
                    "group flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-left transition-all shrink-0 cursor-pointer",
                    isSelected
                      ? "border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)] shadow-xs"
                      : isActive
                        ? "border-emerald-300 bg-emerald-50/80 text-emerald-800 dark:border-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-300"
                        : "border-[var(--border)] bg-[var(--surface)] text-[var(--ink-secondary)] hover:border-[var(--border-strong)]"
                  )}
                >
                  <span
                    className={cn(
                      "flex h-4.5 w-4.5 items-center justify-center rounded-full text-[10px] font-bold tabular-nums",
                      isSelected || isActive
                        ? "bg-[var(--accent)] text-white"
                        : "bg-[var(--surface-muted)] text-[var(--ink-muted)]"
                    )}
                  >
                    {stage.stepNumber}
                  </span>
                  <span className="text-[11px] font-semibold whitespace-nowrap">
                    {stage.shortLabel}
                  </span>
                </button>
                {idx < PIPELINE_STAGES.length - 1 ? (
                  <ChevronRight className="h-3 w-3 shrink-0 text-[var(--ink-muted)]/50" />
                ) : null}
              </React.Fragment>
            );
          })}
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 rounded-xl border border-[var(--border)] bg-[var(--surface-muted)]/60 px-3.5 py-2.5">
          <div className="flex items-start gap-2.5 min-w-0">
            <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-[var(--accent)] text-[11px] font-bold text-white tabular-nums mt-0.5">
              {selectedStage.stepNumber}
            </span>
            <div className="min-w-0">
              <div className="flex items-center flex-wrap gap-2">
                <span className="text-xs font-bold text-[var(--ink)]">
                  {selectedStage.label}
                </span>
                <span
                  className={cn(
                    "rounded-full border px-2 py-0.5 text-[10px] font-semibold",
                    GROUP_COLORS[selectedStage.group]
                  )}
                >
                  {selectedStage.group}
                </span>
                <span className="text-[10px] font-mono text-[var(--ink-muted)]">
                  {selectedStage.latencyLabel} · {selectedStage.metricLabel}
                </span>
              </div>
              <p className="text-xs text-[var(--ink-muted)] mt-0.5">
                {selectedStage.description}
              </p>
            </div>
          </div>
          <Link
            href={selectedStage.route}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--surface)] border border-[var(--border-strong)] px-3 py-1.5 text-xs font-semibold text-[var(--ink)] hover:border-[var(--accent)] hover:text-[var(--accent)] transition-colors shrink-0"
          >
            Open module
            <ArrowRight className="h-3 w-3" />
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-4">
        {groups.map((group) => {
          const items = PIPELINE_STAGES.filter((s) => s.group === group);
          return (
            <div
              key={group}
              className="rounded-xl border border-[var(--border)] bg-[var(--surface-elevated)] p-3"
            >
              <div className="mb-2.5 flex items-center justify-between">
                <span
                  className={cn(
                    "rounded-full border px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider",
                    GROUP_COLORS[group]
                  )}
                >
                  {group}
                </span>
                <span className="text-[10px] font-mono text-[var(--ink-muted)]">
                  {items.length} stages
                </span>
              </div>
              <div className="space-y-1.5">
                {items.map((stage) => {
                  const isActive = activeStageIds.includes(stage.id);
                  return (
                    <Link
                      key={stage.id}
                      href={stage.route}
                      className={cn(
                        "flex items-center justify-between gap-2 rounded-lg border px-2.5 py-2 transition-all hover:border-[var(--accent)]",
                        isActive
                          ? "border-[var(--accent)] bg-[var(--accent-soft)]/70"
                          : "border-transparent bg-[var(--surface)] hover:bg-[var(--surface-muted)]"
                      )}
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <span
                          className={cn(
                            "flex h-5 w-5 shrink-0 items-center justify-center rounded-md text-[10px] font-bold tabular-nums",
                            isActive
                              ? "bg-[var(--accent)] text-white"
                              : "bg-[var(--surface-muted)] text-[var(--ink-secondary)]"
                          )}
                        >
                          {stage.stepNumber}
                        </span>
                        <span className="text-xs font-medium text-[var(--ink)] truncate">
                          {stage.label}
                        </span>
                      </div>
                      {isActive ? (
                        <Sparkles className="h-3.5 w-3.5 shrink-0 text-[var(--accent)]" />
                      ) : (
                        <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-500/70" />
                      )}
                    </Link>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
