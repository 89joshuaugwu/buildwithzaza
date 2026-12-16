import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight, FileText } from "lucide-react";
import { publishedResume } from "@/lib/resume";
import { getBrandAssets } from "@/lib/data/get-brand";
import { SplitHeading } from "@/components/split-heading";
import { Process } from "@/components/process";
import { ContactCta } from "@/components/contact-cta";
import { ScrollReveal } from "@/components/scroll-reveal";

import { HeroSceneLoader } from "@/components/three/hero-scene-loader";

export const revalidate = 60;
export const metadata: Metadata = {
  title: "About Joshua",
  description:
    "From a campus grading tool to software for developers. Meet Joshua Ugwu, the independent product engineer behind BuildWithZaza in Enugu, Nigeria.",
};

export default async function AboutPage() {
  const profile = await getBrandAssets();
  // Keep legacy, time-specific ESUT announcements out of the current biography.
  const outdated = /\b(?:graduating|final[ -]year)\b.*\baug(?:ust)?\s+2026\b/i;
  const bio =
    profile.bio && !outdated.test(profile.bio)
      ? profile.bio
      : "I’m Joshua Chimaobi Ugwu, the engineer behind BuildWithZaza. From Enugu, Nigeria, I design and build software for students, developers and businesses.";
  const current =
    profile.currentlyBuilding && !outdated.test(profile.currentlyBuilding)
      ? profile.currentlyBuilding
      : undefined;
  return (
    <main>
      <section className="hero-glow border-b">
        <div className="container-page grid items-center gap-8 py-16 lg:grid-cols-2 lg:py-24">
          <div>
            <p className="eyebrow fade-up">About me</p>
            <SplitHeading text="Hi, I’m Joshua." className="display-lg mt-6" />
            <p className="lead fade-up mt-7 max-w-xl">{bio}</p>
            <div className="fade-up mt-9 flex flex-wrap items-center gap-4">
              <Link href="/hire" className="btn btn-brand">
                Work with me <ArrowUpRight size={17} className="arrow" />
              </Link>
              {publishedResume(profile.resumeUrl) ? (
                <Link href="/resume?from=about" prefetch={false} className="btn btn-secondary">
                  <FileText size={16} aria-hidden />
                  Résumé
                </Link>
              ) : (
                <Link href="/projects" className="btn btn-secondary">
                  See my work
                </Link>
              )}
            </div>
          </div>
          <div className="about-art mx-auto w-full max-w-xl">

            <HeroSceneLoader />
          </div>
        </div>
      </section>
      <section className="container-page section">
        <ScrollReveal className="grid gap-8 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <p className="eyebrow">Background</p>
            <h2 className="display-md mt-5">It started on campus.</h2>
          </div>
          <div className="space-y-6 text-lg leading-relaxed text-fg-muted lg:col-span-6 lg:col-start-7">
            <p>
              While studying Computer Science at Enugu State University of Science and Technology, I kept seeing
              students work out their grades by hand. A single question could mean rebuilding a spreadsheet.
              What grades would I need next semester to reach my target?
            </p>
            <p>
              That question became{" "}
              <Link className="text-brand underline" href="/projects/acadegrade-v2">
                AcadeGrade
              </Link>
              . Another problem, taking attendance in crowded lecture halls, led to{" "}
              <Link className="text-brand underline" href="/projects/rollmark">
                RollMark
              </Link>
              . My first paid project was a website for the Holy Spirit Chapel at ESUT.
            </p>
            <p>
              These days I split my time between client projects, independent products and tools I use in my own
              development work.
            </p>
          </div>
        </ScrollReveal>
      </section>
      {(current || !!profile.buildLog?.length) && (
        <section className="border-y bg-surface">
          <div className="container-page section grid gap-8 lg:grid-cols-2">
            <div>
              <p className="eyebrow">Build log</p>
              <h2 className="display-md mt-5">{current || "Project notes."}</h2>
            </div>
            <ul className="divide-y border-y">
              {profile.buildLog?.slice(0, 4).map(({ cmd, detail, status }, i) => (
                <li key={i} className="flex items-center justify-between gap-6 py-5">
                  <div>
                    <h3 className="text-lg">{cmd}</h3>
                    <p className="mt-2 text-fg-muted">{detail}</p>
                  </div>
                  <span className="fine text-brand">{status}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}
      <Process />
      <ContactCta />
    </main>
  );
}
