"use client";

import { useEffect, useRef, useState } from "react";
import Script from "next/script";
import Link from "next/link";
import { collection, getDocs } from "firebase/firestore";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { db } from "@/lib/firebase/client";
import { AlertCircle, Check, Download, ExternalLink, Loader2, Lock, Package, RotateCcw, X } from "lucide-react";
import { MediaCarousel } from "@/components/media-carousel";
import { SectionArt } from "@/components/section-art";
import { SplitHeading } from "@/components/split-heading";

interface Product {
  id: string;
  title: string;
  description: string;
  price: number;
  previewImages?: string[];
  published?: boolean;
  pricing?: "paid" | "free";
  externalUrl?: string;
  fileUrl?: string;
  restricted?: boolean;
}

const EASE_OUT = [0.16, 1, 0.3, 1] as const;

export default function ShopPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [status, setStatus] = useState<"loading" | "ready" | "error">("loading");
  const [activeProduct, setActiveProduct] = useState<Product | null>(null);
  const [buyerEmail, setBuyerEmail] = useState("");
  const [verifying, setVerifying] = useState(false);
  const [downloadUrl, setDownloadUrl] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [accessCode, setAccessCode] = useState("");
  const [accessGrant, setAccessGrant] = useState("");
  const [checkingAccess, setCheckingAccess] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const reduce = useReducedMotion();
  const dialogRef = useRef<HTMLDivElement>(null);
  const opener = useRef<HTMLElement | null>(null);

  useEffect(() => {
    async function load() {
      setStatus("loading");
      try {
        const snap = await getDocs(collection(db, "products"));
        setProducts(snap.docs.map((d) => ({ id: d.id, ...d.data() }) as Product).filter((product) => product.published !== false));
        setStatus("ready");
      } catch {
        setStatus("error");
      }
    }
    load();
  }, [attempt]);

  function closeDialog() {
    setActiveProduct(null);
    opener.current?.focus();
  }

  useEffect(() => {
    if (!activeProduct) return;
    const { overflow } = document.body.style;
    document.body.style.overflow = "hidden";
    const id = window.setTimeout(() => dialogRef.current?.querySelector<HTMLElement>("input, button")?.focus(), 50);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeDialog();
      if (e.key === "Tab" && dialogRef.current) {
        const nodes = dialogRef.current.querySelectorAll<HTMLElement>("a[href], button:not([disabled]), input");
        const first = nodes[0];
        const last = nodes[nodes.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last?.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first?.focus(); }
      }
    };
    window.addEventListener("keydown", onKey);
    return () => { document.body.style.overflow = overflow; window.removeEventListener("keydown", onKey); window.clearTimeout(id); };
  }, [activeProduct]);

  function startCheckout(product: Product, trigger: HTMLElement) {
    if (product.pricing === "free") { window.open(product.externalUrl || product.fileUrl, "_blank", "noopener,noreferrer"); return; }
    opener.current = trigger;
    setActiveProduct(product);
    setDownloadUrl(null);
    setBuyerEmail("");
    setError("");
    setAccessCode("");
    setAccessGrant("");
  }

  async function verifyAccess() {
    if (!activeProduct || !accessCode.trim()) { setError("Enter the access code you received."); return; }
    setCheckingAccess(true);
    setError("");
    try {
      const response = await fetch("/api/product-access/verify", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ productId: activeProduct.id, code: accessCode }) });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error);
      setAccessGrant(data.grant);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not verify access.");
    } finally {
      setCheckingAccess(false);
    }
  }

  function pay() {
    if (!activeProduct || !buyerEmail.trim()) { setError("Enter your email to continue."); return; }
    if (!window.PaystackPop) { setError("Payment is still loading — give it a second and try again."); return; }
    window.PaystackPop.setup({
      key: process.env.NEXT_PUBLIC_PAYSTACK_PUBLIC_KEY,
      email: buyerEmail.trim(),
      amount: Math.round(activeProduct.price * 100),
      currency: "NGN",
      metadata: { productId: activeProduct.id, accessGrant: accessGrant || null },
      callback: (response) => { verify(response.reference); },
      onClose: () => {},
    }).openIframe();
  }

  async function verify(reference: string) {
    setVerifying(true);
    setError("");
    try {
      const res = await fetch("/api/paystack/verify", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ reference }) });
      const data = await res.json();
      if (!res.ok || !data.success) throw new Error(data.error ?? "Verification failed");
      setDownloadUrl(data.downloadUrl);
    } catch {
      setError(`Payment went through but verification failed. Email me the reference (${reference}) and I'll sort it out manually.`);
    } finally {
      setVerifying(false);
    }
  }

  return (
    <main className="hero-glow store">
      <Script src="https://js.paystack.co/v1/inline.js" strategy="lazyOnload" />
      <div className="container-page pb-24 pt-16 sm:pt-20">
        <div className="page-intro">
          <div>
        <p className="eyebrow fade-up">Digital products</p>
        <SplitHeading text="Code shop." className="display-lg mt-6 max-w-4xl" />
        <p className="lead fade-up mt-6 max-w-2xl" style={{ ["--d" as string]: "320ms" }}>
          Source code and templates from my projects. Preview each one and see what’s included before you download.
        </p>
          </div>
          <SectionArt name="shop"/>
        </div>

        {status === "loading" && (
          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3" role="status" aria-label="Loading products">
            {[0, 1, 2].map((i) => (
              <div key={i} className="card p-2">
                <div className="skeleton aspect-[16/10] w-full rounded-md" />
                <div className="p-3 pt-5"><div className="skeleton h-6 w-2/3" /><div className="skeleton mt-3 h-4 w-full" /><div className="skeleton mt-2 h-4 w-4/5" /><div className="skeleton mt-6 h-11 w-full" /></div>
              </div>
            ))}
          </div>
        )}

        {status === "error" && (
          <div className="mt-12 rounded-md border border-border bg-surface px-6 py-16 text-center">
            <AlertCircle className="mx-auto text-danger" size={24} aria-hidden="true" />
            <p className="mt-4 font-display text-xl font-semibold">The shop couldn&apos;t load.</p>
            <p className="mt-2 text-fg-muted">Check your connection and try again.</p>
            <button type="button" onClick={() => setAttempt((a) => a + 1)} className="btn btn-secondary btn-sm mt-6"><RotateCcw size={16} aria-hidden="true" /> Try again</button>
          </div>
        )}

        {status === "ready" && products.length === 0 && (
          <div className="mt-12 rounded-md border border-dashed border-border-strong px-6 py-16 text-center">
            <Package className="mx-auto text-fg-muted" size={24} aria-hidden="true" />
            <p className="mt-4 font-display text-xl font-semibold">Shop opening soon</p>
            <p className="mt-2 text-fg-muted">The first templates are on the way. Need something specific in the meantime?</p>
            <Link href="/hire" className="btn btn-secondary btn-sm mt-6">Tell me what you need</Link>
          </div>
        )}

        {status === "ready" && products.length > 0 && (
          <ul className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {products.map((product, i) => (
              <motion.li key={product.id} initial={reduce ? false : { opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0, transition: { duration: 0.3, ease: EASE_OUT, delay: i * 0.06 } }}>
                <article className="group card card-interactive flex h-full min-w-0 flex-col p-2">
                  {product.previewImages?.length ? (
                    <MediaCarousel images={product.previewImages} title={product.title} className="aspect-[16/10] w-full rounded-md bg-surface-raised" />
                  ) : (
                    <div className="grid aspect-[16/10] place-items-center rounded-md bg-surface-raised text-fg-muted"><Package size={28} aria-hidden="true" /></div>
                  )}
                  <div className="flex flex-1 flex-col px-3 pb-3 pt-5">
                    <div className="flex items-start justify-between gap-4">
                      <h2 className="font-display text-xl font-semibold tracking-[-0.02em]">{product.title}</h2>
                      {product.restricted && <span className="chip shrink-0"><Lock size={12} aria-hidden="true" /> Private</span>}
                    </div>
                    <p className="mt-2 flex-1 text-sm leading-relaxed text-fg-muted">{product.description}</p>
                    <div className="mt-6 flex items-center justify-between gap-4 border-t border-border pt-4">
                      <span className="font-display text-xl font-semibold tabular-nums">{product.pricing === "free" ? "Free" : `₦${product.price.toLocaleString()}`}</span>
                      <button type="button" onClick={(e) => startCheckout(product, e.currentTarget)} className="btn btn-primary btn-sm">
                        {product.pricing === "free" ? <>{product.externalUrl ? "Open resource" : "Get it free"} <ExternalLink size={16} aria-hidden="true" /></> : "Buy now"}
                      </button>
                    </div>
                  </div>
                </article>
              </motion.li>
            ))}
          </ul>
        )}
      </div>

      <AnimatePresence>
        {activeProduct && (
          <motion.div
            key="checkout"
            initial={reduce ? false : { opacity: 0 }}
            animate={{ opacity: 1, transition: { duration: 0.2, ease: EASE_OUT } }}
            exit={{ opacity: 0, transition: { duration: 0.15, ease: [0.7, 0, 0.84, 0] } }}
            className="fixed inset-0 z-[60] flex items-end justify-center bg-ink/70 p-4 sm:items-center"
            onMouseDown={(e) => { if (e.target === e.currentTarget) closeDialog(); }}
          >
            <motion.div
              ref={dialogRef}
              role="dialog"
              aria-modal="true"
              aria-labelledby="checkout-title"
              initial={reduce ? false : { y: 16, opacity: 0 }}
              animate={{ y: 0, opacity: 1, transition: { duration: 0.3, ease: EASE_OUT } }}
              exit={{ y: 8, opacity: 0, transition: { duration: 0.15, ease: [0.7, 0, 0.84, 0] } }}
              className="relative w-full max-w-md rounded-lg border border-border bg-surface p-6 shadow-[var(--shadow-lift)] sm:p-8"
            >
              <button type="button" onClick={closeDialog} aria-label="Close checkout" className="absolute right-4 top-4 grid h-10 w-10 place-items-center rounded-sm text-fg-muted hover:bg-surface-raised hover:text-fg"><X size={18} aria-hidden="true" /></button>
              {downloadUrl ? (
                <div className="text-center">
                  <span className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-success-soft text-success"><Check size={28} aria-hidden="true" /></span>
                  <h2 id="checkout-title" className="mt-5 font-display text-2xl font-semibold">Payment confirmed</h2>
                  <p className="mt-2 text-sm text-fg-muted">Thanks for buying {activeProduct.title}. Your download is ready.</p>
                  <a href={downloadUrl} target="_blank" rel="noreferrer" className="btn btn-brand mt-6 w-full"><Download size={16} aria-hidden="true" /> Download {activeProduct.title}</a>
                  <button type="button" onClick={closeDialog} className="btn btn-ghost mt-2 w-full">Close</button>
                </div>
              ) : (
                <>
                  <p className="text-xs font-medium uppercase tracking-[0.08em] text-fg-muted">Checkout</p>
                  <h2 id="checkout-title" className="mt-2 pr-10 font-display text-2xl font-semibold">{activeProduct.title}</h2>
                  <p className="mt-1 font-display text-lg tabular-nums text-fg-muted">₦{activeProduct.price.toLocaleString()}</p>
                  {activeProduct.restricted && !accessGrant ? (
                    <form onSubmit={(e) => { e.preventDefault(); verifyAccess(); }} className="mt-6">
                      <p className="alert bg-surface-raised text-fg-muted"><Lock size={16} className="mt-0.5 shrink-0" aria-hidden="true" />This product is private. Enter the code you received to unlock checkout.</p>
                      <label htmlFor="shop-access" className="label mt-6">Access code</label>
                      <input id="shop-access" type="password" value={accessCode} onChange={(e) => setAccessCode(e.target.value)} autoComplete="off" aria-invalid={!!error} aria-describedby={error ? "shop-error" : undefined} className="field" />
                      {error && <p id="shop-error" role="alert" className="field-error">{error}</p>}
                      <button type="submit" disabled={checkingAccess} className="btn btn-primary mt-6 w-full">{checkingAccess ? <><Loader2 size={16} className="animate-spin" aria-hidden="true" /> Verifying…</> : "Unlock checkout"}</button>
                    </form>
                  ) : (
                    <form onSubmit={(e) => { e.preventDefault(); pay(); }} className="mt-6">
                      <label htmlFor="shop-email" className="label">Your email</label>
                      <input id="shop-email" type="email" autoComplete="email" inputMode="email" value={buyerEmail} onChange={(e) => setBuyerEmail(e.target.value)} placeholder="you@example.com" aria-invalid={!!error} aria-describedby={error ? "shop-error" : "shop-email-help"} className="field" />
                      {error ? <p id="shop-error" role="alert" className="field-error">{error}</p> : <p id="shop-email-help" className="field-help">Your receipt and download link go here. Payment is handled securely by Paystack.</p>}
                      <button type="submit" disabled={verifying} className="btn btn-brand mt-6 w-full">{verifying ? <><Loader2 size={16} className="animate-spin" aria-hidden="true" /> Confirming payment…</> : `Pay ₦${activeProduct.price.toLocaleString()}`}</button>
                    </form>
                  )}
                  <button type="button" onClick={closeDialog} className="btn btn-ghost mt-2 w-full">Cancel</button>
                </>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </main>
  );
}
