import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import type { Project } from "@/lib/data/projects";
import { ScrollReveal, RevealItem } from "./scroll-reveal";
import { SectionHeader } from "./section-header";
import { ProjectCard } from "./project-card";

export function SelectedWork({ projects }: { projects: Project[] }) {
  return (
    <section aria-labelledby="work-title" className="container-page section">
      <SectionHeader
        id="work-title"
        eyebrow="Selected work"
        title="Useful products, shipped into the real world."
        description="A few of the platforms I've designed, built and kept running — each one solving a specific problem for specific people."
        action={<Link href="/projects" className="btn btn-secondary group hidden md:inline-flex">See every project <ArrowUpRight size={16} className="arrow" aria-hidden="true" /></Link>}
      />
      <ScrollReveal stagger as="ul" className="mt-12 grid gap-6 md:grid-cols-2">
        {projects.map((project, index) => (
          <RevealItem as="li" key={project.slug}>
            <ProjectCard project={project} index={index} size="lg" />
          </RevealItem>
        ))}
      </ScrollReveal>
      <Link href="/projects" className="btn btn-secondary mt-8 w-full md:hidden">See every project <ArrowUpRight size={16} aria-hidden="true" /></Link>
    </section>
  );
}
