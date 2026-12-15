"use client";

import { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { onAuthStateChanged, signOut, type User } from "firebase/auth";
import { auth } from "@/lib/firebase/client";
import { AdminNav } from "@/components/admin/admin-nav";
import { BrandLogo } from "@/components/brand-logo";

const ADMIN_EMAIL = process.env.NEXT_PUBLIC_ADMIN_EMAIL;

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  // undefined = still checking, null = confirmed signed out / not admin
  const [user, setUser] = useState<User | null | undefined>(undefined);
  const pathname = usePathname();
  const router = useRouter();
  const isLoginPage = pathname === "/admin/login";

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (u) => {
      if (u && u.email !== ADMIN_EMAIL) {
        // Signed in successfully, but not the one allowed account — doesn't
        // matter which method got them this far, they're not getting further.
        signOut(auth);
        setUser(null);
        return;
      }
      setUser(u);
    });
    return unsub;
  }, []);

  useEffect(() => {
    if (user === undefined) return;
    if (!user && !isLoginPage) router.replace("/admin/login");
    if (user && isLoginPage) router.replace("/admin");
  }, [user, isLoginPage, router]);

  if (isLoginPage) return <>{children}</>;

  if (user === undefined) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-6 bg-bg" role="status">
        <BrandLogo />
        <div className="h-1 w-40 overflow-hidden rounded-full bg-surface-raised"><div className="skeleton h-full w-full rounded-full" /></div>
        <p className="text-sm text-fg-muted">Checking access…</p>
      </div>
    );
  }

  if (!user) return null; // redirecting to /admin/login

  return (
    <div className="min-h-screen bg-bg lg:flex">
      <a href="#admin-main" className="skip-link">Skip to content</a>
      <AdminNav key={pathname} user={user} />
      <main id="admin-main" tabIndex={-1} className="min-w-0 flex-1 outline-none">
        <div className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6 lg:px-10 lg:py-12">{children}</div>
      </main>
    </div>
  );
}
