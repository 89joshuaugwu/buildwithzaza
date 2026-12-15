"use client";

import { useEffect, useRef, type ReactNode } from "react";

interface ScrollRevealProps {
  children: ReactNode;
  className?: string;
  delay?: number;
  stagger?: boolean;
  as?: "div" | "section" | "ul" | "ol" | "li";
}

// Content stays visible in server HTML, with or without JavaScript.
export function ScrollReveal({
  children,
  className = "",
  delay = 0,
  stagger = false,
  as = "div",
}: ScrollRevealProps) {
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || !("IntersectionObserver" in window) || matchMedia("(prefers-reduced-motion: reduce)").matches)
      return;
    const observer = new IntersectionObserver(
      (entries) => {
        let index = 0;
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          const target = entry.target as HTMLElement;
          target.style.setProperty("--wait", `${delay + index++ * 0.09}s`);
          target.classList.add("arrive");
          observer.unobserve(target);
        }
      },
      { rootMargin: "0px 0px -3%" },
    );
    const targets = stagger ? Array.from(el.children) : [el];
    targets.forEach((target) => observer.observe(target));
    return () => observer.disconnect();
  }, [stagger, delay]);
  const Tag = as;
  return (
    <Tag
      ref={(node: HTMLElement | null) => {
        ref.current = node;
      }}
      className={className}
    >
      {children}
    </Tag>
  );
}

export function RevealItem({
  children,
  className,
  as: Tag = "div",
}: {
  children: ReactNode;
  className?: string;
  as?: "div" | "li" | "article";
}) {
  return <Tag className={className}>{children}</Tag>;
}
