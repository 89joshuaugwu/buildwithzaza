/* eslint-disable @next/next/no-img-element */
interface BrandLogoProps {
  logoUrl?: string;
  logoScale?: number;
  logoRadius?: number;
  /** Hide the wordmark (icon only). */
  compact?: boolean;
  className?: string;
}

/**
 * The buildwithzaza lockup: brand mark + "buildwith" / "zaza" wordmark.
 * The original social avatar has a white matte. Use its transparent
 * theme variants until a different image is uploaded in Site settings.
 */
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
        <span
          className="relative h-8 w-[30px] shrink-0 overflow-hidden"
          style={logoUrl ? { borderRadius: logoRadius, transform: `scale(${logoScale / 100})` } : undefined}
        >
          <img src="/brand/mark.png" alt="" width={30} height={32} className="h-8 w-auto dark:hidden" />
          <img
            src="/brand/mark-dark-mode.png"
            alt=""
            width={30}
            height={32}
            className="hidden h-8 w-auto dark:block"
          />
        </span>
      )}
      {!compact && (
        <span className="font-display text-[1.1875rem] font-semibold leading-none tracking-[-0.03em] text-fg">
          BuildWith<span className="text-brand">Zaza</span>
        </span>
      )}
      <span className="sr-only">buildwithzaza, home</span>
    </span>
  );
}
