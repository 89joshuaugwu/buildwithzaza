"use client";
import { useEffect, useRef, useState } from "react";
import { ReaderError, ReaderLoading } from "./status";

// Keep document styles separate from the portfolio. The frame permits no
// scripts, external resources, forms, popups or navigation of its parent.
const frameSource = `<!doctype html><html lang="en"><head>
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; img-src data:; font-src data:">
<style>
body{margin:0;background:#fff;color:#191817;overflow-wrap:anywhere}
.docx-wrapper{padding:0!important;background:white!important}
.docx-wrapper section.docx{width:100%!important;margin:0!important;box-shadow:none!important;padding:clamp(18px,7vw,70px)!important;border-bottom:10px solid #dad8d4}
img,table{max-width:100%}
</style></head><body><main></main></body></html>`;

export default function WordReader({ format }: { format: "doc" | "docx" }) {
  const frame = useRef<HTMLIFrameElement>(null);
  const [loaded, setLoaded] = useState(false);
  const [text, setText] = useState("");
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;
    async function load() {
      if (format === "docx") {
        if (!loaded) return;
        const doc = frame.current?.contentDocument;
        const main = doc?.querySelector("main");
        if (!doc || !main) return;
        try {
          const [file, { renderAsync }] = await Promise.all([
            fetch("/resume/file", { signal }),
            import("docx-preview"),
          ]);
          if (!file.ok) throw new Error("File unavailable");
          const data = await file.blob();
          if (signal.aborted) return;
          await renderAsync(data, main, undefined, {
            useBase64URL: true,
            ignoreHeight: true,
            renderAltChunks: false,
            ignoreFonts: true,
          });
          // Keep the document in the frame, even when it contains links.
          for (const link of main.querySelectorAll("a")) link.removeAttribute("href");
          if (main.textContent?.trim() || main.querySelector("img")) return;
        } catch {
          if (signal.aborted) return;
        }
      }
      const response = await fetch("/resume/file?view=text", { signal });
      if (!response.ok) throw new Error("Text unavailable");
      const copy = await response.text();
      if (!signal.aborted) setText(copy);
    }
    load().catch(() => {
      if (!signal.aborted) setFailed(true);
    });
    return () => controller.abort();
  }, [format, loaded]);
  if (failed) return <ReaderError />;
  if (text)
    return (
      <div className="reader-scroll" tabIndex={0} role="region" aria-label="Résumé text">
        <article className="reader-copy">
          <p>Text preview · Download for the original layout</p>
          {text.split(/\n+/).map((line, i) => (
            <p key={i}>{line}</p>
          ))}
        </article>
      </div>
    );
  if (format === "doc") return <ReaderLoading />;
  return (
    <iframe
      ref={frame}
      className="reader-word"
      title="Joshua Ugwu’s résumé"
      sandbox="allow-same-origin"
      srcDoc={frameSource}
      onLoad={() => setLoaded(true)}
    />
  );
}
