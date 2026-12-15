import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import type { Project } from "@/lib/data/projects";
import { ScrollReveal } from "./scroll-reveal";
import { ProjectCard } from "./project-card";

export function SelectedWork({ projects }: { projects: Project[] }) {
  return (
    <section id="work" aria-labelledby="work-title" className="section container-page">
      <ScrollReveal className="section-top">
        <div>
          <p className="eyebrow">Portfolio</p>
          <h2 id="work-title" className="headline">
            Selected work<span>.</span>
          </h2>
        </div>
        <Link className="btn btn-secondary" href="/projects">
          All projects <ArrowUpRight size={17} className="arrow" />
        </Link>
      </ScrollReveal>
      <ScrollReveal as="ul" stagger className="work-grid">
        {projects.map((p, i) => (
          <li key={p.slug}>
            <ProjectCard project={p} index={i} size="lg" />
          </li>
        ))}
      </ScrollReveal>
    </section>
  );
}
