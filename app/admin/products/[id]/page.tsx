"use client";

import { AdminEmpty, AdminPageHeader, FormSkeleton } from "@/components/admin/page-header";
import Link from "next/link";
import { SearchX } from "lucide-react";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { doc, getDoc, updateDoc, deleteDoc } from "firebase/firestore";
import { auth, db } from "@/lib/firebase/client";
import { ProductForm, type ProductData } from "@/components/admin/product-form";

export default function EditProductPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const [data, setData] = useState<ProductData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
      const snap = await getDoc(doc(db, "products", params.id));
      if (snap.exists()) setData(snap.data() as ProductData);
      } catch {
        // fall through to the not-found state
      }
      setLoading(false);
    }
    load();
  }, [params.id]);

  async function handleSubmit(updated: ProductData) {
    const { accessCode, ...product } = updated;
    if (product.restricted && accessCode === "" && !data?.restricted) throw new Error("An access code is required for restricted products.");
    await updateDoc(doc(db, "products", params.id), product);
    if (accessCode || product.restricted !== data?.restricted) await fetch("/api/product-access/admin", { method: "POST", headers: { "Content-Type": "application/json", Authorization: `Bearer ${await auth.currentUser?.getIdToken()}` }, body: JSON.stringify({ productId: params.id, accessCode, restricted: product.restricted }) });
    router.push("/admin/products");
  }

  async function handleDelete() {
    if (!confirm(`Delete "${data?.title}"? Existing buyers keep their download link either way.`)) return;
    await deleteDoc(doc(db, "products", params.id));
    router.push("/admin/products");
  }

  if (loading) return <div className="max-w-3xl space-y-8"><AdminPageHeader title="Edit product" back={{ href: "/admin/products", label: "Shop" }} /><FormSkeleton /></div>;
  if (!data) return <div className="max-w-3xl space-y-8"><AdminPageHeader title="Edit product" back={{ href: "/admin/products", label: "Shop" }} /><AdminEmpty icon={<SearchX size={20} aria-hidden="true" />} title="Not found" body="It may have been deleted, or the link is wrong." action={<Link href="/admin/products" className="btn btn-secondary btn-sm">Back to shop</Link>} /></div>;

  return (
    <div className="max-w-3xl space-y-8">
      <AdminPageHeader title="Edit product" back={{ href: "/admin/products", label: "Shop" }} />
      <div>
        <ProductForm initial={data} onSubmit={handleSubmit} onDelete={handleDelete} />
      </div>
    </div>
  );
}
