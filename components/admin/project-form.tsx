"use client";

import { useState, type FormEvent } from "react";
import { FirebaseError } from "firebase/app";
import { useRouter } from "next/navigation";
import { ImageUpload } from "./image-upload";
import type { Project, ProjectCategory } from "@/lib/data/projects";

interface ProjectFormProps {
  initial?: Project;
  slugLocked?: boolean;
  onSubmit: (data: Project) => Promise<void>;
  onDelete?: () => Promise<void>;
}

function slugify(value: string) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

export function ProjectForm({
  initial,
  slugLocked,
  onSubmit,
  onDelete,
}: ProjectFormProps) {
  const router = useRouter();
  const [slug, setSlug] = useState(initial?.slug ?? "");
  const [slugTouched, setSlugTouched] = useState(!!initial?.slug);
  const [title, setTitle] = useState(initial?.title ?? "");
  const [summary, setSummary] = useState(initial?.summary ?? "");
  const [category, setCategory] = useState<ProjectCategory>(
    initial?.category ?? "product"
  );
  const [stack, setStack] = useState(initial?.stack?.join(", ") ?? "");
  const [liveUrl, setLiveUrl] = useState(initial?.liveUrl ?? "");
  const [repoUrl, setRepoUrl] = useState(initial?.repoUrl ?? "");
  const [images, setImages] = useState<string[]>(initial?.images ?? []);
  const [featured, setFeatured] = useState(initial?.featured ?? false);
  const [ventureSpotlight, setVentureSpotlight] = useState(
    initial?.ventureSpotlight ?? false
  );
  const [order, setOrder] = useState(initial?.order ?? 1);
  const [problem, setProblem] = useState(initial?.problem ?? "");
  const [approach, setApproach] = useState(initial?.approach ?? "");
  const [outcome, setOutcome] = useState(initial?.outcome ?? "");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  function handleTitleChange(value: string) {
    setTitle(value);
    if (!slugTouched) setSlug(slugify(value));
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError("");

    const finalSlug = slugify(slug);
    if (!finalSlug || !title.trim() || !summary.trim()) {
      setError("Slug, title, and summary are required.");
      return;
    }

    setSaving(true);
    try {
      const project = {
        slug: finalSlug,
        title: title.trim(),
        summary: summary.trim(),
        category,
        stack: stack
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean),
        liveUrl: liveUrl.trim() || undefined,
        repoUrl: repoUrl.trim() || undefined,
        images,
        featured,
        ventureSpotlight,
        order: Number(order) || 1,
        problem: problem.trim() || undefined,
        approach: approach.trim() || undefined,
        outcome: outcome.trim() || undefined,
      };
      const cleanProject = Object.fromEntries(Object.entries(project).filter(([, value]) => value !== undefined)) as unknown as Project;
      await onSubmit(cleanProject);
    } catch (err) {
      console.error("Project save failed", err);
      setError("Save failed — check your connection and try again.");
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="card space-y-6 p-6 sm:p-8">
      <div className="grid gap-6 sm:grid-cols-2">
        <div>
          <label htmlFor="projectfor-f1" className="label">Title</label>
          <input id="projectfor-f1"
            value={title}
            onChange={(e) => handleTitleChange(e.target.value)}
            className="field"
          />
        </div>
        <div>
          <label htmlFor="projectfor-f2" className="label">
            Slug{" "}
            {slugLocked && (
              <span className="hint">
                (locked — this is the URL, delete + recreate to change it)
              </span>
            )}
          </label>
          <input id="projectfor-f2"
            value={slug}
            disabled={slugLocked}
            onChange={(e) => {
              setSlugTouched(true);
              setSlug(e.target.value);
            }}
            className="field"
          />
        </div>
      </div>

      <div>
        <label htmlFor="projectfor-f3" className="label">Summary</label>
        <textarea id="projectfor-f3"
          value={summary}
          onChange={(e) => setSummary(e.target.value)}
          rows={2}
          className="field"
        />
      </div>

      <div className="grid gap-6 sm:grid-cols-3">
        <div>
          <label htmlFor="projectfor-f4" className="label">
            Category
          </label>
          <select id="projectfor-f4"
            value={category}
            onChange={(e) => setCategory(e.target.value as ProjectCategory)}
            className="field"
          >
            <option value="product">Own build</option>
            <option value="client">Client work</option>
            <option value="venture">Venture</option>
            <option value="collaboration">Collaboration</option>
          </select>
        </div>
        <div>
          <label htmlFor="projectfor-f5" className="label">
            Order
          </label>
          <input id="projectfor-f5"
            type="number"
            value={order}
            onChange={(e) => setOrder(Number(e.target.value))}
            className="field"
          />
        </div>
        <div className="flex flex-wrap items-end gap-x-6 gap-y-3 sm:pb-3">
          <label className="flex min-h-11 cursor-pointer items-center gap-2 text-sm font-medium text-fg">
            <input
              type="checkbox"
              checked={featured}
              onChange={(e) => setFeatured(e.target.checked)}
              className="check"
            />
            Featured
          </label>
          <label className="flex min-h-11 cursor-pointer items-center gap-2 text-sm font-medium text-fg">
            <input
              type="checkbox"
              checked={ventureSpotlight}
              onChange={(e) => setVentureSpotlight(e.target.checked)}
              className="check"
            />
            Venture
          </label>
        </div>
      </div>

      <div>
        <label htmlFor="projectfor-f6" className="label">
          Stack{" "}
          <span className="hint">comma-separated</span>
        </label>
        <input id="projectfor-f6"
          value={stack}
          onChange={(e) => setStack(e.target.value)}
          placeholder="Next.js, Firebase, TypeScript"
          className="field"
        />
      </div>

      <div className="grid gap-6 sm:grid-cols-2">
        <div>
          <label htmlFor="projectfor-f7" className="label">
            Live URL
          </label>
          <input id="projectfor-f7"
            value={liveUrl}
            onChange={(e) => setLiveUrl(e.target.value)}
            className="field"
          />
        </div>
        <div>
          <label htmlFor="projectfor-f8" className="label">
            Repo URL
          </label>
          <input id="projectfor-f8"
            value={repoUrl}
            onChange={(e) => setRepoUrl(e.target.value)}
            className="field"
          />
        </div>
      </div>

      <ImageUpload urls={images} onChange={setImages} label="Screenshots" />

      <div>
        <label htmlFor="projectfor-f9" className="label">
          The problem{" "}
          <span className="hint">
            optional — case study depth
          </span>
        </label>
        <textarea id="projectfor-f9"
          value={problem}
          onChange={(e) => setProblem(e.target.value)}
          rows={2}
          className="field"
        />
      </div>
      <div>
        <label htmlFor="projectfor-f10" className="label">
          The approach
        </label>
        <textarea id="projectfor-f10"
          value={approach}
          onChange={(e) => setApproach(e.target.value)}
          rows={2}
          className="field"
        />
      </div>
      <div>
        <label htmlFor="projectfor-f11" className="label">
          Where it stands
        </label>
        <textarea id="projectfor-f11"
          value={outcome}
          onChange={(e) => setOutcome(e.target.value)}
          rows={2}
          className="field"
        />
      </div>

      {error && <p role="alert" className="alert alert-error">{error}</p>}

      <div className="sticky bottom-0 z-10 -mx-6 -mb-6 flex flex-wrap items-center gap-3 rounded-b-md border-t border-border bg-surface/95 px-6 py-4 sm:-mx-8 sm:-mb-8 sm:px-8">
        <button
          type="submit"
          disabled={saving}
          className="btn btn-primary"
        >
          {saving ? "Saving…" : "Save project"}
        </button>
        <button
          type="button"
          onClick={() => router.push("/admin/projects")}
          className="btn btn-secondary"
        >
          Cancel
        </button>
        {onDelete && (
          <button
            type="button"
            onClick={onDelete}
            className="btn btn-danger ml-auto"
          >
            Delete
          </button>
        )}
      </div>
    </form>
  );
}
