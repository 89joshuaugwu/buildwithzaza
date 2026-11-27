"use client";

import { ArrowUp } from "lucide-react";

export function BackToTop() {
  return (
    <button
      type="button"
      onClick={() => {
        const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        window.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" });
        document.getElementById("content")?.focus({ preventScroll: true });
      }}
      className="group inline-flex min-h-11 items-center gap-2 rounded-sm font-medium text-fg hover:text-brand"
    >
      Back to top
      <ArrowUp size={16} className="transition-transform duration-200 ease-out group-hover:-translate-y-0.5" aria-hidden="true" />
    </button>
  );
}
