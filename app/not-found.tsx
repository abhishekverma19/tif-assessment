import Link from "next/link";
import { Zap } from "lucide-react";

export default function NotFound() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-[var(--color-background)] gap-6">
      <div className="text-center space-y-4 animate-fade-in">
        <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-[var(--color-primary)] mb-2">
          <Zap className="w-8 h-8 text-white" />
        </div>
        <div>
          <h1 className="text-6xl font-bold gradient-text">404</h1>
          <p className="text-lg font-semibold text-[var(--color-foreground)] mt-2">Page not found</p>
          <p className="text-sm text-[var(--color-muted-foreground)] mt-1">
            The page you're looking for doesn't exist or has been moved.
          </p>
        </div>
        <Link
          href="/dashboard"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[var(--color-primary)] text-white text-sm font-medium hover:bg-[var(--color-primary)]/90 transition-all"
        >
          Return to Dashboard
        </Link>
      </div>
    </div>
  );
}
