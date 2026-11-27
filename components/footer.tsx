import Link from "next/link";
import { ArrowUpRight, Github, Linkedin, Mail } from "lucide-react";
import { BrandLogo } from "./brand-logo";
import { BackToTop } from "./back-to-top";

const EMAIL = "joshuaugwu89@gmail.com";

const EXPLORE = [
  { href: "/projects", label: "Selected work" },
  { href: "/ventures", label: "Ventures" },
  { href: "/shop", label: "Shop" },
  { href: "/about", label: "About" },
];

const WORK = [
  { href: "/hire", label: "Start a project" },
  { href: "/contact", label: "Send a message" },
  { href: "/privacy", label: "Privacy" },
];

export function Footer({ logoUrl, logoScale, logoRadius }: { logoUrl?: string; logoScale?: number; logoRadius?: number }) {
  return (
    <footer className="relative overflow-hidden border-t border-border bg-surface">
      <div className="container-page grid gap-12 py-16 md:grid-cols-12 md:py-20">
        <div className="md:col-span-5">
          <Link href="/" className="inline-block rounded-sm" aria-label="buildwithzaza home">
            <BrandLogo logoUrl={logoUrl} logoScale={logoScale} logoRadius={logoRadius} />
          </Link>
          <p className="mt-6 max-w-sm text-base leading-relaxed text-fg-muted">
            Joshua Ugwu — a product-minded engineer turning messy ideas into useful software, from Enugu, Nigeria.
          </p>
          <a href={`mailto:${EMAIL}`} className="group mt-6 inline-flex items-center gap-2 text-base font-medium text-fg hover:text-brand">
            <Mail size={18} aria-hidden="true" />
            <span className="link-underline">{EMAIL}</span>
          </a>
        </div>

        <nav aria-label="Explore" className="md:col-span-2 md:col-start-7">
          <h2 className="text-xs font-medium uppercase tracking-[0.08em] text-fg-muted">Explore</h2>
          <ul className="mt-4 space-y-3">
            {EXPLORE.map((l) => (
              <li key={l.href}><Link href={l.href} className="link-underline inline-block py-1 text-sm font-medium text-fg">{l.label}</Link></li>
            ))}
          </ul>
        </nav>
        <nav aria-label="Work together" className="md:col-span-2">
          <h2 className="text-xs font-medium uppercase tracking-[0.08em] text-fg-muted">Work together</h2>
          <ul className="mt-4 space-y-3">
            {WORK.map((l) => (
              <li key={l.href}><Link href={l.href} className="link-underline inline-block py-1 text-sm font-medium text-fg">{l.label}</Link></li>
            ))}
          </ul>
        </nav>
        <div className="md:col-span-2">
          <h2 className="text-xs font-medium uppercase tracking-[0.08em] text-fg-muted">Elsewhere</h2>
          <ul className="mt-4 space-y-3">
            <li>
              <a href="https://github.com/89joshuaugwu" target="_blank" rel="noreferrer" className="group inline-flex min-h-8 items-center gap-2 text-sm font-medium text-fg hover:text-brand">
                <Github size={16} aria-hidden="true" /> GitHub <ArrowUpRight size={14} className="arrow" aria-hidden="true" /><span className="sr-only">(opens in a new tab)</span>
              </a>
            </li>
            <li>
              <a href="https://linkedin.com/in/joshua-ugwu-63b2b0283" target="_blank" rel="noreferrer" className="group inline-flex min-h-8 items-center gap-2 text-sm font-medium text-fg hover:text-brand">
                <Linkedin size={16} aria-hidden="true" /> LinkedIn <ArrowUpRight size={14} className="arrow" aria-hidden="true" /><span className="sr-only">(opens in a new tab)</span>
              </a>
            </li>
          </ul>
        </div>
      </div>

      <div aria-hidden="true" className="container-page select-none overflow-hidden">
        <p className="fade-mask-b translate-y-[18%] font-display text-[17vw] font-semibold leading-[0.8] tracking-[-0.05em] text-fg/[0.06] md:text-[13vw]">
          buildwith<span className="text-brand/20">zaza</span>
        </p>
      </div>

      <div className="border-t border-border">
        <div className="container-page flex flex-col items-start justify-between gap-4 py-6 text-sm text-fg-muted sm:flex-row sm:items-center">
          <p>© {new Date().getFullYear()} Joshua Ugwu. Built with intent in Enugu.</p>
          <BackToTop />
        </div>
      </div>
    </footer>
  );
}
