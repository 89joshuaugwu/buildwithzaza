import { useId } from "react";
import { insetPaths } from "./inset-profile";

export function SectionArt({ name }: { name: "projects" | "ventures" | "contact" | "hire" | "shop" }) {
  const id = useId();
  return (
    <div className={"section-art still-" + name} aria-hidden>
      <svg viewBox="-3 -12 114 158" focusable="false">
        <defs>
          <linearGradient id={id + "-ivory"} x1="0" y1="0" x2="1" y2=".36">
            <stop stopColor="#aaa69e" />
            <stop offset=".34" stopColor="#fffef7" />
            <stop offset=".72" stopColor="#bdbab6" />
            <stop offset="1" stopColor="#fff" />
          </linearGradient>
          <linearGradient id={id + "-ember"} x1="0" y1="0" x2="1" y2=".25">
            <stop stopColor="#eb400a" />
            <stop offset=".48" stopColor="#ff6920" />
            <stop offset=".62" stopColor="#ffaf58" />
            <stop offset=".82" stopColor="#ff571f" />
            <stop offset="1" stopColor="#df3807" />
          </linearGradient>
        </defs>
        {Object.entries(insetPaths).map(([part, d]) => (
          <g key={part} className={`inset-${part}`} fillRule="evenodd">
            <path d={d} transform="translate(7 5)" fill="#39231c" />
            <path d={d} transform="translate(5 4)" fill="#ff6920" />
            <path d={d} transform="translate(4 3)" fill="#302520" />
            <path d={d} transform="translate(2 1)" fill="#84756c" />
            <path d={d} fill={`url(#${id}-${part === "cap" ? "ember" : "ivory"})`} />
          </g>
        ))}
      </svg>
    </div>
  );
}
