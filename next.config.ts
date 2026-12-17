import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  devIndicators: false,
  // Use PDF.js's compatibility build for react-pdf and its matching worker.
  // Some browsers lack Map.getOrInsertComputed and Math.sumPrecise.
  turbopack: {
    resolveAlias: { "pdfjs-dist": "pdfjs-dist/legacy/build/pdf.mjs" },
  },
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "res.cloudinary.com",
      },
    ],
  },
};

export default nextConfig;
