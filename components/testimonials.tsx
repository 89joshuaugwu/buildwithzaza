"use client";

/* eslint-disable @next/next/no-img-element */
import { useEffect, useState } from "react";
import { collection, getDocs, limit, query } from "firebase/firestore";
import { db } from "@/lib/firebase/client";
import { ScrollReveal, RevealItem } from "./scroll-reveal";

interface Testimonial {
  id: string;
  name: string;
  role?: string;
  quote: string;
  avatarUrl?: string;
}

// Renders nothing until there's real testimonial data in Firestore — no
// placeholder quotes here on purpose. Add one from /admin/testimonials and
// this section switches itself on.
export function Testimonials() {
  const [items, setItems] = useState<Testimonial[]>([]);

  useEffect(() => {
    async function load() {
      try {
        const snap = await getDocs(query(collection(db, "testimonials"), limit(6)));
        setItems(snap.docs.map((d) => ({ id: d.id, ...d.data() }) as Testimonial));
      } catch {
        // Firestore not configured yet, or rules not published — the section stays hidden.
      }
    }
    load();
  }, []);

  if (items.length === 0) return null;

  return (
    <section aria-labelledby="testimonials-title" className="container-page section">
      <ScrollReveal className="max-w-2xl">
        <p className="eyebrow">In their words</p>
        <h2 id="testimonials-title" className="display-md mt-4">What working together is like.</h2>
      </ScrollReveal>
      <ScrollReveal stagger as="ul" className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {items.map((t) => (
          <RevealItem as="li" key={t.id}>
            <figure className="card flex h-full flex-col p-6 sm:p-8">
              <span aria-hidden="true" className="font-display text-5xl leading-none text-brand">&ldquo;</span>
              <blockquote className="mt-2 flex-1 text-base leading-relaxed text-fg">{t.quote}</blockquote>
              <figcaption className="mt-6 flex items-center gap-3 border-t border-border pt-6">
                {t.avatarUrl ? (
                  <img src={t.avatarUrl} alt="" className="h-10 w-10 rounded-full object-cover" loading="lazy" />
                ) : (
                  <span aria-hidden="true" className="grid h-10 w-10 place-items-center rounded-full bg-brand-soft font-display text-sm font-semibold text-brand">{t.name.slice(0, 1)}</span>
                )}
                <span className="text-sm">
                  <span className="block font-medium text-fg">{t.name}</span>
                  {t.role && <span className="block text-fg-muted">{t.role}</span>}
                </span>
              </figcaption>
            </figure>
          </RevealItem>
        ))}
      </ScrollReveal>
    </section>
  );
}
