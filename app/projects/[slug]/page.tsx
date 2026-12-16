/* eslint-disable @next/next/no-img-element */
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, ArrowUpRight, Github } from "lucide-react";
import { coverOrder, previewUrl } from "@/lib/data/covers";
import { tools } from "@/lib/data/tools";
import { PROJECTS } from "@/lib/data/projects";
import { getProjectBySlug, getProjects } from "@/lib/data/get-projects";
import { ProjectCover } from "@/components/project-cover";
import { SplitHeading } from "@/components/split-heading";
import { ScrollReveal, RevealItem } from "@/components/scroll-reveal";
import { ContactCta } from "@/components/contact-cta";
import { categoryLabel } from "@/components/project-card";

export const revalidate = 60;
export function generateStaticParams() { return [...tools, ...PROJECTS].map(({ slug }) => ({ slug })); }

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const project = await getProjectBySlug(slug);
  if (!project) return { title: "Project not found" };
  return { title: project.title, description: project.summary, openGraph: project.images?.[0] ? { images: [project.images[0]] } : undefined };
}

export default async function ProjectPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const [project, all] = await Promise.all([getProjectBySlug(slug), getProjects()]);
  if (!project) notFound();
  const story = ([["The challenge", project.problem], ["The approach", project.approach], ["Where it stands", project.outcome]] as const).filter(([, copy]) => copy);
  const gallery = coverOrder(project.images??[]).slice(1);
  const ordered = [...all].sort((a, b) => a.order - b.order);
  const position = ordered.findIndex((p) => p.slug === project.slug);
  const next = ordered.length > 1 ? ordered[(position + 1) % ordered.length] : null;

  return (
    <main>
      <article>
        <header className="case-intro hero-glow border-b border-border">
          <div className="container-page pb-12 pt-8 sm:pb-16">
            <Link href="/projects" className="group inline-flex min-h-11 items-center gap-2 text-sm font-medium text-fg-muted hover:text-fg">
              <ArrowLeft size={16} className="transition-transform duration-200 ease-out group-hover:-translate-x-0.5" aria-hidden="true" /> All work
            </Link>
            <div className="mt-10 grid gap-10 lg:grid-cols-12 lg:items-end">
              <div className="lg:col-span-7">
                <p className="eyebrow fade-up">{categoryLabel(project.category)}</p>
                <SplitHeading text={project.title} className="display-lg mt-6" />
                <p className="lead fade-up mt-6 max-w-2xl" style={{ ["--d" as string]: "300ms" }}>{project.summary}</p>
              </div>
              <dl className="fade-up grid grid-cols-2 gap-6 border-t border-border pt-6 text-sm lg:col-span-5 lg:border-l lg:border-t-0 lg:pl-8 lg:pt-0" style={{ ["--d" as string]: "380ms" }}>
                <div><dt className="text-fg-muted">Type</dt><dd className="mt-1 font-medium">{categoryLabel(project.category)}</dd></div>
                <div><dt className="text-fg-muted">Status</dt><dd className="mt-1 inline-flex items-center gap-2 font-medium">{project.liveUrl ? <><span className="status-dot" aria-hidden="true" /> Live</> : "Case study"}</dd></div>
                <div className="col-span-2"><dt className="text-fg-muted">Built with</dt><dd className="mt-1 font-medium">{project.stack.join(", ")}</dd></div>
                {(project.liveUrl || project.repoUrl) && (
                  <div className="col-span-2">
                    <dt className="sr-only">Project links</dt>
                    <dd className="flex flex-wrap gap-3 pt-2">
                      {project.liveUrl && <a href={project.liveUrl} target="_blank" rel="noreferrer" className="btn btn-primary group">Visit product <ArrowUpRight size={16} className="arrow" aria-hidden="true" /><span className="sr-only">(opens in a new tab)</span></a>}
                      {project.repoUrl && <a href={project.repoUrl} target="_blank" rel="noreferrer" className="btn btn-secondary"><Github size={16} aria-hidden="true" /> Source code<span className="sr-only">(opens in a new tab)</span></a>}
                    </dd>
                  </div>
                )}
              </dl>
            </div>
          </div>
        </header>

        <div className="container-page">
          <div className="fade-up -mt-px pt-10" style={{ ["--d" as string]: "420ms" }}>
            <ProjectCover project={project} index={Math.max(0, project.order - 1)} large priority />
          </div>

          {story.length > 0 && (
            <section aria-label="Case study" className="section">
              <ScrollReveal stagger as="ol" className="case-story">
                {story.map(([title, copy], i) => (
                  <RevealItem as="li" key={title}>
                    <div className="border-t-2 border-fg pt-6">
                      <span className="font-display text-sm font-medium tabular-nums text-brand">{String(i + 1).padStart(2, "0")}</span>
                      <h2 className="mt-4 font-display text-2xl font-semibold tracking-[-0.02em]">{title}</h2>
                      <p className="mt-3 text-base leading-relaxed text-fg-muted">{copy}</p>
                    </div>
                  </RevealItem>
                ))}
              </ScrollReveal>
            </section>
          )}

          {gallery.length > 0 && (
            <section aria-labelledby="gallery-title" className={story.length ? "pb-16" : "section"}>
              <ScrollReveal>
                <p className="eyebrow">Product gallery</p>
                <h2 id="gallery-title" className="display-md mt-4">Screenshots.</h2>
              </ScrollReveal>
              <ScrollReveal stagger as="ul" className="mt-10 grid gap-6 sm:grid-cols-2">
                {gallery.map((image, index) => (
                  <RevealItem as="li" key={image}>
                    <a href={image} target="_blank" rel="noreferrer" className="group card block overflow-hidden p-2">
                      <span className="block overflow-hidden rounded-sm">
                        <img src={previewUrl(image)} alt={`${project.title} interface screen ${index + 2}`} loading="lazy" decoding="async" className="zoom-media aspect-[4/3] w-full object-cover object-top" />
                      </span>
                      <span className="sr-only">(opens full size in a new tab)</span>
                    </a>
                  </RevealItem>
                ))}
              </ScrollReveal>
            </section>
          )}

          {next && (
            <nav aria-label="Next project" className="border-t border-border py-12">
              <Link href={`/projects/${next.slug}`} className="group flex items-center justify-between gap-6">
                <span>
                  <span className="text-sm text-fg-muted">Next project</span>
                  <span className="mt-2 block font-display text-3xl font-semibold tracking-[-0.02em] transition-colors duration-150 group-hover:text-brand sm:text-5xl">{next.title}</span>
                </span>
                <span className="icon-btn h-14 w-14 shrink-0 rounded-full transition-transform duration-200 ease-out group-hover:translate-x-1"><ArrowRight size={22} aria-hidden="true" /></span>
              </Link>
            </nav>
          )}
        </div>
      </article>
      <ContactCta title="Have a project in mind?" />
    </main>
  );
}
