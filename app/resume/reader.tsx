"use client";

import dynamic from "next/dynamic";
import { useRouter } from "next/navigation";
import { Component, useEffect, type ReactNode } from "react";
import type { ResumeFormat } from "@/lib/resume";
import { ReaderError, ReaderLoading } from "./status";

const PdfReader = dynamic(() => import("./pdf-reader"), { ssr: false, loading: ReaderLoading });
const WordReader = dynamic(() => import("./word-reader"), { ssr: false, loading: ReaderLoading });

// Keep the download and exit controls available if a renderer can't start.
class PreviewBoundary extends Component<{ children: ReactNode }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? <ReaderError /> : this.props.children;
  }
}

export function ResumeReader({ format, back }: { format: ResumeFormat; back: string }) {
  const router = useRouter();
  useEffect(() => {
    function exit(event: KeyboardEvent) {
      if (event.key === "Escape") router.replace(back);
    }
    window.addEventListener("keydown", exit);
    return () => window.removeEventListener("keydown", exit);
  }, [router, back]);
  return (
    <PreviewBoundary>{format === "pdf" ? <PdfReader /> : <WordReader format={format} />}</PreviewBoundary>
  );
}
