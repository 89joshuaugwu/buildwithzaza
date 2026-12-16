/* eslint-disable @next/next/no-img-element */
interface BrandLogoProps {
  logoUrl?: string;
  logoScale?: number;
  logoRadius?: number;
  compact?: boolean;
  className?: string;
}

export function BrandLogo({
  logoUrl,
  logoScale = 100,
  logoRadius = 8,
  compact = false,
  className = "",
}: BrandLogoProps) {
  return (
    <span className={`brand-lockup inline-flex items-center gap-2 ${className}`}>
      {logoUrl && !logoUrl.endsWith("/linkedin-logo-400-1795694085230.png.png") ? (
        <span className="grid h-8 w-8 shrink-0 overflow-hidden" style={{ borderRadius: `${logoRadius}px` }}>
          <img
            src={logoUrl}
            alt=""
            className="h-full w-full object-contain"
            style={{ transform: `scale(${logoScale / 100})` }}
          />
        </span>
      ) : (
        <svg viewBox="0 0 40 34" width="36" height="31" fill="currentColor" aria-hidden>
          <path d="M2 6 6 0h31l2 2-1 5-22 18h19l-4 7H2l-2-2 2-5L24 7H3Z" />
          <path fill="#ff5820" d="M24 10h13L22 22H9Z" />
        </svg>
      )}
      {!compact && (
        <span className="font-display text-[1.1875rem] font-semibold leading-none tracking-[-0.03em]">
          BuildWith<span className="text-brand">Zaza</span>
        </span>
      )}
      <span className="sr-only">buildwithzaza, home</span>
    </span>
  );
}
