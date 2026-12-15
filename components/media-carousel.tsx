"use client";

import { useState } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";

interface GalleryProps {
  images: string[];
  title: string;
  className?: string;
  priority?: boolean;
}

export function MediaCarousel({ images, title, className = "", priority = false }: GalleryProps) {
  const [index, setIndex] = useState(0);
  if (!images.length) return null;
  const current = index % images.length;
  const step = (by: number) => setIndex((i) => (i + by + images.length) % images.length);
  return (
    <div
      role="group"
      aria-label={`${title} gallery`}
      className={`gallery relative overflow-hidden ${className}`}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        key={images[current]}
        src={images[current]}
        alt={`${title} preview ${current + 1}`}
        loading={priority || current !== 0 ? "eager" : "lazy"}
        decoding="async"
        className="absolute inset-0 h-full w-full object-contain"
      />
      {images.length > 1 && (
        <div className="gallery-controls">
          <button type="button" aria-label="Previous screen" onClick={() => step(-1)}>
            <ArrowLeft size={17} />
          </button>
          <span aria-live="polite" aria-atomic>
            {current + 1} / {images.length}
          </span>
          <button type="button" aria-label="Next screen" onClick={() => step(1)}>
            <ArrowRight size={17} />
          </button>
        </div>
      )}
    </div>
  );
}
