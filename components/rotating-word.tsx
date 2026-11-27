"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";

/**
 * Cycles through a short list of words in place. Pauses for reduced-motion
 * users (they see the first word) and while the tab is hidden. The full list
 * is exposed to screen readers once, not announced on every change.
 */
export function RotatingWord({ words, interval = 2600, className = "" }: { words: string[]; interval?: number; className?: string }) {
  const [index, setIndex] = useState(0);
  const reduce = useReducedMotion();

  useEffect(() => {
    if (reduce || words.length < 2) return;
    const id = window.setInterval(() => {
      if (document.visibilityState === "visible") setIndex((i) => (i + 1) % words.length);
    }, interval);
    return () => window.clearInterval(id);
  }, [reduce, words.length, interval]);

  return (
    <span className={`relative inline-grid overflow-hidden align-bottom ${className}`}>
      <span className="sr-only">{words.join(", ")}</span>
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.span
          key={words[index]}
          aria-hidden="true"
          className="col-start-1 row-start-1 whitespace-nowrap"
          initial={{ y: "100%", opacity: 0 }}
          animate={{ y: "0%", opacity: 1, transition: { duration: 0.3, ease: [0.16, 1, 0.3, 1] } }}
          exit={{ y: "-100%", opacity: 0, transition: { duration: 0.2, ease: [0.7, 0, 0.84, 0] } }}
        >
          {words[index]}
        </motion.span>
      </AnimatePresence>
    </span>
  );
}
