import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import type { Project } from "@/lib/data/projects";
import { ProjectCover } from "./project-cover";
import { ScrollReveal } from "./scroll-reveal";

export function Ventures({ projects, showIntro = true }: { projects: Project[]; showIntro?: boolean }) {
  if (!projects.length) return null;
  const Heading = showIntro ? "h3" : "h2";
  return (
    <section className={`container-page ${showIntro ? "section" : "pb-24"}`} aria-label="Ventures">
      {showIntro && (
        <ScrollReveal className="section-top">
          <div>
            <p className="eyebrow">Independent products</p>
            <h2 className="headline">
              My ventures<span>.</span>
            </h2>
          </div>
          <Link href="/ventures" className="btn btn-secondary">
            Explore ventures <ArrowUpRight size={17} className="arrow" />
          </Link>
        </ScrollReveal>
      )}
      <ScrollReveal as="ul" stagger className={showIntro ? "venture-index" : "venture-list"}>
        {projects.map((p, i) => (
          <li key={p.slug}>
            <span className="fine">{String(i + 1).padStart(2, "0")}</span>
            <div className="venture-copy">
              <Heading>
                <Link href={`/projects/${p.slug}`}>
                  {p.title} <ArrowUpRight className="arrow" aria-hidden />
                </Link>
              </Heading>
              <p className={showIntro ? "line-clamp-2" : ""}>{p.summary}</p>
              {!showIntro && (
                <Link className="link-underline" href={`/projects/${p.slug}`}>
                  Read the case study
                </Link>
              )}
            </div>
            <div className="venture-media">
              <ProjectCover project={p} index={i} />
            </div>
            {p.liveUrl && (
              <a
                href={p.liveUrl}
                className="visit"
                target="_blank"
                rel="noreferrer"
                aria-label={`Visit ${p.title} (opens in a new tab)`}
              >
                Live site <ArrowUpRight size={16} className="arrow" />
              </a>
            )}
          </li>
        ))}
      </ScrollReveal>
    </section>
  );
}
