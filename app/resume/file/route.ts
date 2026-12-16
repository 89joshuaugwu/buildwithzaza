import { getBrandAssets } from "@/lib/data/get-brand";
import { maxResumeBytes, publishedResume, resumeTypes } from "@/lib/resume";

const headers = {
  "Cache-Control": "private, no-store",
  "X-Content-Type-Options": "nosniff",
  "X-Robots-Tag": "noindex",
};

function failure(status: number) {
  return new Response("The résumé is unavailable. Please try again later.", { status, headers });
}

export async function GET(request: Request) {
  const resume = publishedResume((await getBrandAssets()).resumeUrl);
  if (!resume) return failure(404);
  const text = new URL(request.url).searchParams.get("view") === "text";
  if (text && resume.format === "pdf") return failure(400);

  try {
    const original = await fetch(resume.url, {
      cache: "no-store",
      redirect: "error",
      signal: AbortSignal.timeout(20000),
    });
    if (!original.ok || !original.body) return failure(502);
    if (text) {
      // Legacy Word files have no browser renderer. Return selectable plain
      // text only. Preserve the original bytes for the regular download.
      const size = Number(original.headers.get("content-length"));
      if (size > maxResumeBytes) return failure(413);
      const reader = original.body.getReader();
      const chunks: Uint8Array[] = [];
      let total = 0;
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        total += value.byteLength;
        if (total > maxResumeBytes) {
          await reader.cancel();
          return failure(413);
        }
        chunks.push(value);
      }
      const bytes = Buffer.concat(chunks);
      const { default: WordExtractor } = await import("word-extractor");
      const doc = await new WordExtractor().extract(bytes);
      const parts = [
        doc.getHeaders({ includeFooters: false }),
        doc.getBody(),
        doc.getTextboxes(),
        doc.getFooters(),
      ];
      const content = parts
        .map((part) => part.trim())
        .filter(Boolean)
        .join("\n\n");
      if (!content) return failure(422);
      return new Response(content, { headers: { ...headers, "Content-Type": "text/plain; charset=utf-8" } });
    }

    return new Response(original.body, {
      headers: {
        ...headers,
        "Content-Type": resumeTypes[resume.format],
        "Content-Disposition": 'attachment; filename="' + resume.fileName + '"',
      },
    });
  } catch {
    return failure(502);
  }
}
