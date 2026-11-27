import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { ScrollReveal } from "./scroll-reveal";

export function ContactCta({ title = "Need a product partner who can take it all the way to launch?" }: { title?: string }) {
  return (
    <section aria-labelledby="cta-title" className="container-page section">
      <ScrollReveal>
        <div className="relative overflow-hidden rounded-lg bg-ink px-6 py-12 text-paper sm:px-12 sm:py-16 lg:px-16 lg:py-20">
          <div aria-hidden="true" className="absolute inset-0 opacity-60 [background-image:linear-gradient(rgba(255,255,255,.05)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,.05)_1px,transparent_1px)] [background-size:48px_48px] [mask-image:radial-gradient(ellipse_at_top_right,black,transparent_70%)]" />
          <div aria-hidden="true" className="absolute -right-24 -top-24 h-72 w-72 rounded-full bg-indigo/40 blur-3xl" />
          <div className="relative grid gap-10 lg:grid-cols-12 lg:items-end">
            <div className="lg:col-span-8">
              <p className="flex items-center gap-2 text-xs font-medium uppercase tracking-[0.08em] text-amber"><span className="h-2 w-2 rounded-full bg-amber" aria-hidden="true" /> A focused collaboration</p>
              <h2 id="cta-title" className="mt-6 font-display text-[clamp(2rem,4.5vw,3.5rem)] font-semibold leading-[1.05] tracking-[-0.03em]">{title}</h2>
            </div>
            <div className="lg:col-span-4">
              <p className="text-base leading-relaxed text-paper/70">For client platforms, product prototypes, and systems that need clarity as much as code.</p>
              <div className="mt-8 flex flex-wrap gap-3">
                <Link href="/hire" className="btn btn-accent group">Start a project <ArrowUpRight size={16} className="arrow" aria-hidden="true" /></Link>
                <Link href="/contact" className="btn border-white/25 text-paper hover:border-white">Send a message</Link>
              </div>
            </div>
          </div>
        </div>
      </ScrollReveal>
    </section>
  );
}
