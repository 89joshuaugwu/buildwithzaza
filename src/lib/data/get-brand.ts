import { adminDb } from "@/lib/firebase/admin";

import { customBrandImage } from "./brand-defaults";

export interface BrandAssets {
  logoUrl?: string;
  faviconUrl?: string;
  resumeUrl?: string;
  logoScale?: number;
  logoRadius?: number;
  faviconScale?: number;
  faviconRadius?: number;
  bio?: string;
  currentlyBuilding?: string;
  buildLog?: { cmd: string; status: "live" | "shipping"; detail: string }[];
}

export async function getBrandAssets(): Promise<BrandAssets> {
  try {
    const snapshot = await adminDb.collection("profile").doc("main").get();
    if (!snapshot.exists) return {};
    const data = snapshot.data();
    return {
      logoUrl: customBrandImage(data?.logoUrl),
      faviconUrl: customBrandImage(data?.faviconUrl),
      resumeUrl: data?.resumeUrl,
      logoScale: data?.logoScale,
      logoRadius: data?.logoRadius,
      faviconScale: data?.faviconScale,
      faviconRadius: data?.faviconRadius,
      bio: data?.bio,
      currentlyBuilding: data?.currentlyBuilding,
      buildLog: data?.buildLog,
    };
  } catch {
    return {};
  }
}
