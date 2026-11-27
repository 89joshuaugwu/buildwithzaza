"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { collection, onSnapshot } from "firebase/firestore";
import { db } from "@/lib/firebase/client";
import { ChevronRight, Plus, Quote } from "lucide-react";
import type { TestimonialData } from "@/components/admin/testimonial-form";
import { AdminEmpty, AdminError, AdminListSkeleton, AdminPageHeader } from "@/components/admin/page-header";

export default function AdminTestimonialsPage() {
  const [items, setItems] = useState<(TestimonialData & { id: string })[]>([]);
  const [status, setStatus] = useState<"loading" | "ready" | "error">("loading");

  useEffect(() => {
    return onSnapshot(
      collection(db, "testimonials"),
      (snap) => { setItems(snap.docs.map((d) => ({ id: d.id, ...d.data() }) as TestimonialData & { id: string })); setStatus("ready"); },
      () => setStatus("error")
    );
  }, []);

  return (
    <div className="space-y-8">
      <AdminPageHeader
        eyebrow="Content"
        title="Testimonials"
        description="Only real quotes. The public section stays hidden until there's at least one."
        actions={<Link href="/admin/testimonials/new" className="btn btn-primary btn-sm"><Plus size={16} aria-hidden="true" /> New testimonial</Link>}
      />
      {status === "loading" && <AdminListSkeleton rows={3} />}
      {status === "error" && <AdminError message="Testimonials couldn't load. Check your connection or that the Firestore rules are published." />}
      {status === "ready" && items.length === 0 && (
        <AdminEmpty
          icon={<Quote size={20} aria-hidden="true" />}
          title="No testimonials yet"
          body="The site hides this section until there's a real one. Add your first when a client gives you their words — nothing is fabricated here on purpose."
          action={<Link href="/admin/testimonials/new" className="btn btn-primary btn-sm"><Plus size={16} aria-hidden="true" /> Add a testimonial</Link>}
        />
      )}
      {status === "ready" && items.length > 0 && (
        <ul className="card divide-y divide-border overflow-hidden">
          {items.map((t) => (
            <li key={t.id}>
              <Link href={`/admin/testimonials/${t.id}`} className="group flex items-center gap-4 p-4 transition-colors duration-150 hover:bg-surface-raised">
                {t.avatarUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={t.avatarUrl} alt="" className="h-10 w-10 shrink-0 rounded-full object-cover" loading="lazy" />
                ) : (
                  <span aria-hidden="true" className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-brand-soft text-sm font-medium text-brand">{t.name.slice(0, 1)}</span>
                )}
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-base font-medium">{t.name}{t.role && <span className="font-normal text-fg-muted"> · {t.role}</span>}</span>
                  <span className="mt-0.5 block truncate text-sm text-fg-muted">&ldquo;{t.quote}&rdquo;</span>
                </span>
                <ChevronRight size={18} className="shrink-0 text-fg-muted transition-transform duration-200 ease-out group-hover:translate-x-0.5" aria-hidden="true" />
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
