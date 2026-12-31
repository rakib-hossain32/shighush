import type { ComponentProps, ComponentType, ReactNode } from "react";
import Link from "next/link";
import type { LucideIcon } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { MutedText } from "@/components/sections/shared/section-primitives";

/**
 * Shared home-section building blocks. The eyebrow chip, section heading,
 * muted chip, hover card, icon tile, primary CTA and empty panel were
 * hand-copied (and slowly drifting) across every home section; they now
 * have exactly one definition each, built on the shadcn primitives.
 */

/** Tinted section eyebrow, e.g. "০৫ — ক্যাটাগরি সূচি". */
export function SectionEyebrow({
  icon: Icon,
  children,
  className,
}: {
  icon?: LucideIcon;
  children: ReactNode;
  className?: string;
}) {
  return (
    <Badge
      variant="outline"
      className={cn(
        "border-primary/30 bg-primary/10 px-3 py-1 tracking-wider text-primary",
        className,
      )}
    >
      {Icon && <Icon aria-hidden="true" className="size-3.5" />}
      <span>{children}</span>
    </Badge>
  );
}

/** Eyebrow + title + description block used by the two-column sections. */
export function SectionHeading({
  icon,
  eyebrow,
  title,
  description,
}: {
  icon?: LucideIcon;
  eyebrow: ReactNode;
  title: ReactNode;
  description?: ReactNode;
}) {
  return (
    <>
      <SectionEyebrow icon={icon}>{eyebrow}</SectionEyebrow>
      <h2 className="mt-4 text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl lg:text-5xl">
        {title}
      </h2>
      {description && (
        <MutedText className="mt-4 sm:text-base">
          {description}
        </MutedText>
      )}
    </>
  );
}

/**
 * Sub-heading inside a merged home section (trust block, data explorer):
 * one hierarchy level below the section title, same dossier rule accent
 * everywhere instead of hand-copied heading styles per sub-block.
 */
export function HomeSubHeading({
  icon: Icon,
  title,
  description,
  className,
}: {
  icon?: LucideIcon;
  title: ReactNode;
  description?: ReactNode;
  className?: string;
}) {
  return (
    <div className={className}>
      <h3 className="flex items-center gap-2.5 text-lg font-extrabold tracking-tight text-foreground sm:text-2xl">
        <span aria-hidden="true" className="h-5 w-1 shrink-0 bg-primary sm:h-6" />
        {Icon && <Icon aria-hidden="true" className="size-5 shrink-0 text-primary" />}
        {title}
      </h3>
      {description && (
        <p className="mt-2 max-w-2xl text-xs leading-relaxed text-muted-foreground sm:text-sm">
          {description}
        </p>
      )}
    </div>
  );
}

/** Small borderless muted label chip (category, badge, example tags). */
export function MutedChip({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <Badge
      variant="ghost"
      className={cn(
        "min-h-0 bg-muted px-1.5 py-0.5 font-semibold text-muted-foreground",
        className,
      )}
    >
      {children}
    </Badge>
  );
}

/**
 * The home hover-card surface: 2px border that firms up to foreground with
 * a hard shadow and a lift on hover. Padding/background stay per-section.
 */
export const homeCardClassName =
  "group relative flex flex-col justify-between border-2 border-border bg-card transition-all duration-300 hover:-translate-y-1 hover:border-foreground hover:shadow-hard";

/** Icon tile inside a home card; fills with the primary tint on card hover. */
export function CardIconTile({
  icon: Icon,
  className,
  iconClassName,
}: {
  icon: ComponentType<{ className?: string }>;
  className?: string;
  iconClassName?: string;
}) {
  return (
    <div
      className={cn(
        "grid size-7 place-items-center border border-border bg-background text-primary transition-colors group-hover:border-primary group-hover:bg-primary/10 min-[400px]:size-8 sm:size-10",
        className,
      )}
    >
      <Icon
        aria-hidden="true"
        className={cn("size-3.5 min-[400px]:size-4 sm:size-5", iconClassName)}
      />
    </div>
  );
}

/** Primary call-to-action link — the one Button style, never hand-rolled. */
export function CtaLink({
  href,
  children,
  size = "lg",
  variant,
  className,
  onClick,
}: {
  href: string;
  children: ReactNode;
  size?: "default" | "sm" | "lg";
  variant?: "default" | "outline" | "secondary";
  className?: string;
  onClick?: () => void;
}) {
  return (
    <Button asChild size={size} variant={variant} className={className}>
      <Link href={href} onClick={onClick}>
        {children}
      </Link>
    </Button>
  );
}

/** Dashed empty/error panel for a home section (never invented numbers). */
export function HomeEmptyState({
  icon: Icon,
  title,
  message,
  role,
  children,
  className,
}: {
  icon?: LucideIcon;
  title?: string;
  message: string;
  role?: "alert";
  children?: ReactNode;
  className?: string;
}) {
  return (
    <div
      role={role}
      className={cn(
        "border-2 border-dashed border-border bg-background p-8 text-center",
        className,
      )}
    >
      {Icon && (
        <Icon aria-hidden="true" className="mx-auto size-8 text-muted-foreground" />
      )}
      {title && (
        <h3 className="mt-3 text-sm font-bold text-foreground sm:text-base">
          {title}
        </h3>
      )}
      <p
        className={cn(
          "text-xs text-muted-foreground sm:text-sm",
          (Icon || title) && "mt-1",
        )}
      >
        {message}
      </p>
      {children}
    </div>
  );
}

const HOME_SECTION_TONE = {
  background: "bg-background",
  card: "bg-card/40",
  "card-strong": "bg-card/60",
} as const;

const HOME_SECTION_SPACING = {
  default: "py-14 sm:py-20 lg:py-28",
  large: "py-18 sm:py-24 lg:py-28",
} as const;

/**
 * Home section shell: relative band with the 2px bottom rule, one tone
 * and one vertical-rhythm scale for every home section.
 */
export function HomeSection({
  tone = "background",
  spacing = "default",
  className,
  ...props
}: ComponentProps<"section"> & {
  tone?: keyof typeof HOME_SECTION_TONE;
  spacing?: keyof typeof HOME_SECTION_SPACING;
}) {
  return (
    <section
      className={cn(
        "relative border-b-2 border-border",
        HOME_SECTION_TONE[tone],
        HOME_SECTION_SPACING[spacing],
        className,
      )}
      {...props}
    />
  );
}
