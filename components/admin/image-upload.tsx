"use client";

/* eslint-disable @next/next/no-img-element */
import { useId, useState } from "react";
import { uploadToCloudinary } from "@/lib/cloudinary";
import { ImagePlus, Loader2, X } from "lucide-react";

interface ImageUploadProps {
  urls: string[];
  onChange: (urls: string[]) => void;
  multiple?: boolean;
  label?: string;
}

export function ImageUpload({ urls, onChange, multiple = true, label = "Images" }: ImageUploadProps) {
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const [dragging, setDragging] = useState(false);
  const id = useId();

  async function handleFiles(files: FileList | null) {
    if (!files || files.length === 0) return;
    setUploading(true);
    setError("");
    try {
      const uploaded: string[] = [];
      for (const file of Array.from(files)) {
        const result = await uploadToCloudinary(file);
        uploaded.push(result.url);
      }
      onChange(multiple ? [...urls, ...uploaded] : uploaded);
    } catch {
      setError("Upload failed — check your Cloudinary preset and try again.");
    } finally {
      setUploading(false);
    }
  }

  function removeAt(index: number) {
    onChange(urls.filter((_, i) => i !== index));
  }

  return (
    <div>
      <p className="label" id={`${id}-label`}>{label}</p>
      <ul className="mt-2 flex flex-wrap gap-3" aria-labelledby={`${id}-label`}>
        {urls.map((url, i) => (
          <li key={url} className="group relative h-24 w-24 overflow-hidden rounded-sm border border-border bg-surface-raised">
            <img src={url} alt={`${label} ${i + 1}`} className="h-full w-full object-cover" />
            {multiple && i === 0 && <span className="absolute bottom-1 left-1 rounded-[4px] bg-ink/80 px-1.5 py-0.5 text-xs text-white">Cover</span>}
            <button type="button" onClick={() => removeAt(i)} aria-label={`Remove ${label.toLowerCase()} ${i + 1}`} className="absolute right-1 top-1 grid h-7 w-7 place-items-center rounded-full bg-ink/80 text-white hover:bg-danger">
              <X size={14} aria-hidden="true" />
            </button>
          </li>
        ))}
        {(multiple || urls.length === 0 || uploading) && (
          <li>
            <label
              onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
              onDragLeave={() => setDragging(false)}
              onDrop={(e) => { e.preventDefault(); setDragging(false); handleFiles(e.dataTransfer.files); }}
              className={`flex h-24 w-24 cursor-pointer flex-col items-center justify-center gap-1 rounded-sm border border-dashed text-fg-muted transition-colors duration-150 has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-brand ${dragging ? "border-brand bg-brand-soft text-brand" : "border-border-strong hover:border-brand hover:text-brand"}`}
            >
              {uploading ? <Loader2 size={20} className="animate-spin" aria-hidden="true" /> : <ImagePlus size={20} aria-hidden="true" />}
              <span className="text-xs font-medium">{uploading ? "Uploading" : urls.length && !multiple ? "Replace" : "Add"}</span>
              <input type="file" accept="image/*" multiple={multiple} className="sr-only" disabled={uploading} aria-labelledby={`${id}-label`} onChange={(e) => handleFiles(e.target.files)} />
            </label>
          </li>
        )}
      </ul>
      {multiple && urls.length > 1 && <p className="field-help">The first image is used as the cover.</p>}
      {error && <p role="alert" className="field-error">{error}</p>}
    </div>
  );
}
