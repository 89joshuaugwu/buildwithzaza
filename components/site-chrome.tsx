"use client";

import type { ReactNode } from "react";
import { usePathname } from "next/navigation";
import { Nav } from "./nav";
import { Footer } from "./footer";

interface Brand { logoUrl?: string; logoScale?: number; logoRadius?: number }

/**
 * Public header + footer around every page except the admin workspace,
 * which has its own shell (see app/admin/layout.tsx).
 */
export function SiteChrome({ brand, children }: { brand: Brand; children: ReactNode }) {
  const pathname = usePathname();
  const isAdmin = pathname.startsWith("/admin");
  if (isAdmin) return <div id="content" tabIndex={-1} className="outline-none">{children}</div>;
  return (
    <>
      <a href="#content" className="skip-link">Skip to content</a>
      <Nav {...brand} />
      <div id="content" tabIndex={-1} className="outline-none">{children}</div>
      <Footer {...brand} />
    </>
  );
}
