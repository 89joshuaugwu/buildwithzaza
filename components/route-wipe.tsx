"use client";

import { useLayoutEffect, useRef } from "react";
import { usePathname } from "next/navigation";

// Reveal the next route as soon as the router commits. Native anchors,
// history, focus management and the browser's loading UI stay intact.
export function RouteWipe() {
  const pathname = usePathname();
  const previous = useRef(pathname);
  const layer = useRef<HTMLDivElement>(null);
  // A sticky panel has no stable browser scroll anchor. Restore its in-flow
  // marker when returning from a case study, including after a resize.
  const returnFrom = useRef("");
  useLayoutEffect(() => {
    function onHistory() {
      returnFrom.current =
        location.pathname === "/" && previous.current.startsWith("/projects/") ? previous.current : "";
    }
    window.addEventListener("popstate", onHistory);
    return () => window.removeEventListener("popstate", onHistory);
  }, []);
  useLayoutEffect(() => {
    const from = returnFrom.current;
    returnFrom.current = "";
    if (pathname !== "/" || !from) return;
    const frame = requestAnimationFrame(() => {
      const link = Array.from(
        document.querySelectorAll<HTMLAnchorElement>(".project-set, .catalogue li a"),
      ).find((item) => item.pathname === from);
      const cue = link?.closest(".chapter")?.previousElementSibling;
      if (cue)
        window.scrollTo({ top: cue.getBoundingClientRect().top + window.scrollY, behavior: "instant" });
      else link?.scrollIntoView({ block: "center", behavior: "instant" });
    });
    return () => cancelAnimationFrame(frame);
  }, [pathname]);
  useLayoutEffect(() => {
    const changed = previous.current !== pathname;
    previous.current = pathname;
    if (!changed || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const animations = Array.from(layer.current!.children, (panel, index) =>
      panel.animate([{ transform: "translateY(0)" }, { transform: "translateY(-101%)" }], {
        duration: 440,
        delay: index ? 0 : 65,
        fill: "backwards",
        easing: "cubic-bezier(.76,0,.14,1)",
      }),
    );
    return () => animations.forEach((animation) => animation.cancel());
  }, [pathname]);
  return (
    <div ref={layer} className="route-wipe" aria-hidden>
      <i />
      <i />
    </div>
  );
}
