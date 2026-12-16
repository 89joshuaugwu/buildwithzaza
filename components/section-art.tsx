import { useId } from "react";
import { svgPath, zContours } from "./z-profile";

export function SectionArt({ name }: { name: "projects" | "ventures" | "contact" | "hire" | "shop" }) {
  const id = useId();
  return (
    <div className={"section-art still-" + name} aria-hidden>
      <svg viewBox="-4 -6 116 94" focusable="false">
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
        {zContours.map((contour, i) => {
          const d = svgPath(contour);
          return (
            <g key={i} className={i ? "z-bottom" : "z-top"}>
              <path d={d} transform="translate(7 6)" fill="#4b291e" />
              <path d={d} transform="translate(5 4)" fill="#ff6b20" />
              <path d={d} transform="translate(3 2)" fill="#302520" />
              <path d={d} fill={`url(#${id}-${i ? "ember" : "ivory"})`} />
            </g>
          );
        })}
      </svg>
    </div>
  );
}
