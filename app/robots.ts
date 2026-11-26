import type { MetadataRoute } from "next";

// Served at /robots.txt
const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "https://buildwithzaza.vercel.app").replace(/\/$/, "");

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [{ userAgent: "*", allow: "/", disallow: ["/admin", "/api/"] }],
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL,
  };
}
