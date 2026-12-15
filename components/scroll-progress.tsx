"use client";
import { motion, useScroll, useSpring } from "motion/react";

// Keep server and client markup identical even when the OS reduces motion.
export function ScrollProgress() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 200, damping: 40, restDelta: 0.001 });
  return (
    <motion.div
      aria-hidden
      style={{ scaleX }}
      className="absolute inset-x-0 bottom-0 h-px origin-left bg-brand motion-reduce:hidden"
    />
  );
}
