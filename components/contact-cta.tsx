import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { ScrollReveal } from "./scroll-reveal";

export function ContactCta({ title = "Let’s build together." }: { title?: string }) {
  return (
    <section className="outro" aria-labelledby="cta-title">
      <div className="outro-land" aria-hidden />
      <div className="container-page">
        <ScrollReveal>
          <p className="fine ready">
            <span /> Available for work
          </p>
          <h2 className="poster-type" id="cta-title">
            {title}
          </h2>
          <div className="choices">
            <Link href="/hire" className="action">
              Start a project <ArrowUpRight size={19} />
            </Link>
            <Link href="/contact" className="text-link">
              Get in touch <ArrowUpRight size={16} />
            </Link>
          </div>
        </ScrollReveal>
      </div>
    </section>
  );
}
