"use client";

/* eslint-disable @next/next/no-img-element */

import { useEffect, useState, type FormEvent } from "react";
import { doc, getDoc, setDoc } from "firebase/firestore";
import { BrandLogo } from "@/components/brand-logo";
import { customBrandImage } from "@/lib/data/brand-defaults";
import { db } from "@/lib/firebase/client";
import { maxResumeBytes, resumeFormat } from "@/lib/resume";
import { FileUpload } from "@/components/admin/file-upload";
import { ImageUpload } from "@/components/admin/image-upload";
import { CheckCircle2, Loader2, Plus, X } from "lucide-react";
import { AdminError, AdminPageHeader, FormSkeleton } from "@/components/admin/page-header";

interface BuildLogLine {
  cmd: string;
  status: "live" | "shipping";
  detail: string;
}

export default function AdminProfilePage() {
  const [bio, setBio] = useState("");
  const [currentlyBuilding, setCurrentlyBuilding] = useState("");
  const [resumeUrl, setResumeUrl] = useState("");
  const [publishedUrl, setPublishedUrl] = useState("");
  const [resumeName, setResumeName] = useState("");
  const [logoUrl, setLogoUrl] = useState("");
  const [faviconUrl, setFaviconUrl] = useState("");
  const [logoScale, setLogoScale] = useState(100);
  const [logoRadius, setLogoRadius] = useState(10);
  const [faviconScale, setFaviconScale] = useState(100);
  const [faviconRadius, setFaviconRadius] = useState(16);
  const [buildLog, setBuildLog] = useState<BuildLogLine[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  const [loadError, setLoadError] = useState(false);
  const [saveError, setSaveError] = useState("");

  useEffect(() => {
    async function load() {
      let data;
      try {
        const snap = await getDoc(doc(db, "profile", "main"));
        data = snap.data();
      } catch {
        setLoadError(true);
      }
      if (data) {
        setBio(data.bio ?? "");
        setCurrentlyBuilding(data.currentlyBuilding ?? "");
        setPublishedUrl(data.resumeUrl ?? "");
        setResumeUrl(data.resumeUrl ?? "");
        setResumeName(data.resumeName ?? "");
        setLogoUrl(customBrandImage(data.logoUrl) ?? "");
        setFaviconUrl(customBrandImage(data.faviconUrl) ?? "");
        setLogoScale(data.logoScale ?? 100);
        setLogoRadius(data.logoRadius ?? 10);
        setFaviconScale(data.faviconScale ?? 100);
        setFaviconRadius(data.faviconRadius ?? 16);
        setBuildLog(data.buildLog ?? []);
      }
      setLoading(false);
    }
    load();
  }, []);

  function updateLine(i: number, field: keyof BuildLogLine, value: string) {
    setBuildLog((prev) =>
      prev.map((line, idx) => (idx === i ? { ...line, [field]: value } : line))
    );
  }

  function addLine() {
    setBuildLog((prev) => [...prev, { cmd: "", status: "live", detail: "" }]);
  }

  function removeLine(i: number) {
    setBuildLog((prev) => prev.filter((_, idx) => idx !== i));
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setSaving(true);
    setSaved(false);
    setSaveError("");
    try {
      await setDoc(
        doc(db, "profile", "main"),
        {
          bio: bio.trim(),
          currentlyBuilding: currentlyBuilding.trim(),
          resumeUrl,
          resumeName,
          logoUrl,
          faviconUrl,
          logoScale,
          logoRadius,
          faviconScale,
          faviconRadius,
          buildLog,
        },
        { merge: true }
      );
      setPublishedUrl(resumeUrl);
      setSaved(true);
      window.setTimeout(() => setSaved(false), 4000);
    } catch {
      setSaveError("Changes couldn't be saved. Check your connection and try again.");
    } finally {
      setSaving(false);
    }
  }

  if (loading) return <div className="space-y-8"><AdminPageHeader eyebrow="Site settings" title="Profile & brand" /><FormSkeleton /></div>;

  const rangeLabel = "block text-sm font-medium text-fg";
  return (
    <div className="space-y-8">
      <AdminPageHeader eyebrow="Site settings" title="Profile & brand" description="The identity and copy used across the public site." />
      {loadError && <AdminError message="Your saved settings couldn't load, so the form is empty. Saving now would overwrite them — reload the page first." />}

      <form onSubmit={handleSubmit} className="space-y-6">
        <section aria-labelledby="brand-title" className="card p-6 sm:p-8">
          <h2 id="brand-title" className="font-display text-xl font-semibold">Brand assets</h2>
          <p className="mt-1 text-sm text-fg-muted">The navigation logo and browser tab icon. Changes show after the next cache refresh (about a minute). Leave empty to use the bundled brand mark.</p>
          <div className="mt-6 grid gap-6 sm:grid-cols-2">
            <ImageUpload urls={logoUrl ? [logoUrl] : []} onChange={(urls) => setLogoUrl(urls[0] ?? "")} multiple={false} label="Website logo" />
            <ImageUpload urls={faviconUrl ? [faviconUrl] : []} onChange={(urls) => setFaviconUrl(urls[0] ?? "")} multiple={false} label="Favicon (square PNG recommended)" />
          </div>
          <div className="mt-6 grid gap-6 rounded-sm bg-surface-raised p-4 sm:grid-cols-[8rem_1fr_1fr] sm:items-center">
            <div className="flex justify-center"><span className="grid h-20 w-20 overflow-hidden bg-surface p-1" style={{ borderRadius: `${logoRadius}px` }}>{logoUrl ? <img src={logoUrl} alt="Logo preview" className="h-full w-full object-contain" style={{ transform: `scale(${logoScale / 100})` }} /> : <BrandLogo compact className="m-auto" />}</span></div>
            <label className={rangeLabel}>Logo size <span className="float-right text-xs tabular-nums text-fg-muted">{logoScale}%</span><input type="range" min="60" max="140" value={logoScale} onChange={(e) => setLogoScale(Number(e.target.value))} className="mt-3 h-6 w-full accent-[var(--color-brand)]" /></label>
            <label className={rangeLabel}>Corner roundness <span className="float-right text-xs tabular-nums text-fg-muted">{logoRadius}px</span><input type="range" min="0" max="28" value={logoRadius} onChange={(e) => setLogoRadius(Number(e.target.value))} className="mt-3 h-6 w-full accent-[var(--color-brand)]" /></label>
          </div>
          <div className="mt-4 grid gap-6 rounded-sm bg-surface-raised p-4 sm:grid-cols-[8rem_1fr_1fr] sm:items-center">
            <div className="flex justify-center"><span className="grid h-20 w-20 overflow-hidden bg-surface p-1" style={{ borderRadius: `${faviconRadius}px` }}>{faviconUrl ? <img src={faviconUrl} alt="Favicon preview" className="h-full w-full object-cover" style={{ transform: `scale(${faviconScale / 100})` }} /> : <img src="/favicon-48.png?v=inset-1" alt="Default favicon" className="m-auto h-12 w-12" />}</span></div>
            <label className={rangeLabel}>Favicon crop / zoom <span className="float-right text-xs tabular-nums text-fg-muted">{faviconScale}%</span><input type="range" min="60" max="140" value={faviconScale} onChange={(e) => setFaviconScale(Number(e.target.value))} className="mt-3 h-6 w-full accent-[var(--color-brand)]" /></label>
            <label className={rangeLabel}>Favicon roundness <span className="float-right text-xs tabular-nums text-fg-muted">{faviconRadius}px</span><input type="range" min="0" max="64" value={faviconRadius} onChange={(e) => setFaviconRadius(Number(e.target.value))} className="mt-3 h-6 w-full accent-[var(--color-brand)]" /></label>
          </div>
        </section>

        <section aria-labelledby="about-title" className="card space-y-6 p-6 sm:p-8">
          <div>
            <h2 id="about-title" className="font-display text-xl font-semibold">About you</h2>
            <p className="mt-1 text-sm text-fg-muted">Your bio and build log appear on About. The résumé also appears on the home page.</p>
          </div>
          <div>
            <label htmlFor="profile-bio" className="label">Bio</label>
            <textarea id="profile-bio" value={bio} onChange={(e) => setBio(e.target.value)} rows={4} className="field" />
          </div>
          <div>
            <label htmlFor="profile-building" className="label">Currently building</label>
            <input id="profile-building" type="text" value={currentlyBuilding} onChange={(e) => setCurrentlyBuilding(e.target.value)} placeholder="Example: Making AcadeGrade easier to use" className="field" />
            <p className="field-help">The heading above your build log on About.</p>
          </div>
          <FileUpload
            url={resumeUrl}
            fileName={resumeName}
            onChange={(url, name) => { setResumeUrl(url); setResumeName(name ?? ""); }}
            label="Résumé (PDF, DOC or DOCX, up to 10 MB)"
            accept=".pdf,.doc,.docx"
            validateFile={(file) =>
              resumeFormat(file.name) && file.size && file.size <= maxResumeBytes
                ? undefined
                : "Choose a PDF, DOC or DOCX file up to 10 MB."
            }
            previewHref={publishedUrl && publishedUrl === resumeUrl ? "/resume?from=profile" : null}
          />
        </section>

        <section aria-labelledby="log-title" className="card p-6 sm:p-8">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <h2 id="log-title" className="font-display text-xl font-semibold">Build log</h2>
              <p className="mt-1 text-sm text-fg-muted">Up to four recent notes appear on About.</p>
            </div>
            <button type="button" onClick={addLine} className="btn btn-secondary btn-sm"><Plus size={16} aria-hidden="true" /> Add line</button>
          </div>
          {buildLog.length === 0 ? (
            <p className="mt-6 rounded-sm border border-dashed border-border-strong p-6 text-center text-sm text-fg-muted">No lines yet — the home page shows a default Strategy · Design · Engineering list.</p>
          ) : (
            <ol className="mt-6 space-y-3">
              {buildLog.map((line, i) => (
                <li key={i} className="grid grid-cols-1 gap-3 rounded-sm border border-border p-3 sm:grid-cols-[1fr_1.4fr_9rem_auto] sm:items-center">
                  <label className="sr-only" htmlFor={`log-cmd-${i}`}>Line {i + 1} title</label>
                  <input id={`log-cmd-${i}`} value={line.cmd} onChange={(e) => updateLine(i, "cmd", e.target.value)} placeholder="Title, e.g. Design" className="field !mt-0" />
                  <label className="sr-only" htmlFor={`log-detail-${i}`}>Line {i + 1} detail</label>
                  <input id={`log-detail-${i}`} value={line.detail} onChange={(e) => updateLine(i, "detail", e.target.value)} placeholder="Short detail" className="field !mt-0" />
                  <label className="sr-only" htmlFor={`log-status-${i}`}>Line {i + 1} status</label>
                  <select id={`log-status-${i}`} value={line.status} onChange={(e) => updateLine(i, "status", e.target.value)} className="field !mt-0">
                    <option value="live">Live</option>
                    <option value="shipping">Shipping</option>
                  </select>
                  <button type="button" onClick={() => removeLine(i)} aria-label={`Remove line ${i + 1}`} className="btn btn-danger btn-sm"><X size={16} aria-hidden="true" /><span className="sm:sr-only">Remove</span></button>
                </li>
              ))}
            </ol>
          )}
        </section>

        <div className="sticky bottom-4 z-10 flex flex-wrap items-center gap-4 rounded-md border border-border bg-surface p-4 shadow-[var(--shadow-lift)]">
          <button type="submit" disabled={saving} className="btn btn-primary">{saving ? <><Loader2 size={16} className="animate-spin" aria-hidden="true" /> Saving…</> : "Save changes"}</button>
          <p aria-live="polite" className="text-sm">
            {saved && <span className="inline-flex items-center gap-2 text-success"><CheckCircle2 size={16} aria-hidden="true" /> Saved</span>}
            {saveError && <span className="text-danger">{saveError}</span>}
          </p>
        </div>
      </form>
    </div>
  );
}
