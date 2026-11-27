"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { ImageUpload } from "./image-upload";

export interface TestimonialData {
  name: string;
  role: string;
  quote: string;
  avatarUrl: string;
}

interface TestimonialFormProps {
  initial?: TestimonialData;
  onSubmit: (data: TestimonialData) => Promise<void>;
  onDelete?: () => Promise<void>;
}

export function TestimonialForm({
  initial,
  onSubmit,
  onDelete,
}: TestimonialFormProps) {
  const router = useRouter();
  const [name, setName] = useState(initial?.name ?? "");
  const [role, setRole] = useState(initial?.role ?? "");
  const [quote, setQuote] = useState(initial?.quote ?? "");
  const [avatarUrl, setAvatarUrl] = useState(initial?.avatarUrl ?? "");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError("");
    if (!name.trim() || !quote.trim()) {
      setError("Name and quote are required.");
      return;
    }
    setSaving(true);
    try {
      await onSubmit({
        name: name.trim(),
        role: role.trim(),
        quote: quote.trim(),
        avatarUrl,
      });
    } catch {
      setError("Save failed — try again.");
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="card space-y-6 p-6 sm:p-8">
      <div className="grid gap-6 sm:grid-cols-2">
        <div>
          <label htmlFor="testimonia-f1" className="label">Name</label>
          <input id="testimonia-f1"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="field"
          />
        </div>
        <div>
          <label htmlFor="testimonia-f2" className="label">
            Role{" "}
            <span className="hint">optional</span>
          </label>
          <input id="testimonia-f2"
            value={role}
            onChange={(e) => setRole(e.target.value)}
            placeholder="e.g. Chapel administrator"
            className="field"
          />
        </div>
      </div>

      <div>
        <label htmlFor="testimonia-f3" className="label">Quote</label>
        <textarea id="testimonia-f3"
          value={quote}
          onChange={(e) => setQuote(e.target.value)}
          rows={4}
          className="field"
        />
      </div>

      <ImageUpload
        urls={avatarUrl ? [avatarUrl] : []}
        onChange={(urls) => setAvatarUrl(urls[0] ?? "")}
        multiple={false}
        label="Photo (optional)"
      />

      {error && <p role="alert" className="alert alert-error">{error}</p>}

      <div className="sticky bottom-0 z-10 -mx-6 -mb-6 flex flex-wrap items-center gap-3 rounded-b-md border-t border-border bg-surface/95 px-6 py-4 sm:-mx-8 sm:-mb-8 sm:px-8">
        <button
          type="submit"
          disabled={saving}
          className="btn btn-primary"
        >
          {saving ? "Saving…" : "Save testimonial"}
        </button>
        <button
          type="button"
          onClick={() => router.push("/admin/testimonials")}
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
