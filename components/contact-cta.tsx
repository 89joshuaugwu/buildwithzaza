import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { ScrollReveal } from "./scroll-reveal";

export function ContactCta({ title = "Let’s build together." }: { title?: string }) {
  return (
    <section className="outro" aria-labelledby="cta-title">
      <div className="container-page section">
        <ScrollReveal>
          <p className="fine flex items-center gap-3">
            <span className="status-dot" />
            Available for work
          </p>
          <h2 className="headline" id="cta-title">
            {title}
          </h2>
          <div className="flex flex-wrap gap-3">
            <Link href="/hire" className="btn btn-brand">
              Start a project <ArrowUpRight className="arrow" size={18} />
            </Link>
            <Link href="/contact" className="btn btn-secondary">
              Get in touch <ArrowUpRight className="arrow" size={18} />
            </Link>
          </div>
        </ScrollReveal>
      </div>
      <div className="outro-mark" aria-hidden>
        {Array.from({ length: 4 }, (_, i) => (
          <i key={i} />
        ))}
      </div>
    </section>
  );
}
