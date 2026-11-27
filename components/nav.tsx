"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion, useMotionValueEvent, useReducedMotion, useScroll } from "motion/react";
import { ArrowUpRight, Menu, X } from "lucide-react";
import { ThemeToggle } from "./theme-toggle";
import { BrandLogo } from "./brand-logo";
import { ScrollProgress } from "./scroll-progress";

const LINKS = [
  { href: "/projects", label: "Work" },
  { href: "/ventures", label: "Ventures" },
  { href: "/shop", label: "Shop" },
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
];

const EASE_OUT = [0.16, 1, 0.3, 1] as const;
const EASE_IN = [0.7, 0, 0.84, 0] as const;

function isActive(pathname: string, href: string) {
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function Nav({ logoUrl, logoScale = 100, logoRadius = 8 }: { logoUrl?: string; logoScale?: number; logoRadius?: number }) {
  const pathname = usePathname();
  const reduce = useReducedMotion();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [hidden, setHidden] = useState(false);
  const menuButton = useRef<HTMLButtonElement>(null);
  const firstLink = useRef<HTMLAnchorElement>(null);
  const { scrollY } = useScroll();

  // Hide the bar while reading down the page, bring it back on any upward scroll.
  useMotionValueEvent(scrollY, "change", (y) => {
    const prev = scrollY.getPrevious() ?? 0;
    setScrolled(y > 8);
    setHidden(!open && y > 240 && y > prev + 4);
    if (y < prev - 4) setHidden(false);
  });

  useEffect(() => setOpen(false), [pathname]);

  useEffect(() => {
    if (!open) return;
    const { overflow } = document.body.style;
    document.body.style.overflow = "hidden";
    firstLink.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        menuButton.current?.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = overflow;
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <header
      className={`sticky top-0 z-50 border-b transition-[translate,border-color] duration-200 ease-out bg-bg ${scrolled || open ? "border-border" : "border-transparent"} ${hidden && !reduce ? "-translate-y-full" : ""}`}
    >
      <div className="container-page flex h-16 items-center justify-between gap-4 md:h-[4.5rem]">
        <Link href="/" className="rounded-sm" aria-label="buildwithzaza home">
          <BrandLogo logoUrl={logoUrl} logoScale={logoScale} logoRadius={logoRadius} />
        </Link>

        <nav aria-label="Main" className="hidden md:block">
          <ul className="flex items-center gap-1 rounded-full border border-border bg-surface p-1">
            {LINKS.map((link) => {
              const active = isActive(pathname, link.href);
              return (
                <li key={link.href} className="relative">
                  {active && (
                    <motion.span
                      layoutId="nav-pill"
                      className="absolute inset-0 rounded-full bg-fg"
                      transition={reduce ? { duration: 0 } : { duration: 0.3, ease: EASE_OUT }}
                    />
                  )}
                  <Link
                    href={link.href}
                    aria-current={active ? "page" : undefined}
                    className={`relative block rounded-full px-4 py-2 text-sm font-medium transition-colors duration-150 ${active ? "text-bg" : "text-fg-muted hover:text-fg"}`}
                  >
                    {link.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="flex items-center gap-2">
          <ThemeToggle />
          <Link href="/hire" className="btn btn-primary btn-sm hidden md:inline-flex">
            Start a project <ArrowUpRight size={16} className="arrow" aria-hidden="true" />
          </Link>
          <button
            ref={menuButton}
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
            aria-controls="mobile-menu"
            className="icon-btn md:hidden"
          >
            {open ? <X size={20} aria-hidden="true" /> : <Menu size={20} aria-hidden="true" />}
          </button>
        </div>
      </div>
      <ScrollProgress />

      <AnimatePresence>
        {open && (
          <motion.div
            id="mobile-menu"
            initial={reduce ? false : { opacity: 0 }}
            animate={{ opacity: 1, transition: { duration: 0.2, ease: EASE_OUT } }}
            exit={{ opacity: 0, transition: { duration: 0.15, ease: EASE_IN } }}
            className="fixed inset-x-0 bottom-0 top-16 z-40 overflow-y-auto border-t border-border bg-bg md:hidden"
          >
            <nav aria-label="Mobile" className="container-page flex min-h-full flex-col py-6">
              <ul className="divide-y divide-border border-y border-border">
                {LINKS.map(({ href, label }, i) => {
                  const active = isActive(pathname, href);
                  return (
                    <motion.li
                      key={href}
                      initial={reduce ? false : { opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0, transition: { duration: 0.3, ease: EASE_OUT, delay: 0.04 + i * 0.04 } }}
                    >
                      <Link
                        ref={i === 0 ? firstLink : undefined}
                        href={href}
                        aria-current={active ? "page" : undefined}
                        className="flex items-center justify-between py-4 font-display text-3xl font-medium tracking-[-0.02em]"
                      >
                        <span className={active ? "text-brand" : "text-fg"}>{label}</span>
                        <ArrowUpRight size={22} className="text-fg-muted" aria-hidden="true" />
                      </Link>
                    </motion.li>
                  );
                })}
              </ul>
              <div className="mt-auto pt-8">
                <Link href="/hire" className="btn btn-primary w-full">
                  Start a project <ArrowUpRight size={16} aria-hidden="true" />
                </Link>
                <p className="mt-4 text-center text-sm text-fg-muted">Based in Enugu, Nigeria · working with teams anywhere</p>
              </div>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
