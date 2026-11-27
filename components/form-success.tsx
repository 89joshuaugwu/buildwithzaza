"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { motion, useReducedMotion } from "motion/react";
import { Check } from "lucide-react";

/** Confirmation panel after a form submits. Moves focus to the heading so screen readers announce it. */
export function FormSuccess({ title, body }: { title: string; body: string }) {
  const heading = useRef<HTMLHeadingElement>(null);
  const reduce = useReducedMotion();
  useEffect(() => heading.current?.focus(), []);
  return (
    <div className="card card-shadow flex flex-col items-center px-6 py-16 text-center sm:px-12">
      <motion.span
        initial={reduce ? false : { scale: 0.6, opacity: 0 }}
        animate={{ scale: 1, opacity: 1, transition: { duration: 0.3, ease: [0.16, 1, 0.3, 1] } }}
        className="grid h-14 w-14 place-items-center rounded-full bg-success-soft text-success"
      >
        <Check size={28} aria-hidden="true" />
      </motion.span>
      <h2 ref={heading} tabIndex={-1} className="mt-6 font-display text-3xl font-semibold tracking-[-0.02em] outline-none">{title}</h2>
      <p className="mt-3 max-w-md text-base leading-relaxed text-fg-muted">{body}</p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link href="/projects" className="btn btn-primary">Browse the work</Link>
        <Link href="/" className="btn btn-secondary">Back home</Link>
      </div>
    </div>
  );
}
