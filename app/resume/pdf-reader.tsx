"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, Minus, Plus, Scan } from "lucide-react";
import { Document, Page, pdfjs } from "react-pdf";
import "react-pdf/dist/Page/AnnotationLayer.css";
import "react-pdf/dist/Page/TextLayer.css";
import { ReaderError, ReaderLoading } from "./status";

pdfjs.GlobalWorkerOptions.workerSrc = new URL(
  "pdfjs-dist/legacy/build/pdf.worker.min.mjs",
  import.meta.url,
).toString();

export default function PdfReader() {
  const viewport = useRef<HTMLDivElement>(null);
  const [count, setCount] = useState(0);
  const [current, setCurrent] = useState(1);
  const [failed, setFailed] = useState(false);
  const [available, setAvailable] = useState(0);
  const [aspects, setAspects] = useState<Record<number, number>>({});
  const [natural, setNatural] = useState(816);
  const [manual, setManual] = useState<number>();
  const [sidebar, setSidebar] = useState(false);
  const fit = Math.min(available, 1600);
  const width = manual ?? Math.min(natural, fit);
  const zoom = Math.round((100 * width) / natural);
  const pages = Array.from({ length: count }, (_, i) => i + 1);
  const anchor = useRef<{ x: number; y: number } | null>(null);

  useEffect(() => {
    const el = viewport.current;
    if (!el) return;
    const measure = () => {
      const next = el.clientWidth - (el.clientWidth < 640 ? 24 : 68);
      setAvailable(next);
      setSidebar(window.matchMedia("(min-width: 1040px)").matches && count <= 12);
    };
    const resize = new ResizeObserver(measure);
    resize.observe(el);
    measure();
    return () => resize.disconnect();
  }, [count, failed]);

  // Keep the same point in the document under the centre of the screen on zoom.
  function resizeTo(next?: number) {
    const el = viewport.current;
    if (!el || next === manual) return;
    anchor.current = {
      x: (el.scrollLeft + el.clientWidth / 2) / el.scrollWidth,
      y: el.scrollTop < 5 ? 0 : (el.scrollTop + el.clientHeight / 2) / el.scrollHeight,
    };
    setManual(next);
  }
  useLayoutEffect(() => {
    const el = viewport.current,
      at = anchor.current;
    if (!el || !at) return;
    el.scrollLeft = at.x * el.scrollWidth - el.clientWidth / 2;
    el.scrollTop = at.y * el.scrollHeight - el.clientHeight / 2;
    anchor.current = null;
  }, [manual]);
  function trackPage() {
    const el = viewport.current;
    if (!el) return;
    const line = el.getBoundingClientRect().top + el.clientHeight * 0.45;
    let visible = 1;
    for (const item of el.querySelectorAll<HTMLElement>("[data-sheet]")) {
      if (item.getBoundingClientRect().top > line) break;
      visible = Number(item.dataset.sheet);
    }
    if (el.scrollTop + el.clientHeight >= el.scrollHeight - 1 && el.scrollTop > 0) visible = count;
    setCurrent(visible);
  }
  function go(page: number) {
    const el = viewport.current;
    const target = el?.querySelector<HTMLElement>('[data-sheet="' + page + '"]');
    if (!el || !target) return;
    el.scrollTo({
      top: el.scrollTop + target.getBoundingClientRect().top - el.getBoundingClientRect().top - 16,
      behavior: "instant",
    });
    setCurrent(page);
  }
  const step = Math.round(natural * 0.15);
  const minWidth = Math.min(fit, Math.round(natural * 0.5));
  const maxWidth = Math.max(fit, Math.min(2048, Math.round(natural * 2.5)));
  const fail = () => setFailed(true);
  if (failed) return <ReaderError />;
  return (
    <>
      {count > 0 && width > 0 && (
        <div className="reader-tools" role="group" aria-label="Document controls">
          <button
            type="button"
            className="reader-icon"
            aria-label="Previous page"
            title="Previous page"
            onClick={() => go(current - 1)}
            disabled={current <= 1}
          >
            <ChevronLeft />
          </button>
          <span className="page-count" aria-live="polite" aria-atomic="true">
            <span className="sr-only">Page </span>
            {current}
            <span> / </span>
            {count}
          </span>
          <button
            type="button"
            className="reader-icon"
            aria-label="Next page"
            title="Next page"
            onClick={() => go(current + 1)}
            disabled={current === count}
          >
            <ChevronRight />
          </button>
          <i aria-hidden />
          <button
            type="button"
            className="reader-icon"
            aria-label="Zoom out"
            title="Zoom out"
            onClick={() => resizeTo(Math.max(minWidth, width - step))}
            disabled={width <= minWidth}
          >
            <Minus />
          </button>
          <button
            type="button"
            className="reader-zoom"
            aria-label={zoom + "% zoom, reset zoom"}
            title="Reset zoom"
            onClick={() => resizeTo()}
          >
            {zoom}%
          </button>
          <button
            type="button"
            className="reader-icon"
            aria-label="Zoom in"
            title="Zoom in"
            onClick={() => resizeTo(Math.min(maxWidth, width + step))}
            disabled={width >= maxWidth}
          >
            <Plus />
          </button>
          <button
            type="button"
            className="reader-icon"
            aria-label="Fit to width"
            title="Fit to width"
            onClick={() => resizeTo(fit)}
          >
            <Scan />
          </button>
        </div>
      )}
      <Document
        file="/resume/file"
        className="reader-pdf"
        suspense={false}
        loading={<ReaderLoading />}
        error={<ReaderError />}
        onLoadSuccess={({ numPages }) => setCount(numPages)}
        onLoadError={fail}
        onPassword={fail}
        externalLinkTarget="_blank"
        externalLinkRel="noopener noreferrer"
        onItemClick={({ pageNumber }) => go(pageNumber)}
      >
        {sidebar && (
          <nav className="reader-thumbs" aria-label="Résumé pages">
            <p>Pages</p>
            {pages.map((n) => (
              <button
                type="button"
                className="reader-thumb"
                aria-label={"Go to page " + n}
                aria-current={current === n ? "page" : undefined}
                onClick={() => go(n)}
                key={n}
              >
                <Page
                  _enableRegisterUnregisterPage={false}
                  pageNumber={n}
                  width={106}
                  loading={null}
                  renderAnnotationLayer={false}
                  renderTextLayer={false}
                  devicePixelRatio={1.25}
                />
                <span aria-hidden>{String(n).padStart(2, "0")}</span>
              </button>
            ))}
          </nav>
        )}
        <div
          ref={viewport}
          className="reader-scroll"
          tabIndex={0}
          role="region"
          aria-label="Résumé document"
          onScroll={trackPage}
        >
          {width > 0 && (
            <div className="reader-pages" style={{ width }}>
              {pages.map((n) => (
                <div
                  data-sheet={n}
                  className="reader-paper"
                  style={{ height: Math.ceil(width * (aspects[n] ?? 792 / 612)) }}
                  key={n}
                  aria-label={"Page " + n}
                  role="group"
                >
                  <Page
                    pageNumber={n}
                    width={width}
                    devicePixelRatio={Math.min(2400 / width, Math.max(1.5, window.devicePixelRatio))}
                    loading={<ReaderLoading />}
                    onLoadError={fail}
                    onRenderError={fail}
                    onLoadSuccess={(page) => {
                      // Reserve each sheet's dimensions while PDF.js replaces the canvas on zoom.
                      const aspect = page.originalHeight / page.originalWidth;
                      setAspects((prev) => (prev[n] === aspect ? prev : { ...prev, [n]: aspect }));
                      if (n === 1) setNatural(Math.round((page.originalWidth * 4) / 3));
                    }}
                  />
                </div>
              ))}
            </div>
          )}
        </div>
      </Document>
    </>
  );
}
