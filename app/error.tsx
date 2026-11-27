"use client";

import { useEffect } from "react";
import Link from "next/link";
import { RotateCcw } from "lucide-react";

export default function ErrorPage({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <main className="container-page flex min-h-[70svh] flex-col justify-center py-24">
      <p className="eyebrow">Something broke</p>
      <h1 className="display-md mt-6 max-w-2xl">This page hit an error while loading.</h1>
      <p className="lead mt-6 max-w-xl">It&apos;s usually temporary. Try again, and if it keeps happening, let me know which page it was.</p>
      <div className="mt-10 flex flex-wrap gap-3">
        <button type="button" onClick={reset} className="btn btn-primary"><RotateCcw size={16} aria-hidden="true" /> Try again</button>
        <Link href="/" className="btn btn-secondary">Back home</Link>
      </div>
      {error.digest && <p className="mt-8 text-xs text-fg-muted">Reference: <span className="kbd">{error.digest}</span></p>}
    </main>
  );
}
