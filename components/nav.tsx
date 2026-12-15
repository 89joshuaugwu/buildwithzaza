"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowUpRight, X } from "lucide-react";
import { ThemeToggle } from "./theme-toggle";
import { BrandLogo } from "./brand-logo";
import { ScrollProgress } from "./scroll-progress";

const links = [
  ["/", "Home"],
  ["/projects", "Work"],
  ["/ventures", "Ventures"],
  ["/about", "About"],
  ["/shop", "Shop"],
  ["/contact", "Contact"],
];

export function Nav(brand: Parameters<typeof BrandLogo>[0]) {
  const pathname = usePathname();
  const dialog = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);
  const header = useRef<HTMLElement>(null);
  const close = () => dialog.current?.close();

  useEffect(() => {
    const mq = matchMedia("(min-width: 940px)");
    const scroll = () => header.current?.classList.toggle("is-scrolled", scrollY > 12);
    scroll();
    window.addEventListener("scroll", scroll, { passive: true });
    mq.addEventListener("change", close);
    return () => {
      window.removeEventListener("scroll", scroll);
      mq.removeEventListener("change", close);
    };
  }, []);
  useEffect(close, [pathname]);
  useEffect(() => {
    if (!open) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previous;
    };
  }, [open]);

  const menu = (mobile: boolean) =>
    links.map(([url, label], i) => {
      const active = pathname === url || pathname.startsWith(url + "/");
      return (
        <Link
          key={url}
          href={url}
          aria-current={active ? "page" : undefined}
          onClick={close}
          style={{ animationDelay: `${i * 45}ms` }}
        >
          {mobile && <small aria-hidden>0{i + 1}</small>}
          {label}
          {mobile && <ArrowUpRight />}
        </Link>
      );
    });
  const start = (
    <Link href="/hire" className="btn nav-start" onClick={close}>
      Start a project <ArrowUpRight size={17} className="arrow" aria-hidden />
    </Link>
  );
  const logo = (
    <Link href="/" aria-label="BuildWithZaza home" onClick={close}>
      <BrandLogo {...brand} />
    </Link>
  );
  return (
    <header className="mast" ref={header}>
      <div className="container-page mast-row">
        {logo}
        <nav aria-label="Main" className="desktop-links">
          {menu(false)}
        </nav>
        <div className="mast-actions">
          <ThemeToggle />
          {start}
          <button
            className="menu-trigger icon-btn"
            type="button"
            onClick={() => {
              dialog.current?.showModal();
              setOpen(true);
            }}
            aria-controls="mobile-menu"
            aria-label="Open menu"
            aria-expanded={open}
          >
            <span />
            <span />
          </button>
        </div>
      </div>
      <dialog
        id="mobile-menu"
        className="drawer"
        aria-label="Navigation"
        ref={dialog}
        onClose={() => setOpen(false)}
      >
        <div className="container-page">
          <div className="mast-row">
            {logo}
            <button type="button" aria-label="Close menu" className="icon-btn" onClick={close}>
              <X />
            </button>
          </div>
          <nav aria-label="Mobile">{menu(true)}</nav>
          {start}
        </div>
      </dialog>
      <ScrollProgress />
    </header>
  );
}
