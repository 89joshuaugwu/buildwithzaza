import type { ReactNode } from "react";
import { ScrollReveal } from "./scroll-reveal";

export function SectionHeader({ eyebrow, title, description, action, id }: { eyebrow: string; title: string; description?: string; action?: ReactNode; id?: string }) {
  return (
    <ScrollReveal className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
      <div className="max-w-2xl">
        <p className="eyebrow">{eyebrow}</p>
        <h2 id={id} className="display-md mt-4">{title}</h2>
        {description && <p className="mt-4 text-base leading-relaxed text-fg-muted sm:text-lg">{description}</p>}
      </div>
      {action}
    </ScrollReveal>
  );
}
