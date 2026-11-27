"use client";

import { motion, useReducedMotion, type Variants } from "motion/react";
import type { ReactNode } from "react";

interface ScrollRevealProps {
  children: ReactNode;
  className?: string;
  /** Delay in seconds, for when several of these sit in sequence. */
  delay?: number;
  /** Use for a group wrapper whose children should stagger in one-by-one. */
  stagger?: boolean;
  as?: "div" | "section" | "ul" | "ol" | "li";
}

const EASE_OUT = [0.16, 1, 0.3, 1] as const;

const item: Variants = {
  hidden: { opacity: 0, y: 12 },
  show: { opacity: 1, y: 0, transition: { duration: 0.3, ease: EASE_OUT } },
};

const group: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.06 } },
};

/**
 * Fade-and-rise on scroll into view, once. Renders a plain element with no
 * animation at all for prefers-reduced-motion — genuinely static.
 */
export function ScrollReveal({ children, className, delay = 0, stagger = false, as = "div" }: ScrollRevealProps) {
  const reduceMotion = useReducedMotion();
  if (reduceMotion) {
    const Tag = as;
    return <Tag className={className}>{children}</Tag>;
  }
  const MotionTag = motion[as];
  return (
    <MotionTag
      className={className}
      initial="hidden"
      whileInView="show"
      viewport={{ once: true, margin: "-64px" }}
      variants={stagger ? group : item}
      transition={!stagger ? { delay } : undefined}
    >
      {children}
    </MotionTag>
  );
}

/** Child item for use inside a `stagger` ScrollReveal group. */
export function RevealItem({ children, className, as = "div" }: { children: ReactNode; className?: string; as?: "div" | "li" | "article" }) {
  const reduceMotion = useReducedMotion();
  if (reduceMotion) {
    const Tag = as;
    return <Tag className={className}>{children}</Tag>;
  }
  const MotionTag = motion[as];
  return <MotionTag className={className} variants={item}>{children}</MotionTag>;
}
