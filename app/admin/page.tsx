"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { collection, getCountFromServer, query, where } from "firebase/firestore";
import { db } from "@/lib/firebase/client";
import { ArrowUpRight, FolderKanban, Mail, Plus, Quote, Settings2, ShoppingBag } from "lucide-react";
import { AdminError, AdminPageHeader } from "@/components/admin/page-header";

type Counts = { projects: number; unread: number; testimonials: number; products: number };

export default function AdminOverviewPage() {
  const [counts, setCounts] = useState<Counts | null>(null);
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    async function load() {
      setFailed(false);
      setCounts(null);
      try {
        const [projects, unread, testimonials, products] = await Promise.all([
          getCountFromServer(collection(db, "projects")),
          getCountFromServer(query(collection(db, "messages"), where("read", "==", false))),
          getCountFromServer(collection(db, "testimonials")),
          getCountFromServer(collection(db, "products")),
        ]);
        setCounts({ projects: projects.data().count, unread: unread.data().count, testimonials: testimonials.data().count, products: products.data().count });
      } catch {
        // Firestore not configured yet, or rules not published.
        setFailed(true);
      }
    }
    load();
  }, [attempt]);

  const cards = [
    { label: "Projects", value: counts?.projects, href: "/admin/projects", icon: FolderKanban },
    { label: "Unread messages", value: counts?.unread, href: "/admin/messages", icon: Mail, highlight: !!counts?.unread },
    { label: "Testimonials", value: counts?.testimonials, href: "/admin/testimonials", icon: Quote },
    { label: "Products", value: counts?.products, href: "/admin/products", icon: ShoppingBag },
  ];

  const hour = new Date().getHours();
  const greeting = hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening";

  return (
    <div className="space-y-10">
      <AdminPageHeader
        eyebrow="Admin workspace"
        title={`${greeting}, Joshua.`}
        description="Keep the public site current without touching code."
        actions={<Link href="/admin/profile" className="btn btn-secondary btn-sm"><Settings2 size={16} aria-hidden="true" /> Site settings</Link>}
      />

      {failed && <AdminError message="Counts couldn't load. Check your connection or that the Firestore rules are published." onRetry={() => setAttempt((a) => a + 1)} />}

      <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map(({ label, value, href, icon: Icon, highlight }, i) => (
          <li key={label} className="fade-up" style={{ ["--d" as string]: `${i * 60}ms` }}>
            <Link href={href} className="group card card-interactive flex h-full flex-col p-6">
              <span className="flex items-center justify-between">
                <span className={`grid h-10 w-10 place-items-center rounded-sm ${highlight ? "bg-brand text-brand-fg" : "bg-brand-soft text-brand"}`}><Icon size={18} aria-hidden="true" /></span>
                <ArrowUpRight size={18} className="arrow text-fg-muted group-hover:text-brand" aria-hidden="true" />
              </span>
              <span className="mt-8 font-display text-4xl font-semibold tabular-nums tracking-[-0.03em]">
                {failed ? "—" : value === undefined ? <span className="skeleton inline-block h-9 w-12 align-middle" aria-label="Loading" /> : value}
              </span>
              <span className="mt-1 text-sm text-fg-muted">{label}</span>
            </Link>
          </li>
        ))}
      </ul>

      {counts && counts.projects === 0 && !failed && (
        <p className="alert bg-surface-raised text-fg-muted">
          Projects at 0 just means Firestore hasn&apos;t been seeded yet — the live site still shows the built-in fallback list. Run the seed scripts when you&apos;re ready (see <code className="kbd">scripts/README.md</code>).
        </p>
      )}

      <section aria-labelledby="quick-title">
        <h2 id="quick-title" className="font-display text-xl font-semibold">Quick actions</h2>
        <ul className="mt-4 grid gap-3 sm:grid-cols-3">
          {[
            { href: "/admin/projects/new", label: "Add a project", body: "Publish a new case study" },
            { href: "/admin/products/new", label: "List a product", body: "Sell code or share a resource" },
            { href: "/admin/testimonials/new", label: "Add a testimonial", body: "Real words from a real client" },
          ].map((a) => (
            <li key={a.href}>
              <Link href={a.href} className="group card flex items-center gap-4 p-4 transition-colors duration-150 hover:border-border-strong">
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-sm border border-border text-fg-muted group-hover:border-brand group-hover:text-brand"><Plus size={18} aria-hidden="true" /></span>
                <span><span className="block text-sm font-medium">{a.label}</span><span className="block text-sm text-fg-muted">{a.body}</span></span>
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
