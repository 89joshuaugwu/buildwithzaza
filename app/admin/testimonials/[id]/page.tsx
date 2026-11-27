"use client";

import { AdminEmpty, AdminPageHeader, FormSkeleton } from "@/components/admin/page-header";
import Link from "next/link";
import { SearchX } from "lucide-react";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { doc, getDoc, updateDoc, deleteDoc } from "firebase/firestore";
import { db } from "@/lib/firebase/client";
import {
  TestimonialForm,
  type TestimonialData,
} from "@/components/admin/testimonial-form";

export default function EditTestimonialPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const [data, setData] = useState<TestimonialData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
      const snap = await getDoc(doc(db, "testimonials", params.id));
      if (snap.exists()) setData(snap.data() as TestimonialData);
      } catch {
        // fall through to the not-found state
      }
      setLoading(false);
    }
    load();
  }, [params.id]);

  async function handleSubmit(updated: TestimonialData) {
    await updateDoc(doc(db, "testimonials", params.id), { ...updated });
    router.push("/admin/testimonials");
  }

  async function handleDelete() {
    if (!confirm(`Delete the testimonial from ${data?.name ?? "this person"}? This can't be undone.`)) return;
    await deleteDoc(doc(db, "testimonials", params.id));
    router.push("/admin/testimonials");
  }

  if (loading) return <div className="max-w-3xl space-y-8"><AdminPageHeader title="Edit testimonial" back={{ href: "/admin/testimonials", label: "Testimonials" }} /><FormSkeleton /></div>;
  if (!data) return <div className="max-w-3xl space-y-8"><AdminPageHeader title="Edit testimonial" back={{ href: "/admin/testimonials", label: "Testimonials" }} /><AdminEmpty icon={<SearchX size={20} aria-hidden="true" />} title="Not found" body="It may have been deleted, or the link is wrong." action={<Link href="/admin/testimonials" className="btn btn-secondary btn-sm">Back to testimonials</Link>} /></div>;

  return (
    <div className="max-w-3xl space-y-8">
      <AdminPageHeader title="Edit testimonial" back={{ href: "/admin/testimonials", label: "Testimonials" }} />
      <div>
        <TestimonialForm
          initial={data}
          onSubmit={handleSubmit}
          onDelete={handleDelete}
        />
      </div>
    </div>
  );
}
