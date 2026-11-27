"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { GoogleAuthProvider, signInWithPopup, signInWithEmailAndPassword, signOut } from "firebase/auth";
import { AlertCircle, ArrowLeft, Eye, EyeOff, Loader2 } from "lucide-react";
import { auth } from "@/lib/firebase/client";
import { BrandLogo } from "@/components/brand-logo";

const ADMIN_EMAIL = process.env.NEXT_PUBLIC_ADMIN_EMAIL;

function GoogleMark() {
  return (
    <svg width="18" height="18" viewBox="0 0 48 48" aria-hidden="true">
      <path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z" />
      <path fill="#FF3D00" d="m6.3 14.7 6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z" />
      <path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z" />
      <path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z" />
    </svg>
  );
}

export default function AdminLoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState<"google" | "email" | null>(null);
  const [error, setError] = useState("");

  // Either sign-in method lands here. AdminLayout's onAuthStateChanged
  // listener does the actual redirect once it sees a valid session — this
  // just catches the "signed in, wrong account" case with a clear message.
  async function guardAndFinish() {
    const user = auth.currentUser;
    if (user && user.email !== ADMIN_EMAIL) {
      await signOut(auth);
      setError("This account isn't authorized for admin access.");
    }
  }

  async function handleGoogleSignIn() {
    setError("");
    setLoading("google");
    try {
      await signInWithPopup(auth, new GoogleAuthProvider());
      await guardAndFinish();
    } catch {
      setError("Google sign-in didn't complete. Try again.");
    } finally {
      setLoading(null);
    }
  }

  async function handleEmailSignIn(e: FormEvent) {
    e.preventDefault();
    setError("");
    setLoading("email");
    try {
      await signInWithEmailAndPassword(auth, email.trim(), password);
      await guardAndFinish();
    } catch {
      setError("That email and password don't match. Check both and try again.");
    } finally {
      setLoading(null);
    }
  }

  return (
    <div className="grid min-h-screen bg-bg lg:grid-cols-2">
      <aside className="relative hidden overflow-hidden bg-ink p-12 text-paper lg:flex lg:flex-col">
        <div aria-hidden="true" className="absolute inset-0 [background-image:linear-gradient(rgba(255,255,255,.05)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,.05)_1px,transparent_1px)] [background-size:48px_48px] [mask-image:radial-gradient(ellipse_at_bottom_left,black,transparent_75%)]" />
        <div aria-hidden="true" className="absolute -bottom-32 -left-32 h-96 w-96 rounded-full bg-indigo/40 blur-3xl" />
        <div className="relative dark"><BrandLogo /></div>
        <div className="relative mt-auto">
          <p className="font-display text-5xl font-semibold leading-[1.05] tracking-[-0.03em]">Your portfolio,<br />in motion.</p>
          <p className="mt-4 max-w-sm text-base text-paper/70">Projects, messages, products and the brand — all from one workspace.</p>
        </div>
      </aside>

      <main className="flex flex-col px-4 py-8 sm:px-8">
        <div className="flex items-center justify-between">
          <span className="lg:hidden"><BrandLogo /></span>
          <Link href="/" className="group ml-auto inline-flex min-h-11 items-center gap-2 text-sm font-medium text-fg-muted hover:text-fg">
            <ArrowLeft size={16} className="transition-transform duration-200 ease-out group-hover:-translate-x-0.5" aria-hidden="true" /> Back to site
          </Link>
        </div>
        <div className="fade-up m-auto w-full max-w-sm py-12">
          <p className="eyebrow">Admin</p>
          <h1 className="mt-3 font-display text-4xl font-semibold tracking-[-0.02em]">Sign in</h1>
          <p className="mt-2 text-base text-fg-muted">Only the site owner&apos;s account can get in.</p>

          <button type="button" onClick={handleGoogleSignIn} disabled={loading !== null} className="btn btn-secondary mt-8 w-full">
            {loading === "google" ? <Loader2 size={18} className="animate-spin" aria-hidden="true" /> : <GoogleMark />} Continue with Google
          </button>

          <div className="my-6 flex items-center gap-4 text-xs text-fg-muted" aria-hidden="true">
            <span className="h-px flex-1 bg-border" /> or with email <span className="h-px flex-1 bg-border" />
          </div>

          <form onSubmit={handleEmailSignIn} className="space-y-5">
            <div>
              <label htmlFor="login-email" className="label">Email</label>
              <input id="login-email" type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} className="field" required />
            </div>
            <div>
              <label htmlFor="login-password" className="label">Password</label>
              <div className="relative">
                <input id="login-password" type={showPassword ? "text" : "password"} autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} className="field pr-12" required />
                <button type="button" onClick={() => setShowPassword((v) => !v)} aria-label={showPassword ? "Hide password" : "Show password"} aria-pressed={showPassword} className="absolute right-1 top-1/2 mt-1 grid h-10 w-10 -translate-y-1/2 place-items-center rounded-sm text-fg-muted hover:text-fg">
                  {showPassword ? <EyeOff size={18} aria-hidden="true" /> : <Eye size={18} aria-hidden="true" />}
                </button>
              </div>
            </div>
            {error && <p role="alert" className="alert alert-error"><AlertCircle size={18} className="mt-0.5 shrink-0" aria-hidden="true" />{error}</p>}
            <button type="submit" disabled={loading !== null} className="btn btn-primary w-full">
              {loading === "email" ? <><Loader2 size={16} className="animate-spin" aria-hidden="true" /> Signing in…</> : "Sign in"}
            </button>
          </form>
        </div>
      </main>
    </div>
  );
}
