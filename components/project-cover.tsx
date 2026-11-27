import type { Project } from "@/lib/data/projects";
import { MediaCarousel } from "./media-carousel";

// Brand-derived cover palettes: indigo, ink, amber. No random hues.
const PALETTES = [
  { bg: "#4431f0", fg: "#ffffff", line: "rgba(255,255,255,.16)", chip: "#fbb91f" },
  { bg: "#0c1016", fg: "#f7f7f2", line: "rgba(255,255,255,.09)", chip: "#8e85ff" },
  { bg: "#fbb91f", fg: "#0c1016", line: "rgba(12,16,22,.12)", chip: "#4431f0" },
  { bg: "#1b1f4b", fg: "#f7f7f2", line: "rgba(255,255,255,.1)", chip: "#fbb91f" },
];

/**
 * Project artwork. Real screenshots (from the admin) always win; otherwise a
 * typographic cover in the brand palette — static, no decorative loops.
 */
export function ProjectCover({ project, index = 0, large = false, priority = false }: { project: Project; index?: number; large?: boolean; priority?: boolean }) {
  const aspect = large ? "aspect-[16/9]" : "aspect-[16/10]";
  if (project.images?.length) {
    return <MediaCarousel images={project.images} title={project.title} priority={priority} className={`rounded-md bg-surface-raised ${aspect}`} />;
  }
  const p = PALETTES[Math.abs(index) % PALETTES.length];
  const initials = project.title.split(/\s+/).map((w) => w[0]).slice(0, 2).join("").toUpperCase();
  return (
    <div className={`relative overflow-hidden rounded-md ${aspect}`} style={{ background: p.bg, color: p.fg }} role="img" aria-label={`${project.title} cover`}>
      <div className="absolute inset-0" style={{ backgroundImage: `linear-gradient(${p.line} 1px, transparent 1px), linear-gradient(90deg, ${p.line} 1px, transparent 1px)`, backgroundSize: "32px 32px" }} />
      <div className="zoom-media absolute inset-0 flex flex-col justify-between p-6 sm:p-8">
        <div className="flex items-center justify-between">
          <span className="grid h-10 w-10 place-items-center rounded-sm font-display text-base font-semibold" style={{ background: p.chip, color: p.bg === "#fbb91f" ? "#fff" : "#0c1016" }}>{initials}</span>
          <span className="text-xs font-medium uppercase tracking-[0.08em] opacity-70">{project.stack?.[0]}</span>
        </div>
        <p className={`max-w-[85%] font-display font-semibold leading-[1.05] tracking-[-0.03em] ${large ? "text-4xl sm:text-5xl" : "text-2xl sm:text-3xl"}`}>{project.title}</p>
      </div>
    </div>
  );
}
