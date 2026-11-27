"use client";

import { AdminPageHeader } from "@/components/admin/page-header";

import { doc, setDoc } from "firebase/firestore";
import { useRouter } from "next/navigation";
import { db } from "@/lib/firebase/client";
import { ProjectForm } from "@/components/admin/project-form";
import type { Project } from "@/lib/data/projects";

export default function NewProjectPage() {
  const router = useRouter();

  async function handleSubmit(data: Project) {
    const { slug, ...rest } = data;
    await setDoc(doc(db, "projects", slug), rest);
    router.push("/admin/projects");
  }

  return (
    <div className="max-w-3xl space-y-8">
      <AdminPageHeader title="New project" back={{ href: "/admin/projects", label: "Projects" }} />
      <div>
        <ProjectForm onSubmit={handleSubmit} />
      </div>
    </div>
  );
}
