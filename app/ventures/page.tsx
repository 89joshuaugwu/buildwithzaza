import type { Metadata } from "next";
import Link from "next/link";
import { getProjects } from "@/lib/data/get-projects";
import { Ventures } from "@/components/ventures";
import { SectionArt } from "@/components/section-art";
import { SplitHeading } from "@/components/split-heading";
import { ContactCta } from "@/components/contact-cta";

export const revalidate = 60;
export const metadata: Metadata = { title: "Ventures", description: "Independent products Joshua Ugwu is building for the long game." };

export default async function VenturesPage() {
  const projects = await getProjects();
  const ventures = projects.filter((p) => p.ventureSpotlight).sort((a, b) => a.order - b.order);
  return (
    <main>
      <section className="hero-glow">
        <div className="container-page pb-16 pt-16 sm:pt-20">
          <div className="page-intro">
          <div>
        <p className="eyebrow fade-up">Independent ventures</p>
          <SplitHeading text="My ventures." className="display-lg mt-6 max-w-4xl" />
          <p className="lead fade-up mt-6 max-w-2xl" style={{ ["--d" as string]: "420ms" }}>
            These are products I run independently. Try one, read how it came together, or get in touch about a partnership.
          </p>
          </div>
          <SectionArt name="ventures"/>
        </div>
        </div>
      </section>
      {ventures.length ? (
        <Ventures projects={ventures} showIntro={false} />
      ) : (
        <section className="container-page pb-24">
          <div className="rounded-md border border-dashed border-border-strong px-6 py-16 text-center">
            <p className="font-display text-xl font-semibold">New ventures are in the works.</p>
            <p className="mt-2 text-fg-muted">In the meantime, take a look at what&apos;s already shipped.</p>
            <Link href="/projects" className="btn btn-secondary btn-sm mt-6">Browse the work</Link>
          </div>
        </section>
      )}
      <ContactCta title="Let’s collaborate." />
    </main>
  );
}
