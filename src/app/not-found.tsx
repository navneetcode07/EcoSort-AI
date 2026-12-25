import Link from "next/link";
import { ArrowLeft, Compass } from "lucide-react";
import { Button, Card } from "@/components/ui";

export default function NotFoundPage() {
  return (
    <div className="min-h-screen bg-[var(--bg)] bg-civic-grid flex items-center justify-center p-6">
      <Card className="max-w-md w-full p-8 text-center space-y-4">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[var(--accent-soft)] text-[var(--accent)]">
          <Compass className="h-6 w-6" />
        </div>
        <div>
          <p className="text-xs font-mono font-semibold text-[var(--accent)]">404</p>
          <h1 className="mt-1 text-xl font-bold text-[var(--ink)]">
            Module route not found
          </h1>
          <p className="mt-1 text-xs text-[var(--ink-muted)]">
            The EcoSort AI view you requested doesn&apos;t exist or may have moved.
          </p>
        </div>
        <Link href="/dashboard" className="inline-block">
          <Button>
            <ArrowLeft className="h-4 w-4" />
            Return to City Dashboard
          </Button>
        </Link>
      </Card>
    </div>
  );
}
