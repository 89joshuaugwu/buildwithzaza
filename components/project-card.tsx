import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import type { Project } from "@/lib/data/projects";
import { ProjectCover } from "./project-cover";

export function categoryLabel(category: string) {
  return category === "client"
    ? "Client platform"
    : category === "venture"
      ? "Venture"
      : category === "collaboration"
        ? "Collaboration"
        : "Product";
}

export function ProjectCard({
  project,
  index,
  headingLevel: Heading = "h3",
  size = "md",
}: {
  project: Project;
  index: number;
  headingLevel?: "h2" | "h3";
  size?: "md" | "lg";
}) {
  return (
    <Link href={`/projects/${project.slug}`} className={`portfolio-item group item-${size}`}>
      <article>
        <div
          className={`folio-image ${project.images?.[0] && !project.images[0].startsWith("/") ? "framed" : ""}`}
        >
          <ProjectCover project={project} index={index} />
        </div>
        <div className="folio-title">
          <div>
            <p className="fine">
              {categoryLabel(project.category)}
              {project.stack?.length > 0 && <span> / {project.stack.slice(0, 2).join(" · ")}</span>}
            </p>
            <Heading>{project.title}</Heading>
          </div>
          <span className="round-arrow">
            <ArrowUpRight className="arrow" size={22} aria-hidden />
          </span>
        </div>
        <p className="line-clamp-2 text-fg-muted">{project.summary}</p>
      </article>
    </Link>
  );
}
