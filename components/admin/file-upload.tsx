"use client";

import { useId, useState } from "react";
import { uploadToCloudinary } from "@/lib/cloudinary";
import { FileText, Loader2, Upload, X } from "lucide-react";

interface FileUploadProps {
  url: string;
  onChange: (url: string, fileName?: string) => void;
  fileName?: string;
  label?: string;
  accept?: string;
}

export function FileUpload({ url, onChange, fileName, label = "File", accept }: FileUploadProps) {
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const id = useId();

  async function handleFile(files: FileList | null) {
    const file = files?.[0];
    if (!file) return;
    setUploading(true);
    setError("");
    try {
      const result = await uploadToCloudinary(file);
      onChange(result.url, result.fileName);
    } catch {
      setError("Upload failed. Try again.");
    } finally {
      setUploading(false);
    }
  }

  return (
    <div>
      <p className="label" id={`${id}-label`}>{label}</p>
      {url ? (
        <div className="mt-2 flex items-center justify-between gap-3 rounded-sm border border-border bg-surface-raised py-2 pl-4 pr-2">
          <a href={url} target="_blank" rel="noreferrer" className="flex min-w-0 items-center gap-2 text-sm font-medium hover:text-brand">
            <FileText size={16} className="shrink-0" aria-hidden="true" />
            <span className="truncate">{fileName || url.split("/").pop()}</span>
          </a>
          <button type="button" onClick={() => onChange("")} aria-label={`Remove ${label.toLowerCase()}`} className="grid h-10 w-10 shrink-0 place-items-center rounded-sm text-fg-muted hover:bg-danger-soft hover:text-danger">
            <X size={16} aria-hidden="true" />
          </button>
        </div>
      ) : (
        <label className="mt-2 flex min-h-20 cursor-pointer items-center justify-center gap-2 rounded-sm border border-dashed border-border-strong px-4 py-6 text-sm font-medium text-fg-muted transition-colors duration-150 hover:border-brand hover:text-brand has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-brand">
          {uploading ? <Loader2 size={16} className="animate-spin" aria-hidden="true" /> : <Upload size={16} aria-hidden="true" />}
          {uploading ? "Uploading…" : "Choose a file to upload"}
          <input type="file" accept={accept} className="sr-only" disabled={uploading} aria-labelledby={`${id}-label`} onChange={(e) => handleFile(e.target.files)} />
        </label>
      )}
      {error && <p role="alert" className="field-error">{error}</p>}
    </div>
  );
}
