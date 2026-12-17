"use client";

import { useEffect, useRef, useState } from "react";

// A render of the same geometry stays visible during download and on
// devices with WebGL disabled. No 3D code is needed for the static path.
export function HeroSceneLoader() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const el = canvas.current!;
    const media = matchMedia("(prefers-reduced-motion: reduce)");
    let stop: (() => void) | undefined;
    let pending: AbortController | undefined;
    let ended = false;
    async function start() {
      if (media.matches || ended || stop || pending) return;
      if ("connection" in navigator && (navigator.connection as { saveData?: boolean })?.saveData) return;
      const gl = el.getContext("webgl2", { alpha: true, antialias: true, powerPreference: "low-power" });
      if (!gl) return;
      const request = new AbortController();
      pending = request;
      try {
        const [{ createScene, monogram }, bytes] = await Promise.all([
          import("./hero-scene"),
          fetch("/film/inset.glb", { signal: request.signal }).then((response) => {
            if (!response.ok) throw new Error("Inset model unavailable");
            return response.arrayBuffer();
          }),
        ]);
        if (request.signal.aborted) return;
        const model = await monogram(bytes);
        if (request.signal.aborted || gl.isContextLost()) {
          model.rig.geometry.dispose();
          model.rig.material.dispose();
          return;
        }
        const scene = createScene(el, gl, model);
        let frame = 0,
          time = 0,
          last = 0,
          visible = false;
        let pitch = 0,
          yaw = 0,
          toPitch = 0,
          toYaw = 0,
          turn = 0,
          progress = 0,
          frames = 0,
          slow = 0;
        let drag: { x: number; y: number; start: number } | null = null;
        const draw = () => scene.render(time, pitch, yaw, progress);
        const scrub = (e: Event) => {
          progress = (e as CustomEvent<number>).detail;
        };
        const stage = el.closest<HTMLElement>(".opening");
        progress = Number(stage?.dataset.position || 0);

        const tick = (now: number) => {
          frame = 0;
          if (!visible || document.hidden) return;
          const dt = Math.min((now - last) / 1000, 0.06);
          if (dt >= 1 / 75) {
            if (frames < 55) {
              if (dt > 0.035) slow++;
              if (++frames === 55 && slow > 24) scene.resize(720);
            }
            time += dt;
            last = now;
            const k = 1 - Math.exp(-dt * (drag ? 18 : 6));
            yaw += (toYaw + turn - yaw) * k;
            pitch += (toPitch - pitch) * k;
            draw();
          }
          frame = requestAnimationFrame(tick);
        };
        const wake = () => {
          if (!frame && visible && !document.hidden) frame = requestAnimationFrame(tick);
        };
        const resize = new ResizeObserver(() => {
          scene.resize(slow > 24 ? 720 : 1280);
          draw();
        });
        const view = new IntersectionObserver(([entry]) => {
          visible = entry.isIntersecting;
          wake();
        });
        const down = (e: PointerEvent) => {
          if (!e.isPrimary || e.button !== 0) return;
          drag = { x: e.clientX, y: e.clientY, start: turn };
          el.setPointerCapture(e.pointerId);
        };
        const move = (e: PointerEvent) => {
          if (!e.isPrimary) return;
          if (drag) {
            turn = drag.start + ((e.clientX - drag.x) * 7) / el.clientWidth;
            toPitch = Math.max(-0.5, Math.min(0.5, (e.clientY - drag.y) * 0.004));
          } else if (e.pointerType === "mouse") {
            toYaw = (e.clientX / innerWidth - 0.5) * 0.38;
            toPitch = (e.clientY / innerHeight - 0.5) * 0.26;
          }
        };
        const spin = () => {
          turn += 2 * Math.PI;

          wake();
        };
        const up = (e: PointerEvent) => {
          if (!drag) return;
          const click = Math.hypot(e.clientX - drag.x, e.clientY - drag.y) < 6;
          drag = null;
          toPitch = toYaw = 0;
          turn = Math.round(turn / (2 * Math.PI)) * 2 * Math.PI;
          if (click && e.type === "pointerup") spin();
        };
        const key = (e: KeyboardEvent) => {
          if (!e.repeat && (e.key === "Enter" || e.key === " ")) {
            e.preventDefault();
            spin();
          }
        };
        const ac = new AbortController();
        const opts = { signal: ac.signal };
        el.addEventListener("pointerdown", down, opts);
        el.addEventListener("pointerup", up, opts);
        el.addEventListener("pointercancel", up, opts);
        el.addEventListener("keydown", key, opts);
        window.addEventListener("pointermove", move, opts);
        document.addEventListener("visibilitychange", wake, opts);
        stage?.addEventListener("scrub", scrub, opts);
        el.addEventListener(
          "webglcontextlost",
          () => {
            setReady(false);
            stop?.();
          },
          opts,
        );
        stop = () => {
          ac.abort();
          resize.disconnect();
          view.disconnect();
          cancelAnimationFrame(frame);
          scene.dispose();
          stop = undefined;
        };
        scene.resize();
        draw();
        resize.observe(el);
        view.observe(el);
        setReady(true);
      } catch {
        if (!request.signal.aborted) {
          stop?.();
          setReady(false);
        }
      } finally {
        if (pending === request) pending = undefined;
      }
    }
    function onChange() {
      if (media.matches) {
        pending?.abort();
        pending = undefined;
        stop?.();
        setReady(false);
      } else void start();
    }
    media.addEventListener("change", onChange);
    void start();
    return () => {
      ended = true;
      pending?.abort();
      media.removeEventListener("change", onChange);
      stop?.();
    };
  }, []);
  return (
    <div className="machine" data-ready={ready}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/film/monogram.webp?v=inset-1"
        width="1450"
        height="1450"
        fetchPriority="high"
        alt={ready ? "" : "BuildWithZaza’s ivory b with an orange cap and a z cut through the centre"}
      />
      <canvas
        ref={canvas}
        role={ready ? "button" : undefined}
        aria-label={ready ? "Rotate the 3D monogram" : undefined}
        aria-hidden={!ready}
        tabIndex={ready ? 0 : -1}
      />
    </div>
  );
}
