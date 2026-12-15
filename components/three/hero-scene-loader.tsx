"use client";

import { useEffect, useRef, useState } from "react";
import { MoveHorizontal, Pause, Play } from "lucide-react";

// A render of the same geometry stays visible during download and on
// devices with WebGL disabled. No 3D code is needed for the static path.
export function HeroSceneLoader() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [ready, setReady] = useState(false);
  const [paused, setPaused] = useState(false);
  const pausedRef = useRef(false);
  useEffect(() => {
    const el = canvas.current!;
    const media = matchMedia("(prefers-reduced-motion: reduce)");
    let stop: (() => void) | undefined;
    let ended = false;
    async function start() {
      if (media.matches || ended || stop) return;
      if ("connection" in navigator && (navigator.connection as { saveData?: boolean })?.saveData) return;
      const gl = el.getContext("webgl2", { alpha: true, antialias: true, powerPreference: "low-power" });
      if (!gl) return;
      try {
        const { createScene } = await import("./hero-scene");
        if (ended || media.matches || stop) return;
        const scene = createScene(el, gl);
        let frame = 0,
          time = 0,
          last = 0,
          visible = false;
        let pitch = 0,
          yaw = 0,
          toPitch = 0,
          toYaw = 0,
          turn = 0,
          mood = 0;
        let drag: { x: number; y: number; start: number } | null = null;
        const draw = () =>
          scene.render(time, pitch, yaw, Math.min(1, Math.max(0, window.scrollY / innerHeight)), mood);
        const tick = (now: number) => {
          frame = 0;
          if (!visible || document.hidden || pausedRef.current) return;
          const dt = Math.min((now - last) / 1000, 0.06);
          if (dt > 1 / 55) {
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
          if (!frame && visible && !document.hidden && !pausedRef.current) frame = requestAnimationFrame(tick);
        };
        const resize = new ResizeObserver(() => {
          scene.resize();
          draw();
        });
        const view = new IntersectionObserver(([entry]) => {
          visible = entry.isIntersecting;
          wake();
        });
        const down = (e: PointerEvent) => {
          if (!e.isPrimary || e.button !== 0 || pausedRef.current) return;
          drag = { x: e.clientX, y: e.clientY, start: turn };
          el.setPointerCapture(e.pointerId);
        };
        const move = (e: PointerEvent) => {
          if (!e.isPrimary || pausedRef.current) return;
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
          mood = (mood + 1) % 3;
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
        el.addEventListener("resume", wake, opts);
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
        stop?.();
        setReady(false);
      }
    }
    function onChange() {
      if (media.matches) {
        stop?.();
        setReady(false);
      } else void start();
    }
    media.addEventListener("change", onChange);
    void start();
    return () => {
      ended = true;
      media.removeEventListener("change", onChange);
      stop?.();
    };
  }, []);
  return (
    <div className="machine" data-ready={ready} data-paused={paused}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/studio/workstation.webp"
        width="890"
        height="775"
        fetchPriority="high"
        alt={ready ? "" : "A floating lavender computer with a smiling pixel display and mechanical keyboard"}
      />
      <canvas
        ref={canvas}
        role={ready && !paused ? "button" : undefined}
        aria-label={ready && !paused ? "Spin the computer and change its expression" : undefined}
        aria-hidden={!ready || paused}
        tabIndex={ready && !paused ? 0 : -1}
      />
      {ready && (
        <div className="machine-tools">
          <span>
            <MoveHorizontal size={16} />
            {paused ? "Motion paused" : "Drag to rotate"}
          </span>
          <button
            type="button"
            aria-label={paused ? "Play animation" : "Pause animation"}
            onClick={() => {
              pausedRef.current = !paused;
              setPaused(!paused);
              if (paused) canvas.current?.dispatchEvent(new Event("resume"));
            }}
          >
            {paused ? <Play size={13} /> : <Pause size={13} />}
          </button>
        </div>
      )}
    </div>
  );
}
