import type { ReactNode } from "react";

interface SplitHeadingProps {
  /** Plain text to animate word by word. */
  text: string;
  /** Optional words (exact match, case-sensitive) to tint with the brand colour. */
  highlight?: string[];
  as?: "h1" | "h2" | "p";
  className?: string;
  /** Extra node rendered after the animated words (e.g. a rotating word). */
  after?: ReactNode;
  /** Index offset so several headings can stagger after one another. */
  startIndex?: number;
}

/**
 * Word-by-word rise on load. Pure CSS (see `.split-word` in globals.css), so
 * it ships zero JS and works in Server Components. Screen readers get the
 * full sentence once via aria-label; reduced-motion users see it static.
 */
export function SplitHeading({ text, highlight = [], as: Tag = "h1", className = "", after, startIndex = 0 }: SplitHeadingProps) {
  const words = text.split(" ");
  return (
    <Tag className={className} aria-label={after ? undefined : text}>
      <span aria-hidden={after ? undefined : true}>
        {words.map((word, i) => (
          <span key={`${word}-${i}`} className="split-word">
            <span style={{ ["--i" as string]: i + startIndex }} className={highlight.includes(word.replace(/[.,]/g, "")) ? "text-brand" : undefined}>
              {word}
            </span>
            {i < words.length - 1 ? " " : null}
          </span>
        ))}
      </span>
      {after}
    </Tag>
  );
}
