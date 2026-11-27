import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import type { Project } from "@/lib/data/projects";
import { ProjectCover } from "./project-cover";

export function categoryLabel(category: string) {
  return category === "client" ? "Client platform" : category === "venture" ? "Venture" : category === "collaboration" ? "Collaboration" : "Product";
}

export function ProjectCard({ project, index, headingLevel = "h3", size = "md" }: { project: Project; index: number; headingLevel?: "h2" | "h3"; size?: "md" | "lg" }) {
  const Heading = headingLevel;
  return (
    <Link href={`/projects/${project.slug}`} className="group block h-full rounded-md">
      <article className="card card-interactive flex h-full flex-col p-2">
        <ProjectCover project={project} index={index} />
        <div className="flex flex-1 flex-col px-3 pb-4 pt-5">
          <div className="flex items-center justify-between gap-4 text-xs font-medium uppercase tracking-[0.08em] text-fg-muted">
            <span>{categoryLabel(project.category)}</span>
            <span className="tabular-nums">{String(project.order).padStart(2, "0")}</span>
          </div>
          <Heading className={`mt-3 flex items-start justify-between gap-4 font-display font-semibold tracking-[-0.02em] ${size === "lg" ? "text-2xl sm:text-3xl" : "text-xl sm:text-2xl"}`}>
            {project.title}
            <ArrowUpRight size={22} className="arrow mt-1 shrink-0 text-fg-muted group-hover:text-brand" aria-hidden="true" />
          </Heading>
          <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-fg-muted sm:text-base">{project.summary}</p>
          {project.stack?.length > 0 && (
            <p className="mt-auto pt-5 text-xs text-fg-muted">{project.stack.slice(0, 4).join(" · ")}</p>
          )}
        </div>
      </article>
    </Link>
  );
}
