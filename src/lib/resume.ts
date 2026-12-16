export const resumeTypes = {
  pdf: "application/pdf",
  doc: "application/msword",
  docx: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
} as const;
export type ResumeFormat = keyof typeof resumeTypes;
export const maxResumeBytes = 10 * 1024 * 1024;

export function resumeFormat(name: string): ResumeFormat | undefined {
  const extension = /\.(pdf|docx?)$/i.exec(name)?.[1].toLowerCase();
  if (extension === "pdf" || extension === "doc" || extension === "docx") return extension;
}

// The reader can only fetch the owner's published profile document. A visitor
// cannot provide a URL, host, transformation or other storage account.
export function publishedResume(value?: string) {
  if (!value) return;
  try {
    const url = new URL(value);
    const [, cloud, kind, delivery] = url.pathname.split("/");
    const expectedCloud = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME || "dxokzzpdm";
    if (
      url.origin !== "https://res.cloudinary.com" ||
      url.username ||
      url.password ||
      ![expectedCloud, "dxokzzpdm"].includes(cloud) ||
      (kind !== "image" && kind !== "raw") ||
      delivery !== "upload"
    )
      return;
    const format = resumeFormat(url.pathname);
    if (format) return { url: url.href, format, fileName: "Joshua-Ugwu-Resume." + format };
  } catch {
    return;
  }
}
