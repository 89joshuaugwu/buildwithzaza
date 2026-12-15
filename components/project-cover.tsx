/* eslint-disable @next/next/no-img-element */
import { previewUrl, coverOrder } from "@/lib/data/covers";
import type { Project } from "@/lib/data/projects";
import { MediaCarousel } from "./media-carousel";
import {
  BookOpen,
  Fingerprint,
  Heart,
  House,
  Landmark,
  MessageSquare,
  Network,
  ScanLine,
  Shield,
  SquarePen,
  Wallet,
  Waypoints,
} from "lucide-react";

const palette = [
  ["#292054", "#b3a3ff"],
  ["#193833", "#99ebca"],
  ["#402122", "#ffb785"],
  ["#172749", "#81b9ff"],
];
const symbols: Record<string, typeof House> = {
  rollmark: ScanLine,
  vulnai: Shield,
  inkognito: Fingerprint,
  "holy-spirit-chapel-esut": Landmark,
  accompadi: House,
  penwork4me: SquarePen,
  donordrop: Heart,
  votenaija: MessageSquare,
  thinksync: Network,
  payrollpadi: Wallet,
  gradebot: BookOpen,
};

export function ProjectCover({
  project,
  index = 0,
  large = false,
  priority = false,
}: {
  project: Project;
  index?: number;
  large?: boolean;
  priority?: boolean;
}) {
  const aspect = large ? "aspect-[16/9]" : "aspect-[16/10]";
  const images = coverOrder(project.images?.filter(Boolean) ?? []).map(previewUrl);
  if (images?.length) {
    if (large)
      return (
        <MediaCarousel
          images={images}
          title={project.title}
          priority={priority}
          className={`rounded-md bg-surface-raised ${aspect}`}
        />
      );
    // Never nest carousel buttons inside a project link.
    const src = images[0];
    return (
      <div className={`cover still ${aspect}`} data-wide={src === "/studio/reelnix-player.webp" || undefined}>
        <img src={src} alt="" loading="lazy" decoding="async" />
      </div>
    );
  }
  const [bg, fg] = palette[Math.abs(project.order ?? index) % palette.length];
  const Icon = symbols[project.slug] ?? Waypoints;
  return (
    <div className={`cover glyph ${aspect}`} style={{ color: fg, backgroundColor: bg }} aria-hidden>
      <div className="tiles">
        <span />
        <span />
        <span>
          <Icon strokeWidth={1.3} />
        </span>
      </div>
    </div>
  );
}
