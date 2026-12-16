"use client";
import { useRef, type ReactNode } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";

if (typeof window !== "undefined") gsap.registerPlugin(ScrollTrigger, useGSAP);

export function Film({ children }: { children: ReactNode }) {
  const root = useRef<HTMLElement>(null);
  useGSAP(
    () => {
      const main = root.current!;
      const media = gsap.matchMedia();
      media.add(
        "(prefers-reduced-motion: no-preference)",
        () => {
          const q = gsap.utils.selector(main);
          const opening = q(".opening")[0] as HTMLElement;
          function scrub(t: number) {
            opening.dataset.position = String(t);
            opening.dispatchEvent(new CustomEvent("scrub", { detail: t }));
          }
          const progress = { t: 0 };
          const hero = gsap.timeline({
            defaults: { ease: "none" },
            scrollTrigger: {
              trigger: opening,
              start: "top top",
              end: "bottom bottom",
              scrub: 0.23,
              invalidateOnRefresh: true,
            },
          });
          hero
            .to(progress, { t: 1, duration: 1, onUpdate: () => scrub(progress.t) }, 0)
            .to(q(".identity"), { yPercent: -38, autoAlpha: 0, duration: 0.39 }, 0)
            .to(q(".lower"), { autoAlpha: 0, y: 22, duration: 0.18 }, 0)
            .to(q(".valley"), { scale: 1.42, transformOrigin: "70% 62%", duration: 0.98 }, 0)
            .to(q(".sculpture"), { left: "50%", top: "50%", duration: 0.56, ease: "power1.inOut" }, 0)
            .to(q(".sculpture"), { scale: 1.1, duration: 0.34 }, 0)
            .to(
              q(".sculpture"),
              {
                scale: () => Math.max(1.5, (window.innerWidth * 1.09) / q(".sculpture")[0].offsetWidth),
                duration: 0.36,
                ease: "power1.in",
              },
              0.34,
            )
            .to(q(".eclipse"), { opacity: 0.91, duration: 0.44 }, 0.55)
            .fromTo(
              q(".intertitle div"),
              { yPercent: 65, opacity: 0 },
              { opacity: 1, yPercent: 0, duration: 0.29, stagger: 0.035, ease: "power2.out" },
              0.65,
            );
          const chapters = q(".chapter") as HTMLElement[];
          // Measure flow positions separately from panels that may be pinned at refresh.
          const cues = q(".cue") as HTMLElement[];
          for (const [i, panel] of chapters.entries()) {
            const local = gsap.utils.selector(panel);
            const fromLeft = i % 2 === 0;
            const tl = gsap.timeline({
              scrollTrigger: {
                trigger: cues[i],
                start: "top bottom",
                end: "top top",
                scrub: 0.18,
                invalidateOnRefresh: true,
              },
            });
            tl.from(local(".backcloth"), { scale: 1.27, yPercent: -8, duration: 1, ease: "none" }, 0)
              .from(
                local(".product"),
                {
                  yPercent: 39,
                  rotationZ: fromLeft ? 9 : -9,
                  scale: 0.66,
                  duration: 0.79,
                  ease: "power2.out",
                },
                0.21,
              )
              .from(
                local(".gimbal"),
                { rotationY: fromLeft ? 51 : -46, rotationX: 18, duration: 0.75, ease: "power1.out" },
                0.25,
              )
              .from(local(".legend"), { opacity: 0, y: 86, duration: 0.5, ease: "power2.out" }, 0.43)
              .from(local(".project-credit"), { opacity: 0, x: 48, duration: 0.27 }, 0.71);
            const phone = local(".handset");
            if (phone.length)
              tl.from(
                phone,
                { yPercent: 65, xPercent: 60, rotate: 16, duration: 0.52, ease: "power3.out" },
                0.48,
              );
            const next = cues[i + 1];
            if (next) {
              gsap
                .timeline({
                  scrollTrigger: { trigger: next, start: "top bottom", end: "top top", scrub: true },
                  defaults: { ease: "none" },
                })
                .to(local(".project-set"), { scale: 0.87, yPercent: -7, duration: 1 }, 0)
                .to(local(".shading"), { opacity: 0.87, duration: 0.85 }, 0)
                .to(local(".gimbal"), { yPercent: -16, duration: 0.94 }, 0);
            }
          }
          for (const el of q(".catalogue li, .catalogue-top, .notes")) {
            gsap.from(el, {
              y: 44,
              opacity: 0.2,
              ease: "power1.out",
              scrollTrigger: {
                trigger: el,
                start: "top 98%",
                end: "top 78%",
                scrub: 0.2,
              },
            });
          }
          gsap.from(q(".outro-land"), {
            scale: 1.35,
            yPercent: -10,
            ease: "none",
            scrollTrigger: {
              trigger: q(".outro")[0],
              start: "top bottom",
              end: "bottom bottom",
              scrub: true,
            },
          });
          // Keyboard and reverse navigation must never leave focus behind a sticky scene.
          function followFocus(e: FocusEvent) {
            if (!(e.target instanceof HTMLElement) || !e.target.matches(":focus-visible")) return;
            const chapter = e.target.closest(".chapter");
            if (chapter?.previousElementSibling)
              window.scrollTo({
                top: chapter.previousElementSibling.getBoundingClientRect().top + window.scrollY,
                behavior: "instant",
              });
            if (opening.contains(e.target) && scrollY > 40) window.scrollTo({ top: 0, behavior: "instant" });
          }
          main.addEventListener("focusin", followFocus);
          const refresh = requestAnimationFrame(() => ScrollTrigger.refresh());
          return () => {
            main.removeEventListener("focusin", followFocus);
            cancelAnimationFrame(refresh);
            scrub(0);
          };
        },
        main,
      );
      return () => media.revert();
    },
    { scope: root },
  );
  return (
    <main ref={root} className="film">
      {children}
    </main>
  );
}
