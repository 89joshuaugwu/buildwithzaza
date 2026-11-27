import Link from "next/link";
import { ArrowUpRight, Download } from "lucide-react";
import { SelectedWork } from "@/components/selected-work";
import { Ventures } from "@/components/ventures";
import { Testimonials } from "@/components/testimonials";
import { ContactCta } from "@/components/contact-cta";
import { Process } from "@/components/process";
import { TechMarquee } from "@/components/tech-marquee";
import { SplitHeading } from "@/components/split-heading";
import { RotatingWord } from "@/components/rotating-word";
import { CountUp } from "@/components/count-up";
import { getProjects } from "@/lib/data/get-projects";
import { getBrandAssets } from "@/lib/data/get-brand";

export const revalidate = 60;

export default async function Home() {
  const [projects, brand] = await Promise.all([getProjects(), getBrandAssets()]);
  const selectedWork = projects.filter((p) => p.featured).sort((a, b) => a.order - b.order);
  const ventures = projects.filter((p) => p.ventureSpotlight).sort((a, b) => a.order - b.order);
  const bio = brand.bio || "I’m Joshua Ugwu, a product-minded software engineer building platforms people can actually use — from student tools and SaaS products to client systems with real operations behind them.";
  const log = (brand.buildLog?.length ? brand.buildLog : null) ?? [
    { cmd: "Strategy", status: "live" as const, detail: "Find the real problem" },
    { cmd: "Design", status: "live" as const, detail: "Make the useful path obvious" },
    { cmd: "Engineering", status: "shipping" as const, detail: "Ship, then keep improving" },
  ];

  // Numbers come from the actual project list, so they stay honest as it changes.
  const stats = [
    { value: projects.length, label: "products and platforms built" },
    { value: projects.filter((p) => p.liveUrl).length, label: "live and in use today" },
    { value: projects.filter((p) => p.category === "client").length, label: "client platforms delivered" },
    { value: ventures.length, label: "ventures actively growing" },
  ];

  return (
    <>
      <main>
        <section className="hero-glow relative overflow-hidden border-b border-border">
          <div aria-hidden="true" className="bg-grid fade-mask-b absolute inset-0 opacity-70" />
          <div className="container-page relative grid items-center gap-12 py-16 sm:py-20 lg:min-h-[calc(100svh-4.5rem)] lg:grid-cols-12 lg:py-24">
            <div className="lg:col-span-7">
              <p className="eyebrow fade-up">Enugu, Nigeria · Available for select work</p>
              <SplitHeading
                className="display-xl mt-6"
                text="I turn messy ideas into useful"
                after={
                  <>
                    {" "}
                    <span className="fade-up text-brand" style={{ ["--d" as string]: "420ms" }}>
                      <RotatingWord words={["products.", "platforms.", "tools.", "ventures."]} />
                    </span>
                  </>
                }
              />
              <p className="lead fade-up mt-6 max-w-xl" style={{ ["--d" as string]: "480ms" }}>{bio}</p>
              <div className="fade-up mt-10 flex flex-wrap items-center gap-3" style={{ ["--d" as string]: "560ms" }}>
                <Link href="/projects" className="btn btn-primary group">Explore my work <ArrowUpRight size={16} className="arrow" aria-hidden="true" /></Link>
                <Link href="/hire" className="btn btn-secondary">Start a project</Link>
                {brand.resumeUrl && (
                  <a href={brand.resumeUrl} target="_blank" rel="noreferrer" className="btn btn-ghost">
                    <Download size={16} aria-hidden="true" /> Resume<span className="sr-only"> (PDF, opens in a new tab)</span>
                  </a>
                )}
              </div>
            </div>

            <div className="fade-up relative lg:col-span-5" style={{ ["--d" as string]: "320ms" }}>
              <div className="card card-shadow relative overflow-hidden p-6 sm:p-8">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium uppercase tracking-[0.08em] text-fg-muted">Right now</span>
                  <span className="inline-flex items-center gap-2 text-xs font-medium text-success"><span className="status-dot" aria-hidden="true" /> Available</span>
                </div>
                <p className="mt-6 font-display text-2xl font-semibold leading-tight tracking-[-0.02em] sm:text-3xl">{brand.currentlyBuilding || "Building useful software for Nigeria"}</p>
                <ol className="mt-8 space-y-0 border-t border-border">
                  {log.slice(0, 4).map((line, i) => (
                    <li key={`${line.cmd}-${i}`} className="fade-up flex items-center gap-4 border-b border-border py-4" style={{ ["--d" as string]: `${520 + i * 80}ms` }}>
                      <span className={`grid h-8 w-8 shrink-0 place-items-center rounded-sm text-xs font-medium tabular-nums ${line.status === "live" ? "bg-fg text-bg" : "bg-accent text-accent-fg"}`}>{String(i + 1).padStart(2, "0")}</span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-sm font-medium text-fg">{line.cmd}</span>
                        <span className="block truncate text-sm text-fg-muted">{line.detail}</span>
                      </span>
                      <span className={`text-xs font-medium ${line.status === "live" ? "text-success" : "text-fg-muted"}`}>{line.status === "live" ? "Live" : "Shipping"}</span>
                    </li>
                  ))}
                </ol>
              </div>
            </div>
          </div>
        </section>

        <section aria-label="At a glance" className="border-b border-border">
          <dl className="container-page grid grid-cols-2 lg:grid-cols-4">
            {stats.map((s, i) => (
              <div key={s.label} className={`flex flex-col-reverse py-8 sm:py-10 ${i % 2 === 1 ? "border-l border-border pl-6" : ""} ${i >= 2 ? "border-t border-border lg:border-t-0" : ""} ${i === 2 ? "lg:border-l lg:pl-6" : ""}`}>
                <dt className="mt-2 text-sm text-fg-muted">{s.label}</dt>
                <dd className="font-display text-4xl font-semibold tracking-[-0.03em] sm:text-5xl"><CountUp value={s.value} /></dd>
              </div>
            ))}
          </dl>
        </section>

        <SelectedWork projects={selectedWork} />
        <TechMarquee />
        <Ventures projects={ventures} />
        <Process />
        <Testimonials />
        <ContactCta />
      </main>
    </>
  );
}
