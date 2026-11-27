"use client";

import { AdminEmpty, AdminPageHeader, FormSkeleton } from "@/components/admin/page-header";
import Link from "next/link";
import { SearchX } from "lucide-react";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { doc, getDoc, setDoc, deleteDoc } from "firebase/firestore";
import { db } from "@/lib/firebase/client";
import { ProjectForm } from "@/components/admin/project-form";
import type { Project } from "@/lib/data/projects";

export default function EditProjectPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const [project, setProject] = useState<Project | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
      const snap = await getDoc(doc(db, "projects", params.id));
      if (snap.exists()) {
        setProject({ slug: snap.id, ...snap.data() } as Project);
      }
      } catch {
        // fall through to the not-found state
      }
      setLoading(false);
    }
    load();
  }, [params.id]);

  async function handleSubmit(data: Project) {
    const { slug, ...rest } = data;
    await setDoc(doc(db, "projects", slug), rest);
    router.push("/admin/projects");
  }

  async function handleDelete() {
    if (!confirm(`Delete "${project?.title}"? This can't be undone.`)) return;
    await deleteDoc(doc(db, "projects", params.id));
    router.push("/admin/projects");
  }

  if (loading) return <div className="max-w-3xl space-y-8"><AdminPageHeader title="Edit project" back={{ href: "/admin/projects", label: "Projects" }} /><FormSkeleton /></div>;
  if (!project) return <div className="max-w-3xl space-y-8"><AdminPageHeader title="Edit project" back={{ href: "/admin/projects", label: "Projects" }} /><AdminEmpty icon={<SearchX size={20} aria-hidden="true" />} title="Project not found" body="It may have been deleted, or the link is wrong." action={<Link href="/admin/projects" className="btn btn-secondary btn-sm">Back to projects</Link>} /></div>;

  return (
    <div className="max-w-3xl space-y-8">
      <AdminPageHeader title="Edit project" back={{ href: "/admin/projects", label: "Projects" }} />
      <div>
        <ProjectForm
          initial={project}
          slugLocked
          onSubmit={handleSubmit}
          onDelete={handleDelete}
        />
      </div>
    </div>
  );
}
