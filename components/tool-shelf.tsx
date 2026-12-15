import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import type { Project } from "@/lib/data/projects";
import { tools } from "@/lib/data/tools";
import { ScrollReveal } from "./scroll-reveal";
import { ProjectCover } from "./project-cover";

export function ToolShelf({ projects }: { projects: Project[] }) {
  return (
    <section className="shelf" aria-labelledby="tools-heading">
      <div className="section container-page shelf-grid">
        <ScrollReveal className="shelf-intro">
          <p className="eyebrow">BuildWithZaza</p>
          <h2 id="tools-heading" className="headline">
            Developer tools<span>.</span>
          </h2>
          <p className="lead">
            I built these for two checks I make before sharing my work. What’s in the code? What’s in the file?
          </p>
          <a
            className="link-underline inline-flex items-center gap-2"
            href="https://github.com/89joshuaugwu"
            rel="noreferrer"
            target="_blank"
          >
            More on GitHub <ArrowUpRight size={16} className="arrow" />
          </a>
        </ScrollReveal>
        <ScrollReveal as="ul" stagger className="tool-list">
          {tools.map((tool) => {
            const project = projects.find((p) => p.slug === tool.slug) ?? tool;
            return (
              <li key={project.slug}>
                <Link href={`/projects/${project.slug}`} className="group">
                  <ProjectCover project={project} />
                  <div>
                    <h3>{project.title}</h3>
                    <p>{project.summary}</p>
                  </div>
                  <ArrowUpRight className="arrow" />
                </Link>
              </li>
            );
          })}
        </ScrollReveal>
      </div>
    </section>
  );
}
