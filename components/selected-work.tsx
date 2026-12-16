/* eslint-disable @next/next/no-img-element */
import { Fragment } from "react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import type { Project } from "@/lib/data/projects";
import { previewUrl, coverOrder } from "@/lib/data/covers";
import { ProjectCover } from "./project-cover";

const art: Record<string, { stage: string; caption: string; kind: string }> = {
  "acadegrade-v2": {
    stage: "academy",
    kind: "Education",
    caption: "Scan a result slip, check your degree class and plan the grades you need next semester.",
  },
  "josh-assistant": {
    stage: "echo",
    kind: "Desktop AI",
    caption:
      "A voice assistant for your desktop. Ask about your day, open apps and control your computer by voice.",
  },
  accompadi: {
    stage: "compound",
    kind: "Student housing",
    caption: "Compare rents and agent fees near your university, then contact an agent directly on WhatsApp.",
  },
  "reelnix-player": {
    stage: "theatre",
    kind: "Media player",
    caption: "Play music and video offline, follow synced lyrics and share files with a nearby phone.",
  },
};

function Device({ project }: { project: Project }) {
  const images = coverOrder(project.images ?? []).map(previewUrl);
  const phone = images.find((s) => s.endsWith("-phone.webp"));
  if (!images.length) return <ProjectCover project={project} />;
  return (
    <>
      <div className="screen">
        <div className="glass">
          <img src={images[0]} loading="lazy" decoding="async" alt="" />
        </div>
        <div className="hinge" />
      </div>
      {phone && (
        <div className="handset">
          <div className="glass">
            <img src={phone} loading="lazy" decoding="async" alt="" />
          </div>
        </div>
      )}
    </>
  );
}
export function SelectedWork({ projects }: { projects: Project[] }) {
  if (!projects.length) return null;
  return (
    <section id="work" aria-label="Selected work" tabIndex={-1}>
      <h2 className="sr-only">Selected work</h2>
      {projects.map((p, i) => {
        const shot = art[p.slug];
        const stage = shot?.stage ?? "academy";
        return (
          <Fragment key={p.slug}>
            <div className="cue" aria-hidden />
            <article className={"chapter " + stage}>
              <Link
                className="project-set"
                href={"/projects/" + p.slug}
                aria-label={"View " + p.title + " project"}
              >
                <img
                  className="backcloth"
                  src={"/film/" + stage + ".webp"}
                  alt=""
                  width={1672}
                  height={941}
                  loading="lazy"
                  decoding="async"
                />
                <div className="shading" />
                <div className="product" aria-hidden>
                  <div className="gimbal">
                    <Device project={p} />
                  </div>
                </div>
                <div className="legend">
                  <p className="fine take">
                    <span>Selected work</span> 0{i + 1} / 0{projects.length}
                  </p>
                  <h3 className="poster-type">{p.title}</h3>
                  <p className="caption">{shot?.caption ?? p.summary}</p>
                  <span className="case-button">
                    View project <ArrowUpRight size={20} />
                  </span>
                </div>
                <div className="project-credit fine">
                  {shot?.kind ?? p.category}
                  <i />
                  {p.stack.slice(0, 2).join(" + ")}
                </div>
              </Link>
            </article>
          </Fragment>
        );
      })}
    </section>
  );
}
