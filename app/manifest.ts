import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "BuildWithZaza — Joshua Ugwu",
    short_name: "BuildWithZaza",
    description: "Product engineering by Joshua Ugwu, Enugu NG.",
    start_url: "/",
    display: "standalone",
    background_color: "#0e0d0c",
    theme_color: "#0e0d0c",
    icons: [
      { src: "/icon-192.png?v=inset-1", sizes: "192x192", type: "image/png" },
      { src: "/icon-512.png?v=inset-1", sizes: "512x512", type: "image/png" },
    ],
  };
}
