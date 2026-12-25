"use client";

import React from "react";
import { X, AlertCircle, CheckCircle2, Info, AlertTriangle } from "lucide-react";
import { cn } from "@/lib/utils";
import {
  ALERT_STATUS_META,
  CATEGORY_META,
  CONDITION_META,
  RECOVERY_META,
  SEVERITY_META,
  ZONE_STATUS_META,
} from "@/lib/constants";
import type {
  AlertSeverity,
  AlertStatus,
  ConditionLevel,
  RecoverySuggestion,
  WasteCategory,
  ZoneStatus,
} from "@/lib/types";

export function Card({
  className,
  children,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        "rounded-2xl border border-[var(--border)] bg-[var(--surface)] shadow-[0_1px_2px_rgba(15,29,24,0.04)]",
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
}

export function Button({
  variant = "primary",
  size = "md",
  className,
  type = "button",
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "secondary" | "ghost" | "danger" | "subtle";
  size?: "sm" | "md" | "lg" | "icon";
}) {
  const variants = {
    primary:
      "bg-[var(--accent)] text-[var(--accent-ink)] hover:bg-[var(--accent-hover)] border border-transparent shadow-sm",
    secondary:
      "bg-[var(--surface)] text-[var(--ink)] border border-[var(--border-strong)] hover:bg-[var(--surface-muted)]",
    subtle:
      "bg-[var(--accent-soft)] text-[var(--accent)] border border-transparent hover:brightness-95",
    ghost:
      "bg-transparent text-[var(--ink-secondary)] border border-transparent hover:bg-[var(--surface-muted)] hover:text-[var(--ink)]",
    danger:
      "bg-red-600 text-white border border-transparent hover:bg-red-700 shadow-sm",
  };
  const sizes = {
    sm: "h-8 px-3 text-xs rounded-lg gap-1.5",
    md: "h-9.5 px-4 text-sm rounded-xl gap-2",
    lg: "h-11 px-5 text-sm rounded-xl gap-2 font-semibold",
    icon: "h-9 w-9 rounded-xl justify-center",
  };
  return (
    <button
      type={type}
      className={cn(
        "inline-flex items-center justify-center font-medium transition-all cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap",
        variants[variant],
        sizes[size],
        className
      )}
      {...props}
    />
  );
}

export function Badge({
  className,
  children,
}: {
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold tracking-tight whitespace-nowrap",
        className
      )}
    >
      {children}
    </span>
  );
}

export function CategoryBadge({ category }: { category: WasteCategory }) {
  const meta = CATEGORY_META[category];
  return (
    <Badge className={cn(meta.bgClass, meta.textClass, meta.borderClass)}>
      <span className={cn("h-1.5 w-1.5 rounded-full", meta.dotClass)} />
      {category}
    </Badge>
  );
}

export function ConditionBadge({ condition }: { condition: ConditionLevel }) {
  const meta = CONDITION_META[condition];
  return (
    <Badge className={cn(meta.bgClass, meta.textClass, meta.borderClass)}>
      {condition}
    </Badge>
  );
}

export function RecoveryBadge({
  suggestion,
}: {
  suggestion: RecoverySuggestion;
}) {
  const meta = RECOVERY_META[suggestion];
  return (
    <Badge className={cn(meta.bgClass, meta.textClass, meta.borderClass)}>
      {suggestion}
    </Badge>
  );
}

export function SeverityBadge({ severity }: { severity: AlertSeverity }) {
  const meta = SEVERITY_META[severity];
  return (
    <Badge className={cn(meta.bgClass, meta.textClass, meta.borderClass)}>
      <span className={cn("h-1.5 w-1.5 rounded-full", meta.dotClass)} />
      {severity}
    </Badge>
  );
}

export function AlertStatusBadge({ status }: { status: AlertStatus }) {
  const meta = ALERT_STATUS_META[status];
  return (
    <Badge className={cn(meta.bgClass, meta.textClass, meta.borderClass)}>
      {status}
    </Badge>
  );
}

export function ZoneStatusBadge({ status }: { status: ZoneStatus }) {
  const meta = ZONE_STATUS_META[status];
  return (
    <Badge className={cn(meta.bgClass, meta.textClass, meta.borderClass)}>
      <span className={cn("h-1.5 w-1.5 rounded-full", meta.dotClass)} />
      {status}
    </Badge>
  );
}

export function PageHeader({
  eyebrow,
  title,
  description,
  actions,
}: {
  eyebrow?: string;
  title: string;
  description?: string;
  actions?: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between mb-6">
      <div className="space-y-1">
        {eyebrow ? (
          <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[var(--accent)]">
            {eyebrow}
          </p>
        ) : null}
        <h1 className="text-2xl font-bold tracking-tight text-[var(--ink)] sm:text-[26px]">
          {title}
        </h1>
        {description ? (
          <p className="text-sm text-[var(--ink-muted)] max-w-2xl">
            {description}
          </p>
        ) : null}
      </div>
      {actions ? (
        <div className="flex flex-wrap items-center gap-2 shrink-0">{actions}</div>
      ) : null}
    </div>
  );
}

export function StatCard({
  label,
  value,
  sublabel,
  delta,
  deltaTone = "positive",
  icon,
  accentClass,
}: {
  label: string;
  value: string;
  sublabel?: string;
  delta?: string;
  deltaTone?: "positive" | "negative" | "neutral";
  icon: React.ReactNode;
  accentClass?: string;
}) {
  const deltaStyles = {
    positive: "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300",
    negative: "bg-rose-50 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300",
    neutral: "bg-[var(--surface-muted)] text-[var(--ink-secondary)]",
  };
  return (
    <Card className="p-4 sm:p-5 flex flex-col justify-between gap-3 transition-colors hover:border-[var(--border-strong)]">
      <div className="flex items-start justify-between gap-3">
        <span className="text-xs font-medium text-[var(--ink-muted)]">
          {label}
        </span>
        <div
          className={cn(
            "flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[var(--accent-soft)] text-[var(--accent)]",
            accentClass
          )}
        >
          {icon}
        </div>
      </div>
      <div className="space-y-1.5">
        <div className="text-2xl font-bold tracking-tight text-[var(--ink)] tabular-nums">
          {value}
        </div>
        <div className="flex items-center flex-wrap gap-2">
          {delta ? (
            <span
              className={cn(
                "rounded-md px-1.5 py-0.5 text-[11px] font-semibold tabular-nums",
                deltaStyles[deltaTone]
              )}
            >
              {delta}
            </span>
          ) : null}
          {sublabel ? (
            <span className="text-xs text-[var(--ink-muted)]">{sublabel}</span>
          ) : null}
        </div>
      </div>
    </Card>
  );
}

export function EmptyState({
  icon,
  title,
  description,
  action,
}: {
  icon: React.ReactNode;
  title: string;
  description: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-[var(--border-strong)] bg-[var(--surface-muted)]/50 px-6 py-12 text-center">
      <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-2xl bg-[var(--surface)] text-[var(--ink-muted)] border border-[var(--border)]">
        {icon}
      </div>
      <h3 className="text-sm font-semibold text-[var(--ink)]">{title}</h3>
      <p className="mt-1 max-w-sm text-xs text-[var(--ink-muted)]">
        {description}
      </p>
      {action ? <div className="mt-4">{action}</div> : null}
    </div>
  );
}

export function Skeleton({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        "animate-pulse rounded-xl bg-[var(--surface-muted)]",
        className
      )}
    />
  );
}

export function Drawer({
  open,
  onClose,
  title,
  subtitle,
  children,
  widthClass = "max-w-lg",
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  children: React.ReactNode;
  widthClass?: string;
}) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div
        className="fixed inset-0 bg-black/35 backdrop-blur-[2px]"
        onClick={onClose}
      />
      <aside
        className={cn(
          "relative z-10 flex h-full w-full flex-col border-l border-[var(--border)] bg-[var(--surface)] shadow-2xl",
          widthClass
        )}
      >
        <div className="flex items-start justify-between gap-3 border-b border-[var(--border)] px-5 py-4">
          <div className="min-w-0">
            <h2 className="text-base font-bold text-[var(--ink)] truncate">
              {title}
            </h2>
            {subtitle ? (
              <p className="text-xs text-[var(--ink-muted)] truncate mt-0.5">
                {subtitle}
              </p>
            ) : null}
          </div>
          <Button variant="ghost" size="icon" onClick={onClose} aria-label="Close drawer">
            <X className="h-4 w-4" />
          </Button>
        </div>
        <div className="flex-1 overflow-y-auto p-5">{children}</div>
      </aside>
    </div>
  );
}

export function Modal({
  open,
  onClose,
  title,
  subtitle,
  children,
  maxWidthClass = "max-w-lg",
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  children: React.ReactNode;
  maxWidthClass?: string;
}) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        className="fixed inset-0 bg-black/40 backdrop-blur-[2px]"
        onClick={onClose}
      />
      <div
        className={cn(
          "relative z-10 w-full rounded-2xl border border-[var(--border)] bg-[var(--surface)] shadow-2xl max-h-[90vh] flex flex-col",
          maxWidthClass
        )}
      >
        <div className="flex items-start justify-between gap-3 border-b border-[var(--border)] px-5 py-4">
          <div>
            <h2 className="text-base font-bold text-[var(--ink)]">{title}</h2>
            {subtitle ? (
              <p className="text-xs text-[var(--ink-muted)] mt-0.5">{subtitle}</p>
            ) : null}
          </div>
          <Button variant="ghost" size="icon" onClick={onClose} aria-label="Close modal">
            <X className="h-4 w-4" />
          </Button>
        </div>
        <div className="overflow-y-auto p-5">{children}</div>
      </div>
    </div>
  );
}

export function ToastViewport({
  toasts,
  onDismiss,
}: {
  toasts: Array<{
    id: string;
    title: string;
    description?: string;
    variant: "success" | "info" | "warning" | "error";
  }>;
  onDismiss: (id: string) => void;
}) {
  if (!toasts.length) return null;
  const styles = {
    success: {
      border: "border-emerald-200 dark:border-emerald-800",
      icon: <CheckCircle2 className="h-4 w-4 text-emerald-600 dark:text-emerald-400 shrink-0" />,
    },
    info: {
      border: "border-sky-200 dark:border-sky-800",
      icon: <Info className="h-4 w-4 text-sky-600 dark:text-sky-400 shrink-0" />,
    },
    warning: {
      border: "border-amber-200 dark:border-amber-800",
      icon: <AlertTriangle className="h-4 w-4 text-amber-600 dark:text-amber-400 shrink-0" />,
    },
    error: {
      border: "border-red-200 dark:border-red-800",
      icon: <AlertCircle className="h-4 w-4 text-red-600 dark:text-red-400 shrink-0" />,
    },
  };
  return (
    <div className="fixed bottom-4 right-4 z-[60] flex flex-col gap-2 max-w-sm w-full pointer-events-none no-print">
      {toasts.map((t) => (
        <div
          key={t.id}
          className={cn(
            "pointer-events-auto flex items-start gap-2.5 rounded-xl border bg-[var(--surface)] p-3.5 shadow-lg",
            styles[t.variant].border
          )}
        >
          {styles[t.variant].icon}
          <div className="min-w-0 flex-1">
            <p className="text-xs font-semibold text-[var(--ink)]">{t.title}</p>
            {t.description ? (
              <p className="text-[11px] text-[var(--ink-muted)] mt-0.5">
                {t.description}
              </p>
            ) : null}
          </div>
          <button
            onClick={() => onDismiss(t.id)}
            className="text-[var(--ink-muted)] hover:text-[var(--ink)] cursor-pointer"
            aria-label="Dismiss notification"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      ))}
    </div>
  );
}
