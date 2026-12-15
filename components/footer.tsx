import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { BrandLogo } from "./brand-logo";
import { BackToTop } from "./back-to-top";

const links = [
  ["Work", "/projects"],
  ["Ventures", "/ventures"],
  ["About", "/about"],
  ["Shop", "/shop"],
  ["Contact", "/contact"],
  ["Start a project", "/hire"],
];

export function Footer(brand: Parameters<typeof BrandLogo>[0]) {
  return (
    <footer className="border-t">
      <div className="container-page">
        <div className="grid gap-9 py-14 sm:grid-cols-2 lg:grid-cols-[1.3fr_1fr_auto] lg:py-20">
          <div className="sm:col-span-2 lg:col-span-1">
            <Link href="/" aria-label="BuildWithZaza home">
              <BrandLogo {...brand} />
            </Link>
            <p className="my-5 text-fg-muted">Product engineering from Enugu, Nigeria.</p>
            <a href="mailto:joshuaugwu89@gmail.com" className="inline-flex items-center gap-2 hover:text-brand">
              joshuaugwu89@gmail.com <ArrowUpRight size={17} className="arrow" />
            </a>
          </div>
          <nav aria-label="Footer" className="grid grid-cols-2 items-start gap-x-5 gap-y-2 text-sm">
            {links.map(([title, path]) => (
              <Link className="w-fit py-2 hover:text-brand" key={path} href={path}>
                {title}
              </Link>
            ))}
          </nav>
          <div className="flex gap-5 text-sm sm:flex-col sm:gap-2">
            <a
              className="flex items-center gap-1 py-2 hover:text-brand"
              href="https://github.com/89joshuaugwu"
              rel="noreferrer"
              target="_blank"
            >
              GitHub <ArrowUpRight size={15} className="arrow" />
            </a>
            <a
              className="flex items-center gap-1 py-2 hover:text-brand"
              href="https://linkedin.com/in/joshua-ugwu-63b2b0283"
              rel="noreferrer"
              target="_blank"
            >
              LinkedIn <ArrowUpRight size={15} className="arrow" />
            </a>
          </div>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-3 border-t py-5 text-xs text-fg-muted sm:text-sm">
          <p>© {new Date().getFullYear()} Joshua Ugwu</p>
          <Link href="/privacy" className="hover:text-brand">
            Privacy
          </Link>
          <BackToTop />
        </div>
      </div>
    </footer>
  );
}
