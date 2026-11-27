"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { collection, onSnapshot, orderBy, query } from "firebase/firestore";
import { db } from "@/lib/firebase/client";
import { ChevronRight, FolderKanban, Plus } from "lucide-react";
import type { Project } from "@/lib/data/projects";
import { AdminEmpty, AdminError, AdminListSkeleton, AdminPageHeader } from "@/components/admin/page-header";

const CATEGORY: Record<string, string> = { client: "Client work", product: "Own build", venture: "Venture", collaboration: "Collaboration" };

export default function AdminProjectsPage() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [status, setStatus] = useState<"loading" | "ready" | "error">("loading");

  useEffect(() => {
    const q = query(collection(db, "projects"), orderBy("order"));
    return onSnapshot(
      q,
      (snap) => { setProjects(snap.docs.map((d) => ({ slug: d.id, ...d.data() }) as Project)); setStatus("ready"); },
      () => setStatus("error")
    );
  }, []);

  return (
    <div className="space-y-8">
      <AdminPageHeader
        eyebrow="Content"
        title="Projects"
        description={status === "ready" ? `${projects.length} ${projects.length === 1 ? "project" : "projects"} in Firestore` : "Case studies shown on the public site"}
        actions={<Link href="/admin/projects/new" className="btn btn-primary btn-sm"><Plus size={16} aria-hidden="true" /> New project</Link>}
      />
      {status === "loading" && <AdminListSkeleton />}
      {status === "error" && <AdminError message="Projects couldn't load. Check your connection or that the Firestore rules are published." />}
      {status === "ready" && projects.length === 0 && (
        <AdminEmpty
          icon={<FolderKanban size={20} aria-hidden="true" />}
          title="No projects in Firestore yet"
          body={<>The live site is still showing the built-in list. Run <code className="kbd">scripts/seed-projects.mjs</code> to bring them all in at once, or start from scratch.</>}
          action={<Link href="/admin/projects/new" className="btn btn-primary btn-sm"><Plus size={16} aria-hidden="true" /> Add your first project</Link>}
        />
      )}
      {status === "ready" && projects.length > 0 && (
        <ul className="card divide-y divide-border overflow-hidden">
          {projects.map((p) => (
            <li key={p.slug}>
              <Link href={`/admin/projects/${p.slug}`} className="group flex items-center gap-4 p-4 transition-colors duration-150 hover:bg-surface-raised">
                {p.images?.[0] ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={p.images[0]} alt="" className="h-12 w-16 shrink-0 rounded-sm object-cover object-top" loading="lazy" />
                ) : (
                  <span aria-hidden="true" className="grid h-12 w-16 shrink-0 place-items-center rounded-sm bg-surface-raised font-display text-sm font-medium text-fg-muted">{p.title.slice(0, 2)}</span>
                )}
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-base font-medium">{p.title}</span>
                  <span className="mt-0.5 block truncate text-sm text-fg-muted">
                    {CATEGORY[p.category] ?? p.category} · #{p.order}
                    {p.featured ? " · Featured" : ""}
                    {p.ventureSpotlight ? " · Venture spotlight" : ""}
                  </span>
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
