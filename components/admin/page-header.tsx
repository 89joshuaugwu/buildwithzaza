import type { ReactNode } from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export function AdminPageHeader({ eyebrow, title, description, actions, back }: { eyebrow?: string; title: string; description?: ReactNode; actions?: ReactNode; back?: { href: string; label: string } }) {
  return (
    <header className="fade-up">
      {back && (
        <Link href={back.href} className="group mb-4 inline-flex min-h-11 items-center gap-2 text-sm font-medium text-fg-muted hover:text-fg">
          <ArrowLeft size={16} className="transition-transform duration-200 ease-out group-hover:-translate-x-0.5" aria-hidden="true" /> {back.label}
        </Link>
      )}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="min-w-0">
          {eyebrow && <p className="eyebrow">{eyebrow}</p>}
          <h1 className={`font-display text-3xl font-semibold tracking-[-0.02em] sm:text-4xl ${eyebrow ? "mt-3" : ""}`}>{title}</h1>
          {description && <p className="mt-2 max-w-2xl text-base text-fg-muted">{description}</p>}
        </div>
        {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
      </div>
    </header>
  );
}

export function AdminEmpty({ icon, title, body, action }: { icon: ReactNode; title: string; body: ReactNode; action?: ReactNode }) {
  return (
    <div className="rounded-md border border-dashed border-border-strong bg-surface px-6 py-16 text-center">
      <span className="mx-auto grid h-12 w-12 place-items-center rounded-sm bg-surface-raised text-fg-muted">{icon}</span>
      <p className="mt-4 font-display text-xl font-semibold">{title}</p>
      <div className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-fg-muted">{body}</div>
      {action && <div className="mt-6">{action}</div>}
    </div>
  );
}

export function AdminListSkeleton({ rows = 4 }: { rows?: number }) {
  return (
    <div className="card divide-y divide-border" role="status" aria-label="Loading">
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} className="flex items-center gap-4 p-4">
          <div className="skeleton h-12 w-16 shrink-0" />
          <div className="flex-1"><div className="skeleton h-4 w-1/3" /><div className="skeleton mt-2 h-3 w-1/2" /></div>
        </div>
      ))}
    </div>
  );
}

export function AdminError({ message, onRetry }: { message: string; onRetry?: () => void }) {
  return (
    <div role="alert" className="alert alert-error items-center justify-between">
      <span>{message}</span>
      {onRetry && <button type="button" onClick={onRetry} className="btn btn-secondary btn-sm shrink-0">Try again</button>}
    </div>
  );
}

export function FormSkeleton() {
  return (
    <div className="card space-y-6 p-6 sm:p-8" role="status" aria-label="Loading">
      {[0, 1, 2, 3].map((i) => <div key={i}><div className="skeleton h-4 w-24" /><div className="skeleton mt-2 h-12 w-full" /></div>)}
    </div>
  );
}
