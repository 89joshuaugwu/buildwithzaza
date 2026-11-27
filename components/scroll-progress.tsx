"use client";

import { motion, useReducedMotion, useScroll, useSpring } from "motion/react";

/** Thin reading-progress bar under the header. Transform-only; hidden for reduced motion. */
export function ScrollProgress() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 200, damping: 40, restDelta: 0.001 });
  const reduce = useReducedMotion();
  if (reduce) return null;
  return <motion.div aria-hidden="true" style={{ scaleX }} className="absolute inset-x-0 bottom-0 h-0.5 origin-left bg-brand" />;
}
