import { SiCloudinary, SiFirebase, SiNextdotjs, SiPython, SiReact, SiTailwindcss, SiTypescript } from "react-icons/si";
import type { IconType } from "react-icons";

const STACK: { name: string; Icon: IconType }[] = [
  { name: "Next.js", Icon: SiNextdotjs },
  { name: "TypeScript", Icon: SiTypescript },
  { name: "Firebase", Icon: SiFirebase },
  { name: "React", Icon: SiReact },
  { name: "Cloudinary", Icon: SiCloudinary },
  { name: "Tailwind CSS", Icon: SiTailwindcss },
  { name: "Python", Icon: SiPython },
];

/** Monochrome stack strip. The duplicated half is aria-hidden; pauses on hover; static for reduced motion. */
export function TechMarquee() {
  return (
    <section aria-label="Tools I build with" className="marquee border-y border-border bg-surface py-6">
      <div className="overflow-hidden [mask-image:linear-gradient(to_right,transparent,black_10%,black_90%,transparent)]">
        <ul className="tech-track flex w-max items-center gap-12 pr-12">
          {[...STACK, ...STACK].map(({ name, Icon }, i) => (
            <li key={`${name}-${i}`} aria-hidden={i >= STACK.length ? true : undefined} className="flex items-center gap-3 text-fg-muted transition-colors duration-150 hover:text-fg">
              <Icon size={22} aria-hidden="true" />
              <span className="font-display text-lg font-medium tracking-[-0.01em]">{name}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
