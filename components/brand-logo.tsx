import Link from "next/link";

import { cn } from "@/lib/utils";

/**
 * The one shighush wordmark, shared by header, footer and mobile nav.
 * Callers only choose the responsive size scale via className; the mark
 * itself (speech-bubble glyph + wordmark) is defined once here.
 */
export function BrandLogo({
  className,
  markClassName = "h-8 w-7.5 sm:h-9 sm:w-8.5",
  textClassName = "text-2xl sm:text-3xl",
  onClick,
}: {
  className?: string;
  markClassName?: string;
  textClassName?: string;
  onClick?: () => void;
}) {
  return (
    <Link
      aria-label="শিঘুষ, হোমপেজ"
      className={cn(
        "group inline-flex shrink-0 items-center gap-2 sm:gap-2.5",
        className,
      )}
      href="/"
      onClick={onClick}
    >
      <svg
        aria-hidden="true"
        className={cn(
          "text-foreground transition group-hover:text-primary",
          markClassName,
        )}
        viewBox="0 0 40 44"
      >
        <path d="M3 3h27v28H18L7 41V31H3V3Z" fill="currentColor" />
        <path d="M11 11h12v3H11zm0 7h9v3h-9z" fill="var(--background)" />
        <path d="M30 3h7v20h-7z" fill="var(--primary)" />
      </svg>
      <span
        className={cn(
          "font-manrope leading-none font-extrabold tracking-[-1.5px]",
          textClassName,
        )}
      >
        shighush<span className="text-primary">.</span>
      </span>
    </Link>
  );
}
