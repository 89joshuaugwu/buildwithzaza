"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut, type User } from "firebase/auth";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { auth } from "@/lib/firebase/client";
import { ArrowUpRight, FolderKanban, LayoutDashboard, LogOut, Menu, MessageSquare, Quote, ReceiptText, Settings2, ShoppingBag, X } from "lucide-react";
import { BrandLogo } from "@/components/brand-logo";
import { ThemeToggle } from "@/components/theme-toggle";

const LINKS = [
  { href: "/admin", label: "Overview", icon: LayoutDashboard },
  { href: "/admin/projects", label: "Projects", icon: FolderKanban },
  { href: "/admin/messages", label: "Inbox", icon: MessageSquare },
  { href: "/admin/testimonials", label: "Testimonials", icon: Quote },
  { href: "/admin/products", label: "Shop", icon: ShoppingBag },
  { href: "/admin/orders", label: "Orders", icon: ReceiptText },
  { href: "/admin/profile", label: "Site settings", icon: Settings2 },
];

const EASE_OUT = [0.16, 1, 0.3, 1] as const;

function isActive(pathname: string, href: string) {
  return href === "/admin" ? pathname === "/admin" : pathname === href || pathname.startsWith(`${href}/`);
}

function NavLinks({ pathname, layoutId }: { pathname: string; layoutId: string }) {
  const reduce = useReducedMotion();
  return (
    <ul className="space-y-1">
      {LINKS.map(({ href, label, icon: Icon }) => {
        const active = isActive(pathname, href);
        return (
          <li key={href} className="relative">
            {active && <motion.span layoutId={layoutId} className="absolute inset-0 rounded-sm bg-fg" transition={reduce ? { duration: 0 } : { duration: 0.3, ease: EASE_OUT }} />}
            <Link href={href} aria-current={active ? "page" : undefined} className={`relative flex min-h-11 items-center gap-3 rounded-sm px-3 text-sm font-medium transition-colors duration-150 ${active ? "text-bg" : "text-fg-muted hover:bg-surface-raised hover:text-fg"}`}>
              <Icon size={18} aria-hidden="true" /> {label}
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

function Account({ user }: { user: User }) {
  return (
    <div className="border-t border-border pt-4">
      <div className="flex items-center gap-3 px-3 pb-3">
        <span aria-hidden="true" className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-brand-soft text-sm font-medium text-brand">{(user.displayName || user.email || "A").slice(0, 1).toUpperCase()}</span>
        <span className="min-w-0">
          <span className="block truncate text-sm font-medium">{user.displayName || "Admin"}</span>
          <span className="block truncate text-xs text-fg-muted">{user.email}</span>
        </span>
      </div>
      <Link href="/" className="group flex min-h-11 items-center gap-3 rounded-sm px-3 text-sm font-medium text-fg-muted hover:bg-surface-raised hover:text-fg">
        <ArrowUpRight size={18} className="arrow" aria-hidden="true" /> View public site
      </Link>
      <button type="button" onClick={() => signOut(auth)} className="flex min-h-11 w-full items-center gap-3 rounded-sm px-3 text-sm font-medium text-fg-muted hover:bg-surface-raised hover:text-fg">
        <LogOut size={18} aria-hidden="true" /> Sign out
      </button>
    </div>
  );
}

export function AdminNav({ user }: { user: User }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const reduce = useReducedMotion();

  useEffect(() => setOpen(false), [pathname]);
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <>
      {/* Mobile top bar */}
      <div className="sticky top-0 z-40 flex h-16 items-center justify-between border-b border-border bg-bg px-4 lg:hidden">
        <Link href="/admin" aria-label="Admin overview"><BrandLogo /></Link>
        <div className="flex items-center gap-2">
          <ThemeToggle />
          <button type="button" onClick={() => setOpen(true)} aria-label="Open admin menu" aria-expanded={open} aria-controls="admin-drawer" className="icon-btn"><Menu size={20} aria-hidden="true" /></button>
        </div>
      </div>

      <AnimatePresence>
        {open && (
          <motion.div className="fixed inset-0 z-50 lg:hidden" initial={reduce ? false : { opacity: 0 }} animate={{ opacity: 1, transition: { duration: 0.2 } }} exit={{ opacity: 0, transition: { duration: 0.15 } }}>
            <button type="button" aria-label="Close admin menu" className="absolute inset-0 bg-ink/60" onClick={() => setOpen(false)} />
            <motion.nav
              id="admin-drawer"
              aria-label="Admin"
              initial={reduce ? false : { x: "-100%" }}
              animate={{ x: 0, transition: { duration: 0.3, ease: EASE_OUT } }}
              exit={{ x: "-100%", transition: { duration: 0.2, ease: [0.7, 0, 0.84, 0] } }}
              className="absolute inset-y-0 left-0 flex w-[min(20rem,85vw)] flex-col border-r border-border bg-bg p-4"
            >
              <div className="flex items-center justify-between pb-6">
                <BrandLogo />
                <button type="button" onClick={() => setOpen(false)} aria-label="Close admin menu" className="icon-btn" autoFocus><X size={20} aria-hidden="true" /></button>
              </div>
              <NavLinks pathname={pathname} layoutId="admin-nav-mobile" />
              <div className="mt-auto"><Account user={user} /></div>
            </motion.nav>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Desktop sidebar */}
      <aside className="sticky top-0 hidden h-screen w-64 shrink-0 flex-col border-r border-border bg-surface p-4 lg:flex">
        <div className="flex items-center justify-between px-2 pb-8 pt-2">
          <Link href="/admin" aria-label="Admin overview"><BrandLogo /></Link>
          <ThemeToggle />
        </div>
        <p className="px-3 pb-2 text-xs font-medium uppercase tracking-[0.08em] text-fg-muted">Workspace</p>
        <nav aria-label="Admin"><NavLinks pathname={pathname} layoutId="admin-nav" /></nav>
        <div className="mt-auto"><Account user={user} /></div>
      </aside>
    </>
  );
}
