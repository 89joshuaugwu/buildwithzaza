import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, ArrowUpRight } from "lucide-react";

export const metadata: Metadata = { title: "Page not found" };

export default function NotFound() {
  return (
    <main className="hero-glow">
      <section className="container-page flex min-h-[70svh] flex-col justify-center py-24">
        <p className="eyebrow">Error 404</p>
        <h1 className="display-lg mt-6 max-w-3xl">This page didn&apos;t ship — or it moved.</h1>
        <p className="lead mt-6 max-w-xl">The link may be old or mistyped. Here are the places people usually look for.</p>
        <div className="mt-10 flex flex-wrap gap-3">
          <Link href="/" className="btn btn-primary"><ArrowLeft size={16} aria-hidden="true" /> Back home</Link>
          <Link href="/projects" className="btn btn-secondary">Browse the work <ArrowUpRight size={16} className="arrow" aria-hidden="true" /></Link>
          <Link href="/contact" className="btn btn-ghost">Report a broken link</Link>
        </div>
      </section>
    </main>
  );
}
