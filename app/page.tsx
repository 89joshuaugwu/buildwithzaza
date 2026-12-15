import Link from "next/link";
import { ArrowDown, ArrowUpRight, FileText, Github, Linkedin } from "lucide-react";
import { SelectedWork } from "@/components/selected-work";
import { Ventures } from "@/components/ventures";
import { Testimonials } from "@/components/testimonials";
import { ContactCta } from "@/components/contact-cta";
import { TechMarquee } from "@/components/tech-marquee";
import { HeroSceneLoader } from "@/components/three/hero-scene-loader";
import { LocalTime } from "@/components/local-time";
import { Orbit } from "@/components/orbit";
import { ToolShelf } from "@/components/tool-shelf";
import { getProjects } from "@/lib/data/get-projects";
import { getBrandAssets } from "@/lib/data/get-brand";

export const revalidate = 60;

export default async function Home() {
  const [projects, brand] = await Promise.all([getProjects(), getBrandAssets()]);
  const featured = projects.filter((p) => p.featured);
  const ventures = projects.filter((p) => p.ventureSpotlight);
  return (
    <main>
      <section className="stage" aria-labelledby="hero-name">
        <div className="container-page hero">
          <div className="hero-center">
            <div className="hero-copy">
              <p className="availability fine fade-up">
                <span className="status-dot" />
                Available for work
              </p>
              <h1 id="hero-name" aria-label="Joshua Ugwu">
                <span aria-hidden>
                  <span>Joshua</span>
                </span>
                <span aria-hidden>
                  <span>
                    Ugwu<span className="period">.</span>
                  </span>
                </span>
              </h1>
              <p className="intro fade-up">
                <strong>Product engineer</strong> based in Nigeria. I build web apps, AI tools and platforms for
                students and businesses.
              </p>
              <div className="hero-links fade-up">
                <a className="btn btn-brand" href="#work">
                  View my work <ArrowDown size={18} />
                </a>
                {brand.resumeUrl ? (
                  <a className="resume" href={brand.resumeUrl} target="_blank" rel="noreferrer">
                    <FileText size={17} /> Résumé <ArrowUpRight size={16} className="arrow" />
                    <span className="sr-only"> (opens in a new tab)</span>
                  </a>
                ) : (
                  <Link href="/about" className="resume">
                    About me <ArrowUpRight size={16} className="arrow" />
                  </Link>
                )}
              </div>
            </div>
            <div className="hero-art">
              <Orbit />
              <HeroSceneLoader />
            </div>
          </div>
          <div className="stage-edge fade-up">
            <div className="social">
              <a href="https://github.com/89joshuaugwu" rel="noreferrer" target="_blank">
                <Github size={17} /> GitHub <ArrowUpRight size={13} className="arrow" />
              </a>
              <a href="https://linkedin.com/in/joshua-ugwu-63b2b0283" rel="noreferrer" target="_blank">
                <Linkedin size={17} /> LinkedIn <ArrowUpRight size={13} className="arrow" />
              </a>
            </div>
            <a href="#work" className="scroll-note fine">
              <span /> Scroll to explore
            </a>
            <LocalTime />
          </div>
        </div>
      </section>
      <SelectedWork projects={(featured.length ? featured : projects).slice(0, 4)} />
      <ToolShelf projects={projects} />
      <Ventures projects={ventures} />
      <TechMarquee />
      <Testimonials />
      <ContactCta />
    </main>
  );
}
