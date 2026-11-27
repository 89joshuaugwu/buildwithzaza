import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import type { Project } from "@/lib/data/projects";
import { ProjectCover } from "./project-cover";
import { ScrollReveal, RevealItem } from "./scroll-reveal";

export function Ventures({ projects, showIntro = true }: { projects: Project[]; showIntro?: boolean }) {
  if (!projects.length) return null;
  return (
    <section aria-labelledby={showIntro ? "ventures-title" : undefined} aria-label={showIntro ? undefined : "Ventures"} className="border-y border-border bg-surface">
      <div className="container-page section">
        {showIntro && (
          <ScrollReveal className="grid gap-6 lg:grid-cols-12 lg:items-end">
            <div className="lg:col-span-7">
              <p className="eyebrow">Ventures</p>
              <h2 id="ventures-title" className="display-md mt-4">I&apos;m not only available for hire. I&apos;m in the arena too.</h2>
            </div>
            <p className="text-base leading-relaxed text-fg-muted sm:text-lg lg:col-span-5">
              Products I&apos;m building for their own future, focused on real, everyday friction in Nigeria. Open to early users, thoughtful partners, and conversations that move them forward.
            </p>
          </ScrollReveal>
        )}
        <ScrollReveal stagger as="ul" className={`${showIntro ? "mt-12" : ""} grid gap-6 md:grid-cols-2`}>
          {projects.map((venture, index) => (
            <RevealItem as="li" key={venture.slug}>
              <article className="group card card-interactive flex h-full flex-col bg-bg p-2">
                <ProjectCover project={venture} index={index + 1} />
                <div className="flex flex-1 flex-col px-3 pb-4 pt-6">
                  <p className="flex items-center gap-2 text-xs font-medium uppercase tracking-[0.08em] text-brand"><span className="status-dot" aria-hidden="true" /> Building independently</p>
                  <h3 className="mt-3 font-display text-2xl font-semibold tracking-[-0.02em] sm:text-3xl">{venture.title}</h3>
                  <p className="mt-3 text-base leading-relaxed text-fg-muted">{venture.summary}</p>
                  <div className="mt-auto flex flex-wrap gap-3 pt-6">
                    <Link href={`/projects/${venture.slug}`} className="btn btn-primary btn-sm">Read the story</Link>
                    {venture.liveUrl && (
                      <a href={venture.liveUrl} target="_blank" rel="noreferrer" className="btn btn-secondary btn-sm">
                        Visit {venture.title} <ArrowUpRight size={16} className="arrow" aria-hidden="true" /><span className="sr-only">(opens in a new tab)</span>
                      </a>
                    )}
                  </div>
                </div>
              </article>
            </RevealItem>
          ))}
        </ScrollReveal>
      </div>
    </section>
  );
}
