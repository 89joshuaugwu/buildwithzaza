"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { collection, onSnapshot } from "firebase/firestore";
import { db } from "@/lib/firebase/client";
import { Lock, Package, Plus } from "lucide-react";
import type { ProductData } from "@/components/admin/product-form";
import { AdminEmpty, AdminError, AdminPageHeader } from "@/components/admin/page-header";

export default function AdminProductsPage() {
  const [items, setItems] = useState<(ProductData & { id: string })[]>([]);
  const [status, setStatus] = useState<"loading" | "ready" | "error">("loading");

  useEffect(() => {
    return onSnapshot(
      collection(db, "products"),
      (snap) => { setItems(snap.docs.map((d) => ({ id: d.id, ...d.data() }) as ProductData & { id: string })); setStatus("ready"); },
      () => setStatus("error")
    );
  }, []);

  return (
    <div className="space-y-8">
      <AdminPageHeader
        eyebrow="Commerce"
        title="Shop"
        description="Source code and resources listed on /shop."
        actions={<Link href="/admin/products/new" className="btn btn-primary btn-sm"><Plus size={16} aria-hidden="true" /> New product</Link>}
      />
      {status === "loading" && (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3" role="status" aria-label="Loading">
          {[0, 1, 2].map((i) => <div key={i} className="card p-2"><div className="skeleton aspect-[16/10] w-full rounded-md" /><div className="p-3"><div className="skeleton h-5 w-2/3" /><div className="skeleton mt-2 h-4 w-1/3" /></div></div>)}
        </div>
      )}
      {status === "error" && <AdminError message="Products couldn't load. Check your connection or that the Firestore rules are published." />}
      {status === "ready" && items.length === 0 && (
        <AdminEmpty
          icon={<Package size={20} aria-hidden="true" />}
          title="Nothing listed yet"
          body={<>/shop shows an &ldquo;opening soon&rdquo; message until you add a product here.</>}
          action={<Link href="/admin/products/new" className="btn btn-primary btn-sm"><Plus size={16} aria-hidden="true" /> List your first product</Link>}
        />
      )}
      {status === "ready" && items.length > 0 && (
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((p) => (
            <li key={p.id}>
              <Link href={`/admin/products/${p.id}`} className="group card card-interactive flex h-full flex-col p-2">
                {p.previewImages?.[0] ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={p.previewImages[0]} alt="" className="aspect-[16/10] w-full rounded-md object-cover object-top" loading="lazy" />
                ) : (
                  <span aria-hidden="true" className="grid aspect-[16/10] place-items-center rounded-md bg-surface-raised text-fg-muted"><Package size={24} /></span>
                )}
                <span className="flex flex-1 flex-col p-3">
                  <span className="flex items-start justify-between gap-3">
                    <span className="text-base font-medium">{p.title}</span>
                    <span className={`shrink-0 text-xs font-medium ${p.published === false ? "text-fg-muted" : "text-success"}`}>{p.published === false ? "Draft" : "Published"}</span>
                  </span>
                  <span className="mt-1 flex items-center gap-2 text-sm text-fg-muted">
                    {p.pricing === "free" ? "Free" : `₦${Number(p.price).toLocaleString()}`}
                    {p.restricted && <><span aria-hidden="true">·</span><Lock size={12} aria-hidden="true" /> Restricted</>}
                  </span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
