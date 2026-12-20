"use client";

import { Printer } from "lucide-react";

export function PrintButton({ label }: { label: string }) {
  return (
    <button
      type="button"
      onClick={() => window.print()}
      className="print:hidden inline-flex items-center gap-1.5 px-4 py-2 rounded bg-sage-dark hover:bg-amber-accent text-cream-card text-xs font-semibold"
    >
      <Printer className="w-4 h-4" />
      <span>{label}</span>
    </button>
  );
}
