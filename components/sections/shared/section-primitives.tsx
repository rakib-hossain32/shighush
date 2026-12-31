import type { ComponentProps, ReactNode } from "react";

import { Card, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

/**
 * Shared public-section primitives — the ONE definition of each repeated
 * public style (standing rule: shadcn only, Tailwind only, one consistent
 * hard-shadow / border-2 system, no repeated style definitions).
 *
 * Everything here is a thin composition of the shadcn primitives in
 * `components/ui`, which already own the base style (Card: border-2
 * border-foreground bg-card shadow-hard-sm; Label/Button/Input likewise).
 * These wrappers only fix the section-level choices that were hand-copied
 * across sections and drifting (shadow-hard vs shadow-xs, border-border
 * vs border-foreground, three eyebrow token orders, …):
 *
 * - SectionCard   card shell at section elevation (shadow-hard)
 * - PanelHeader   card header band (border-b-2 border-foreground + tone)
 * - PanelTitle    card title type scale
 * - PanelFooter   card footer (border/background come from CardFooter)
 * - Eyebrow       mono uppercase kicker
 * - MutedText     muted body copy (Bengali-readable sizes)
 * - SectionContainer  page-width container
 * - StatTile      bordered value tile / chip
 * - FieldLabel    uppercase form label
 * - DashedEmpty   dashed empty-state panel
 *
 * Call sites pass only layout (margin, width, grid placement) via
 * `className`; visual style lives here, once.
 */

/** Page-width container used by every home/public section. */
export function SectionContainer({
  className,
  ...props
}: ComponentProps<"div">) {
  return (
    <div
      className={cn("mx-auto max-w-7xl px-4 sm:px-6 lg:px-8", className)}
      {...props}
    />
  );
}

/**
 * Section card shell. Card already supplies border-2 border-foreground
 * bg-card; sections sit one elevation up (shadow-hard). `flush` removes
 * Card's vertical padding for cards whose header/content own their
 * padding; `interactive` is the hover-lift list-card variant (resting
 * shadow-hard-sm from Card, shadow-hard on hover).
 */
export function SectionCard({
  flush = false,
  interactive = false,
  className,
  ...props
}: ComponentProps<typeof Card> & {
  flush?: boolean;
  interactive?: boolean;
}) {
  return (
    <Card
      className={cn(
        interactive
          ? "transition-all duration-200 hover:-translate-y-0.5 hover:shadow-hard"
          : "shadow-hard",
        flush && "py-0",
        className,
      )}
      {...props}
    />
  );
}

const PANEL_HEADER_TONE = {
  muted: "bg-muted/40",
  soft: "bg-muted/30",
  strong: "bg-muted/60",
  primary: "bg-primary/15",
  card: "bg-card",
} as const;

const PANEL_HEADER_DENSITY = {
  compact: "p-4",
  roomy: "p-4 sm:p-5",
  spacious: "p-5",
  stat: "p-4 sm:p-6",
  row: "p-4 sm:px-6 sm:py-4",
  chip: "px-3.5 py-2.5 sm:px-4",
  none: "",
} as const;

/**
 * Card header band: the 2px foreground rule under a tinted band.
 * `layout="row"` is the title-left / action-right wrapping row.
 */
export function PanelHeader({
  tone = "muted",
  density = "compact",
  layout = "stack",
  className,
  ...props
}: ComponentProps<typeof CardHeader> & {
  tone?: keyof typeof PANEL_HEADER_TONE;
  density?: keyof typeof PANEL_HEADER_DENSITY;
  layout?: "stack" | "row";
}) {
  return (
    <CardHeader
      className={cn(
        "border-b-2 border-foreground",
        PANEL_HEADER_TONE[tone],
        PANEL_HEADER_DENSITY[density],
        layout === "row" &&
          "flex flex-row flex-wrap items-center justify-between gap-3",
        className,
      )}
      {...props}
    />
  );
}

const PANEL_TITLE_SIZE = {
  base: "text-base",
  lg: "text-lg sm:text-xl",
  xl: "text-xl",
} as const;

/** Card title: heading font, black weight, foreground — one type scale. */
export function PanelTitle({
  size = "base",
  className,
  ...props
}: ComponentProps<typeof CardTitle> & {
  size?: keyof typeof PANEL_TITLE_SIZE;
}) {
  return (
    <CardTitle
      className={cn(
        "font-heading font-black text-foreground",
        PANEL_TITLE_SIZE[size],
        className,
      )}
      {...props}
    />
  );
}

/**
 * Card footer. CardFooter already supplies border-t-2 border-foreground
 * and its muted background — call sites must not restate them; only the
 * layout/padding of the footer row is chosen here.
 */
export function PanelFooter({
  className,
  ...props
}: ComponentProps<typeof CardFooter>) {
  return <CardFooter className={className} {...props} />;
}

/** Mono uppercase kicker above a panel/section title. */
export function Eyebrow({
  as: Tag = "span",
  className,
  ...props
}: Omit<ComponentProps<"span">, "ref"> & { as?: "span" | "p" }) {
  return (
    <Tag
      className={cn(
        "font-mono text-xs font-bold tracking-wider text-primary uppercase",
        className,
      )}
      {...props}
    />
  );
}

const MUTED_TEXT_SIZE = {
  body: "text-sm leading-relaxed text-muted-foreground",
  small: "text-xs leading-relaxed text-muted-foreground",
  meta: "text-[13px] leading-relaxed text-muted-foreground",
} as const;

/** Muted body copy. Sizes stay Bengali-readable (never below text-xs). */
export function MutedText({
  as: Tag = "p",
  size = "body",
  className,
  ...props
}: Omit<ComponentProps<"p">, "ref"> & {
  as?: "p" | "div" | "span";
  size?: keyof typeof MUTED_TEXT_SIZE;
}) {
  return (
    <Tag className={cn(MUTED_TEXT_SIZE[size], className)} {...props} />
  );
}

/**
 * Bordered value tile/chip (counts, pledges, step numbers): the same
 * border-2 border-foreground + shadow-hard-sm language as Button/Badge,
 * never an ad-hoc rgba shadow.
 */
export function StatTile({
  className,
  ...props
}: ComponentProps<"span">) {
  return (
    <span
      className={cn(
        "inline-flex shrink-0 items-center justify-center border-2 border-foreground bg-background px-2.5 py-1 text-center text-xs font-bold text-foreground shadow-hard-sm",
        className,
      )}
      {...props}
    />
  );
}

/** Uppercase form label (appeal/report forms share this one style). */
export function FieldLabel({
  className,
  ...props
}: ComponentProps<typeof Label>) {
  return (
    <Label
      className={cn(
        "text-xs font-bold tracking-wider text-foreground uppercase",
        className,
      )}
      {...props}
    />
  );
}

/** Dashed empty-state panel (honest zero-data state, never invented). */
export function DashedEmpty({
  className,
  ...props
}: ComponentProps<"div">) {
  return (
    <div
      className={cn(
        "border-2 border-dashed border-border p-5 text-center",
        className,
      )}
      {...props}
    />
  );
}

/** Small bold foreground heading text used inside panels/rows. */
export function StrongText({
  as: Tag = "span",
  size = "sm",
  className,
  children,
  ...props
}: Omit<ComponentProps<"span">, "ref"> & {
  as?: "span" | "p" | "h3" | "h4" | "h5";
  size?: "xs" | "sm";
  children?: ReactNode;
}) {
  return (
    <Tag
      className={cn(
        size === "xs"
          ? "text-xs font-bold text-foreground"
          : "text-sm font-bold text-foreground",
        className,
      )}
      {...props}
    >
      {children}
    </Tag>
  );
}

const PANEL_HEADING_SIZE = {
  base: "text-base",
  lg: "text-lg sm:text-xl",
} as const;

/** Panel heading that keeps real heading semantics (h3 by default). */
export function PanelHeading({
  as: Tag = "h3",
  size = "base",
  className,
  ...props
}: Omit<ComponentProps<"h3">, "ref"> & {
  as?: "h2" | "h3" | "h4";
  size?: keyof typeof PANEL_HEADING_SIZE;
}) {
  return (
    <Tag
      className={cn(
        "font-heading font-black text-foreground",
        PANEL_HEADING_SIZE[size],
        className,
      )}
      {...props}
    />
  );
}

/** Ranked-row title (statistics/institution rows share this one style). */
export function RowTitle({
  as: Tag = "span",
  size = "sm",
  className,
  ...props
}: Omit<ComponentProps<"span">, "ref"> & {
  as?: "span" | "p" | "h3" | "h4";
  size?: "xs" | "sm";
}) {
  return (
    <Tag
      className={cn(
        "font-heading font-bold break-words text-foreground",
        size === "xs" ? "text-xs" : "text-sm",
        className,
      )}
      {...props}
    />
  );
}

/** Small metric tile inside a card (label + big value). */
export function MetricTile({
  className,
  ...props
}: ComponentProps<"div">) {
  return (
    <div
      className={cn(
        "border-2 border-border bg-background p-3 transition-colors group-hover:border-foreground",
        className,
      )}
      {...props}
    />
  );
}


/**
 * Toolbar search input: Input defaults (h-11, border-2, text scale) plus
 * the shadow-hard-sm elevation that matches the Select/Button beside it
 * in a filter toolbar. Padding for the search icon stays at the call site.
 */
export function SearchInput({
  className,
  ...props
}: ComponentProps<typeof Input>) {
  return <Input className={cn("shadow-hard-sm", className)} {...props} />;
}

/** Small uppercase muted meta label above a value (review/summary rows). */
export function MetaLabel({
  as: Tag = "span",
  className,
  ...props
}: Omit<ComponentProps<"span">, "ref"> & { as?: "span" | "p" | "li" }) {
  return (
    <Tag
      className={cn(
        "text-[13px] font-bold tracking-wider text-muted-foreground uppercase",
        className,
      )}
      {...props}
    />
  );
}
