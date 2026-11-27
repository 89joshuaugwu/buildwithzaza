"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { ImageUpload } from "./image-upload";
import { FileUpload } from "./file-upload";

export interface ProductData {
  title: string;
  description: string;
  price: number;
  previewImages: string[];
  fileUrl: string;
  fileName?: string;
  published: boolean;
  pricing: "paid" | "free";
  externalUrl?: string;
  restricted: boolean;
  accessCode?: string;
}

interface ProductFormProps {
  initial?: ProductData;
  onSubmit: (data: ProductData) => Promise<void>;
  onDelete?: () => Promise<void>;
}

export function ProductForm({ initial, onSubmit, onDelete }: ProductFormProps) {
  const router = useRouter();
  const [title, setTitle] = useState(initial?.title ?? "");
  const [description, setDescription] = useState(initial?.description ?? "");
  const [price, setPrice] = useState(initial?.price ?? 0);
  const [previewImages, setPreviewImages] = useState<string[]>(
    initial?.previewImages ?? []
  );
  const [fileUrl, setFileUrl] = useState(initial?.fileUrl ?? "");
  const [fileName, setFileName] = useState(initial?.fileName ?? "");
  const [published, setPublished] = useState(initial?.published ?? true);
  const [pricing, setPricing] = useState<"paid" | "free">(initial?.pricing ?? (initial?.price === 0 ? "free" : "paid"));
  const [externalUrl, setExternalUrl] = useState(initial?.externalUrl ?? "");
  const [restricted, setRestricted] = useState(initial?.restricted ?? false);
  const [accessCode, setAccessCode] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError("");
    if (!title.trim() || !description.trim() || (pricing === "paid" && !price) || (!fileUrl && !externalUrl.trim())) {
      setError("Title, description, and either a download file or external link are required. Paid products also need a price.");
      return;
    }
    setSaving(true);
    try {
      await onSubmit({
        title: title.trim(),
        description: description.trim(),
        price: pricing === "free" ? 0 : Number(price),
        previewImages,
        fileUrl,
        fileName,
        published,
        pricing,
        externalUrl: externalUrl.trim() || undefined,
        restricted,
        accessCode: accessCode.trim() || undefined,
      });
    } catch {
      setError("Save failed — try again.");
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="card space-y-6 p-6 sm:p-8">
      <div>
        <label htmlFor="productfor-f1" className="label">Title</label>
        <input id="productfor-f1"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          className="field"
        />
      </div>

      <div>
        <label htmlFor="productfor-f2" className="label">
          Description
        </label>
        <textarea id="productfor-f2"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          rows={3}
          className="field"
        />
      </div>

      <div>
        <label htmlFor="productfor-f3" className="label">
          Price{" "}
          <span className="hint">₦, no commas</span>
        </label>
        <input id="productfor-f3"
          type="number"
          value={price}
          onChange={(e) => setPrice(Number(e.target.value))}
          className="field max-w-[12rem]"
        />
      </div>

      <ImageUpload
        urls={previewImages}
        onChange={setPreviewImages}
        label="Preview images"
      />

      <FileUpload
        url={fileUrl}
        fileName={fileName}
        onChange={(url, name) => { setFileUrl(url); setFileName(name ?? ""); }}
        label="Download file (optional when using an external link)"
      />

      <div><label htmlFor="productfor-f4" className="label">External resource link <span className="hint">optional</span></label><input id="productfor-f4" type="url" value={externalUrl} onChange={(e) => setExternalUrl(e.target.value)} placeholder="https://example.com/tool" className="field" /><p className="field-help">Use this for a tool, course, template, or project hosted elsewhere. It can replace a download file.</p></div>

      <label className="flex cursor-pointer items-start gap-3 rounded-sm border border-border bg-surface-raised p-4">
        <input type="checkbox" checked={published} onChange={(e) => setPublished(e.target.checked)} className="check mt-0.5" />
        <span><span className="block text-sm font-medium text-fg">Show this product in the public shop</span><span className="mt-1 block text-xs leading-5 text-fg-muted">Turn this off to keep the product saved as a private draft. Unpublished products cannot be purchased.</span></span>
      </label>
      <div className="rounded-sm border border-border bg-surface p-4">
        <label className="flex cursor-pointer items-start gap-3"><input type="checkbox" checked={restricted} onChange={(e) => setRestricted(e.target.checked)} className="check mt-0.5" /><span><span className="block text-sm font-medium text-fg">Restricted product access</span><span className="mt-1 block text-xs leading-5 text-fg-muted">Only people with your private access code can begin checkout.</span></span></label>
        {restricted && <div className="mt-4"><label htmlFor="productfor-f5" className="label">Access code {initial?.restricted && <span className="hint">(leave blank to keep the current code)</span>}</label><input id="productfor-f5" type="password" value={accessCode} onChange={(e) => setAccessCode(e.target.value)} placeholder="Create a private code" className="field" />{!initial?.restricted && !accessCode && <p className="mt-2 text-xs text-danger">A code is required for a restricted product.</p>}</div>}
      </div>

      <div role="group" aria-label="Pricing" className="grid gap-3 sm:grid-cols-2">
        {(["paid", "free"] as const).map((option) => <button key={option} type="button" onClick={() => setPricing(option)} aria-pressed={pricing === option} className={`rounded-sm border p-4 text-left transition-colors duration-150 ${pricing === option ? "border-brand bg-brand-soft" : "border-border hover:border-border-strong"}`}><span className="block text-sm font-medium text-fg">{option === "paid" ? "Paid product" : "Free resource"}</span><span className="mt-1 block text-xs text-fg-muted">{option === "paid" ? "Checkout through Paystack before delivery." : "Visitors can access it without payment."}</span></button>)}
      </div>

      {error && <p role="alert" className="alert alert-error">{error}</p>}

      <div className="sticky bottom-0 z-10 -mx-6 -mb-6 flex flex-wrap items-center gap-3 rounded-b-md border-t border-border bg-surface/95 px-6 py-4 sm:-mx-8 sm:-mb-8 sm:px-8">
        <button
          type="submit"
          disabled={saving}
          className="btn btn-primary"
        >
          {saving ? "Saving…" : "Save product"}
        </button>
        <button
          type="button"
          onClick={() => router.push("/admin/products")}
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
