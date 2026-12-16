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
    <span
      className={`brand-lockup inline-flex items-center gap-2 ${className}`}
      role="img"
      aria-label="BuildWithZaza"
    >
      {logoUrl ? (
        <>
          <span className="grid h-8 w-8 shrink-0 overflow-hidden" style={{ borderRadius: logoRadius }}>
            <img
              src={logoUrl}
              alt=""
              className="h-full w-full object-contain"
              style={{ transform: `scale(${logoScale / 100})` }}
            />
          </span>
          {!compact && <span className="font-display">BuildWithZaza</span>}
        </>
      ) : (
        <span className={compact ? "brand-symbol" : "brand-wordmark"}>
          <img
            className="on-light"
            src={compact ? "/brand/mark.png" : "/brand/logo-light.svg"}
            width={compact ? 100 : 489}
            height={72}
            alt=""
          />
          <img
            className="on-dark"
            src={compact ? "/brand/mark-dark-mode.png" : "/brand/logo-dark.svg"}
            width={compact ? 100 : 489}
            height={72}
            alt=""
          />
        </span>
      )}
    </span>
  );
}
