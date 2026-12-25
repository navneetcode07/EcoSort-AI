"use client";

import React, { useEffect } from "react";
import { AlertTriangle, RotateCcw } from "lucide-react";
import { Button, Card } from "@/components/ui";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("EcoSort AI Route Error:", error);
  }, [error]);

  return (
    <div className="min-h-screen bg-[var(--bg)] flex items-center justify-center p-6">
      <Card className="max-w-md w-full p-6 text-center space-y-4">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-red-50 text-red-600 dark:bg-red-950/60 dark:text-red-300">
          <AlertTriangle className="h-6 w-6" />
        </div>
        <div>
          <h2 className="text-lg font-bold text-[var(--ink)]">
            Something interrupted this module
          </h2>
          <p className="mt-1 text-xs text-[var(--ink-muted)]">
            {error.message || "An unexpected client error occurred while rendering telemetry."}
          </p>
        </div>
        <Button onClick={reset} className="mx-auto">
          <RotateCcw className="h-4 w-4" />
          Try again
        </Button>
      </Card>
    </div>
  );
}
