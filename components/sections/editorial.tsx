import type { ReactNode } from "react";
import Link from "next/link";
import { ListOrdered } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { Eyebrow } from "@/components/sections/shared/section-primitives";

/**
 * Shared editorial primitives for the long-form public pages (safety,
 * methodology). One heading language and one table-of-contents language,
 * reused by every section instead of repeating class strings per page.
 * Typography is sized for Bengali body text: never below text-sm for
 * reading copy, generous line-height, headings that scale with viewport.
 */

/** The one body-copy style for editorial pages (Bengali-readable size/leading). */
export const editorialBodyClass =
  "text-sm leading-7 text-muted-foreground";

export interface EditorialHeadingProps {
  eyebrow: string;
  title: string;
  description?: string;
  /** Optional right-hand slot (note chip, link) aligned to the baseline. */
  aside?: ReactNode;
  className?: string;
}

export function EditorialHeading({
  eyebrow,
  title,
  description,
  aside,
  className,
}: EditorialHeadingProps) {
  return (
    <div
      className={cn(
        "flex flex-col gap-3 border-b-2 border-foreground pb-4 sm:pb-5 lg:flex-row lg:items-end lg:justify-between",
        className,
      )}
    >
      <div className="max-w-2xl">
        <Eyebrow as="p">
          {eyebrow}
        </Eyebrow>
        <h2 className="mt-1.5 font-heading text-xl leading-snug font-extrabold tracking-tight text-balance text-foreground sm:text-2xl lg:text-3xl">
          {title}
        </h2>
        {description ? (
          <p className={cn(editorialBodyClass, "mt-2")}>
            {description}
          </p>
        ) : null}
      </div>
      {aside ? <div className="shrink-0">{aside}</div> : null}
    </div>
  );
}

export interface TocItem {
  href: string;
  label: string;
}

/**
 * In-page table of contents. On phones it is a horizontally scrollable
 * chip row (no wrapping clutter, thumb-friendly); from `sm` up the chips
 * wrap. Anchor targets need `scroll-mt-*` so the sticky site header does
 * not cover the heading after a jump.
 */
export function EditorialToc({
  items,
  label = "এই পেজে যা আছে",
}: {
  items: TocItem[];
  label?: string;
}) {
  return (
    <nav
      aria-label={label}
      className="flex items-center gap-2 overflow-x-auto pb-1 [-ms-overflow-style:none] [scrollbar-width:none] sm:flex-wrap sm:overflow-visible [&::-webkit-scrollbar]:hidden"
    >
      <Badge variant="outline" className="shrink-0">
        <ListOrdered aria-hidden="true" />
        {label}
      </Badge>
      {items.map((item, index) => (
        <Button
          key={item.href}
          asChild
          size="sm"
          variant="outline"
          className="shrink-0"
        >
          <Link href={item.href}>
            <span className="font-mono text-xs text-primary">
              {String(index + 1).padStart(2, "0")}
            </span>
            {item.label}
          </Link>
        </Button>
      ))}
    </nav>
  );
}

/** Square icon tile used at the head of editorial cards. */
export function EditorialIconTile({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "grid size-10 shrink-0 place-items-center border-2 border-foreground bg-background text-primary sm:size-11",
        className,
      )}
    >
      {children}
    </span>
  );
}
