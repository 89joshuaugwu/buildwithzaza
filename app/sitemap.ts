import type { MetadataRoute } from "next";
import { getProjects } from "@/lib/data/get-projects";

// Served at /sitemap.xml. Project pages come from Firestore (or the static
// fallback list), so new projects appear here without editing this file.
export const revalidate = 3600;

const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "https://buildwithzaza.vercel.app").replace(/\/$/, "");

const PAGES: { path: string; priority: number; changeFrequency: "weekly" | "monthly" | "yearly" }[] = [
  { path: "", priority: 1, changeFrequency: "weekly" },
  { path: "/projects", priority: 0.9, changeFrequency: "weekly" },
  { path: "/ventures", priority: 0.8, changeFrequency: "monthly" },
  { path: "/hire", priority: 0.8, changeFrequency: "monthly" },
  { path: "/about", priority: 0.7, changeFrequency: "monthly" },
  { path: "/shop", priority: 0.6, changeFrequency: "weekly" },
  { path: "/contact", priority: 0.6, changeFrequency: "yearly" },
  { path: "/privacy", priority: 0.2, changeFrequency: "yearly" },
];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date();
  const projects = await getProjects();
  return [
    ...PAGES.map((p) => ({ url: `${SITE_URL}${p.path}`, lastModified: now, changeFrequency: p.changeFrequency, priority: p.priority })),
    ...projects.map((p) => ({ url: `${SITE_URL}/projects/${encodeURIComponent(p.slug)}`, lastModified: now, changeFrequency: "monthly" as const, priority: 0.7 })),
  ];
}
