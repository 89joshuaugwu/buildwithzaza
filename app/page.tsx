import Link from "next/link";
import { ArrowDown, ArrowUpRight, Github, Linkedin } from "lucide-react";
import { SelectedWork } from "@/components/selected-work";
import { Testimonials } from "@/components/testimonials";
import { ContactCta } from "@/components/contact-cta";
import { HeroSceneLoader } from "@/components/three/hero-scene-loader";
import { LocalTime } from "@/components/local-time";
import { WorkIndex } from "@/components/work-index";
import { Film } from "@/components/film";
import { getProjects } from "@/lib/data/get-projects";
import { getBrandAssets } from "@/lib/data/get-brand";

export const revalidate = 60;

export default async function Home() {
  const [projects, brand] = await Promise.all([getProjects(), getBrandAssets()]);
  const featured = projects.filter((p) => p.featured);
  const selected = (featured.length ? featured : projects).slice(0, 4);
  return (
    <Film>
      <section className="opening" aria-labelledby="hero-name">
        <div className="landscape">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            className="valley"
            src="/film/caldera.webp"
            width={1923}
            height={818}
            alt=""
            fetchPriority="high"
          />
          <div className="atmosphere" aria-hidden>
            {Array.from({ length: 36 }, (_, i) => (
              <i
                key={i}
                style={{
                  left: ((i * 43) % 99) + "%",
                  top: 40 + ((i * 37) % 54) + "%",
                  animationDelay: -i * 0.68 + "s",
                  animationDuration: 6 + (i % 8) + "s",
                }}
              />
            ))}
          </div>
          <div className="signature">
            <div className="identity">
              <p className="ready fine">
                <span />
                Available for work
              </p>
              <h1 aria-label="Joshua Ugwu" id="hero-name" className="poster-type">
                <span aria-hidden>
                  <b>Joshua</b>
                </span>
                <span aria-hidden>
                  <b>
                    Ugwu<i>.</i>
                  </b>
                </span>
              </h1>
              <p className="byline">
                A product engineer in Nigeria building web apps, AI assistants and tools for developers.
              </p>
              <div className="choices">
                <Link className="action" href="#work">
                  Explore work <ArrowDown size={18} />
                </Link>
                {brand.resumeUrl ? (
                  <a className="text-link" href={brand.resumeUrl} target="_blank" rel="noreferrer">
                    Résumé <ArrowUpRight size={16} />
                    <span className="sr-only"> (opens in a new tab)</span>
                  </a>
                ) : (
                  <Link className="text-link" href="/about">
                    About me <ArrowUpRight size={16} />
                  </Link>
                )}
              </div>
            </div>
            <div className="sculpture">
              <HeroSceneLoader />
            </div>
          </div>
          <div className="lower">
            <div>
              <a href="https://github.com/89joshuaugwu" rel="noreferrer" target="_blank">
                <Github size={16} /> GitHub <ArrowUpRight size={13} />
              </a>
              <a href="https://linkedin.com/in/joshua-ugwu-63b2b0283" rel="noreferrer" target="_blank">
                <Linkedin size={16} /> LinkedIn <ArrowUpRight size={13} />
              </a>
            </div>
            <Link className="descend fine" href="#work">
              <span /> Scroll to explore
            </Link>
            <LocalTime />
          </div>
          <div className="eclipse" aria-hidden />
          <div className="intertitle poster-type" aria-hidden>
            <div>Selected</div>
            <div>
              work<i>.</i>
            </div>
          </div>
        </div>
      </section>
      <SelectedWork projects={selected} />
      <WorkIndex projects={projects} selected={selected} />
      <Testimonials />
      <ContactCta />
    </Film>
  );
}
