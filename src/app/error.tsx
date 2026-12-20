"use client";

import Link from "next/link";

export default function ErrorBoundary({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="max-w-lg mx-auto px-4 py-12">
      <div className="bg-cream-card border border-olive-border rounded p-6 space-y-3">
        <h2 className="font-serif text-xl font-semibold text-olive-text">
          Something went wrong
        </h2>
        <p className="text-xs sm:text-sm text-olive-muted break-words">
          {error?.message || "An unexpected client error occurred."}
        </p>
        <div className="flex gap-2 pt-1">
          <button
            type="button"
            onClick={() => reset()}
            className="px-4 py-2 rounded bg-sage-dark hover:bg-amber-accent text-cream-card text-xs font-semibold"
          >
            Try Again
          </button>
          <Link
            href="/"
            className="px-4 py-2 rounded border border-olive-border bg-cream text-xs font-medium"
          >
            Back to Home
          </Link>
        </div>
      </div>
    </div>
  );
}
