import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, Download } from "lucide-react";
import { BrandLogo } from "@/components/brand-logo";
import { getBrandAssets } from "@/lib/data/get-brand";
import { publishedResume } from "@/lib/resume";
import { ResumeReader } from "./reader";
import "./reader.css";

export const metadata: Metadata = {
  title: "Joshua Ugwu’s résumé",
  description: "View Joshua Ugwu’s experience, education and software projects, or download his résumé.",
  robots: { index: false },
};

export default async function ResumePage({ searchParams }: { searchParams: Promise<{ from?: string }> }) {
  const [brand, { from }] = await Promise.all([getBrandAssets(), searchParams]);
  const resume = publishedResume(brand.resumeUrl);
  const back = from === "about" ? "/about" : from === "profile" ? "/admin/profile" : "/";
  return (
    <main className="reader" id="content">
      <header className="reader-header">
        <div className="reader-id">
          <Link
            aria-label={
              from === "about"
                ? "Back to About"
                : from === "profile"
                  ? "Back to profile"
                  : "Back to portfolio"
            }
            title="Back"
            href={back}
            replace
            className="reader-icon"
          >
            <ArrowLeft size={21} />
          </Link>
          <div className="reader-brand">
            <BrandLogo compact />
          </div>
          <h1>
            Joshua Ugwu <span>Résumé</span>
          </h1>
        </div>
        {resume && (
          <a href="/resume/file" download={resume.fileName} className="reader-download">
            <Download aria-hidden size={18} /> Download {resume.format.toUpperCase()}
          </a>
        )}
      </header>
      {resume ? (
        <>
          <noscript>
            <p className="reader-message">
              Enable JavaScript to preview this document or use the download button above.
            </p>
          </noscript>
          <ResumeReader format={resume.format} back={back} />
        </>
      ) : (
        <div className="reader-message">
          <h2>Résumé unavailable</h2>
          <p>
            Please try again later or <Link href="/contact">contact Joshua</Link> for a copy.
          </p>
        </div>
      )}
    </main>
  );
}
