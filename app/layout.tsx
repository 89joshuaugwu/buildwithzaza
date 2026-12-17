import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { ThemeProvider } from "@/components/theme-provider";
import { SiteChrome } from "@/components/site-chrome";
import { getBrandAssets } from "@/lib/data/get-brand";
import "./globals.css";
import "./studio.css";
import "./cinema.css";

export const revalidate = 60;

// Self-hosted variable fonts (SIL OFL) — no build-time network fetch.
const inter = localFont({
  src: "./fonts/inter-var.woff2",
  weight: "100 900",
  variable: "--font-inter",
  display: "swap",
});

const anton = localFont({
  src: "./fonts/anton.woff2",
  weight: "400",
  variable: "--font-anton",
  display: "swap",
});

const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "https://buildwithzaza.vercel.app").replace(/\/$/, "");
const TITLE = "Joshua Ugwu · Product Engineer | BuildWithZaza";
const DESCRIPTION =
  "Explore web apps, developer tools and independent ventures by Joshua Ugwu, a product engineer based in Enugu, Nigeria.";

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f6f3ee" },
    { media: "(prefers-color-scheme: dark)", color: "#0e0d0c" },
  ],
};

export async function generateMetadata(): Promise<Metadata> {
  const brand = await getBrandAssets();
  // Favicons render on an opaque browser canvas in several browsers. Keep the
  // transformed PNG full-bleed instead of padding a rounded transparent image,
  // which is what caused the visible white halo around the uploaded mark.
  const faviconZoom = Math.round(128 * ((brand.faviconScale ?? 100) / 100));
  const faviconUrl = brand.faviconUrl
    ? brand.faviconUrl.replace(
        "/upload/",
        `/upload/c_fill,w_${faviconZoom},h_${faviconZoom},g_auto/r_${brand.faviconRadius ?? 0}/c_fill,w_128,h_128,g_center/f_png/`,
      )
    : undefined;
  return {
    metadataBase: new URL(SITE_URL),
    title: { default: TITLE, template: "%s | BuildWithZaza" },
    description: DESCRIPTION,
    icons: faviconUrl
      ? { icon: faviconUrl, apple: "/apple-touch-icon-180.png?v=inset-1" }
      : {
          icon: [
            { url: "/favicon-48.png?v=inset-1", type: "image/png", sizes: "48x48" },
            { url: "/favicon.ico?v=inset-1", sizes: "any" },
            { url: "/favicon-32.png?v=inset-1", type: "image/png", sizes: "32x32" },
            { url: "/favicon-16.png?v=inset-1", type: "image/png", sizes: "16x16" },
            { url: "/favicon.svg?v=inset-1", type: "image/svg+xml", sizes: "any" },
          ],
          apple: "/apple-touch-icon-180.png?v=inset-1",
        },
    openGraph: {
      type: "website",
      siteName: "BuildWithZaza",
      title: TITLE,
      description: DESCRIPTION,
      url: SITE_URL,
      images: [
        {
          url: "/film/share.jpg?v=inset-1",
          width: 1200,
          height: 630,
          alt: "Joshua Ugwu, product engineer in Enugu, Nigeria",
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: TITLE,
      description: DESCRIPTION,
      images: ["/film/share.jpg?v=inset-1"],
    },
  };
}

export default async function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const brand = await getBrandAssets();
  return (
    <html
      lang="en"
      data-scroll-behavior="smooth"
      suppressHydrationWarning
      className={inter.variable + " " + anton.variable}
    >
      <body className="bg-bg text-fg antialiased">
        <ThemeProvider attribute="class" defaultTheme="dark" enableSystem disableTransitionOnChange>
          <SiteChrome
            brand={{ logoUrl: brand.logoUrl, logoScale: brand.logoScale, logoRadius: brand.logoRadius }}
          >
            {children}
          </SiteChrome>
        </ThemeProvider>
      </body>
    </html>
  );
}
