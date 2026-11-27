"use client";

/* eslint-disable @next/next/no-img-element */
import { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";

export function MediaCarousel({ images, title, className = "", priority = false }: { images: string[]; title: string; className?: string; priority?: boolean }) {
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    if (images.length < 2 || reduceMotion || paused) return;
    const timer = window.setInterval(() => setActive((c) => (c + 1) % images.length), 4200);
    return () => window.clearInterval(timer);
  }, [images.length, reduceMotion, paused]);

  if (!images.length) return null;
  return (
    <div
      className={`group/carousel relative overflow-hidden ${className}`}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      <AnimatePresence initial={false}>
        <motion.img
          key={images[active]}
          initial={reduceMotion ? false : { opacity: 0 }}
          animate={{ opacity: 1, transition: { duration: 0.3, ease: [0.16, 1, 0.3, 1] } }}
          exit={{ opacity: 0, transition: { duration: 0.2, ease: [0.7, 0, 0.84, 0] } }}
          src={images[active]}
          alt={`${title} screen ${active + 1} of ${images.length}`}
          loading={priority && active === 0 ? "eager" : "lazy"}
          decoding="async"
          className="zoom-media absolute inset-0 h-full w-full object-cover object-top"
        />
      </AnimatePresence>
      {images.length > 1 && (
        <div className="absolute bottom-3 left-1/2 flex -translate-x-1/2 items-center gap-0.5 rounded-full border border-white/15 bg-ink/70 px-1 py-0.5">
          {images.map((image, index) => (
            <button
              key={image}
              type="button"
              onClick={(e) => { e.preventDefault(); e.stopPropagation(); setActive(index); }}
              aria-label={`Show screen ${index + 1}`}
              aria-current={active === index ? "true" : undefined}
              className="grid h-6 w-6 place-items-center"
            >
              <span className={`block h-1.5 rounded-full transition-[width,background-color] duration-200 ${active === index ? "w-4 bg-white" : "w-1.5 bg-white/50"}`} />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
