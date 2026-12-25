"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useApp } from "@/context/AppContext";
import { BrandMark } from "@/components/layout/BrandMark";

export default function HomePage() {
  const { hydrated, session } = useApp();
  const router = useRouter();

  useEffect(() => {
    if (!hydrated) return;
    if (session) {
      router.replace("/dashboard");
    } else {
      router.replace("/login");
    }
  }, [hydrated, session, router]);

  return (
    <div className="min-h-screen bg-[var(--bg)] bg-civic-grid flex flex-col items-center justify-center gap-3">
      <BrandMark size={48} />
      <div className="text-sm font-semibold text-[var(--ink)]">
        Loading EcoSort AI…
      </div>
      <div className="text-xs text-[var(--ink-muted)]">
        Preparing MetroVerde municipal command workspace
      </div>
    </div>
  );
}
