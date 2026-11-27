"use client";

import { AdminPageHeader } from "@/components/admin/page-header";

import { addDoc, collection } from "firebase/firestore";
import { useRouter } from "next/navigation";
import { db } from "@/lib/firebase/client";
import {
  TestimonialForm,
  type TestimonialData,
} from "@/components/admin/testimonial-form";

export default function NewTestimonialPage() {
  const router = useRouter();

  async function handleSubmit(data: TestimonialData) {
    await addDoc(collection(db, "testimonials"), data);
    router.push("/admin/testimonials");
  }

  return (
    <div className="max-w-3xl space-y-8">
      <AdminPageHeader title="New testimonial" back={{ href: "/admin/testimonials", label: "Testimonials" }} />
      <div>
        <TestimonialForm onSubmit={handleSubmit} />
      </div>
    </div>
  );
}
