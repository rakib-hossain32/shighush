"use client";

/**
 * Shared form primitives for the report wizard.
 *
 * One definition of a field's shell: label, required marker, optional badge,
 * hint and error were hand-repeated ~40 times across the four step components, and
 * had drifted (some fields showed hint *and* error, some replaced one with the
 * other, some rendered no error at all). `<Field>` settles it.
 *
 * Control styling is NOT redefined here. The shadcn primitives in
 * `components/ui` already carry the one site-wide style (h-11, border-2
 * border-foreground, outline-2 focus, `text-base md:text-sm` so iOS Safari
 * never force-zooms a focused input). The constants below only add layout
 * the primitive cannot know about — never height, border, focus or text size.
 */

import type { ReactNode } from "react";
import type { LucideIcon } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";
import { MutedText, StrongText } from "@/components/sections/shared/section-primitives";

/* ------------------------------------------------------------------ *
 * Control classes — layout only; the primitives own the style
 * ------------------------------------------------------------------ */

/** `<Input>` already is h-11 w-full with the site border/focus. Nothing to add. */
export const FIELD_INPUT = "";

/** `<Textarea>`: only the narrative line-height on top of the primitive. */
export const FIELD_TEXTAREA = "max-w-full leading-relaxed";

/** `<SelectTrigger>` / date-picker Button: full width instead of `w-fit`. */
export const FIELD_TRIGGER = "w-full";

/* ------------------------------------------------------------------ *
 * Panel classes
 * ------------------------------------------------------------------ */

export const PANEL =
  "border-2 border-foreground bg-card shadow-hard-sm";
export const PANEL_SOFT = "border-2 border-border bg-background";
export const PANEL_ACCENT =
  "border-2 border-primary/40 bg-primary/5 shadow-hard-sm";

/* ------------------------------------------------------------------ *
 * Field
 * ------------------------------------------------------------------ */

/**
 * The `aria-describedby` a control inside `<Field>` should carry.
 *
 * Names both the hint and the error node. Only one of the two is ever rendered, and
 * referencing an absent id is a no-op for assistive tech — which means the caller never
 * has to branch on whether there is currently an error.
 */
export function describedBy(id: string): string {
  return `${id}-hint ${id}-error`;
}

export interface FieldProps {
  /** Must match the control's `id`. Also seeds the hint/error node ids. */
  id: string;
  label: ReactNode;
  children: ReactNode;
  required?: boolean;
  /** Renders the standard "ঐচ্ছিক" badge on the label row. */
  optional?: boolean;
  hint?: ReactNode;
  error?: string;
  /** Right side of the label row — overrides `optional` when given. */
  adornment?: ReactNode;
  className?: string;
}

export function Field({
  id,
  label,
  children,
  required = false,
  optional = false,
  hint,
  error,
  adornment,
  className,
}: FieldProps) {
  return (
    <div className={cn("space-y-2", className)}>
      <div className="flex items-center justify-between gap-2">
        <Label
          className="text-[13px] leading-snug font-bold tracking-wide text-foreground sm:text-sm"
          htmlFor={id}
        >
          {label}
          {required && (
            <>
              {" "}
              <span aria-hidden="true" className="font-bold text-primary">
                *
              </span>
              <span className="sr-only">(আবশ্যক)</span>
            </>
          )}
        </Label>
        {adornment ?? (optional ? <OptionalBadge /> : null)}
      </div>

      {children}

      {/* Error replaces the hint rather than stacking below it — two lines of 11px text
          under an errored field is noise on a 360px screen, and the error is the
          actionable one. */}
      {error ? (
        <p
          className="text-sm font-medium text-destructive"
          id={`${id}-error`}
          role="alert"
        >
          {error}
        </p>
      ) : hint ? (
        <p className="text-sm leading-relaxed text-muted-foreground" id={`${id}-hint`}>
          {hint}
        </p>
      ) : null}
    </div>
  );
}

/** Standalone error line, for controls that do not sit inside a `<Field>`. */
export function FieldError({
  children,
  className,
  id,
}: {
  children?: string;
  className?: string;
  id?: string;
}) {
  if (!children) return null;
  return (
    <p
      className={cn("text-sm font-medium text-destructive", className)}
      id={id}
      role="alert"
    >
      {children}
    </p>
  );
}

export function OptionalBadge({ label = "ঐচ্ছিক" }: { label?: string }) {
  return (
    <Badge
      className="shrink-0"
      variant="outline"
    >
      {label}
    </Badge>
  );
}

/* ------------------------------------------------------------------ *
 * Section panel — the titled box used throughout step 3
 * ------------------------------------------------------------------ */

export interface FormSectionProps {
  icon: LucideIcon;
  title: string;
  /** Right side of the header. Wraps beneath the title below `sm`. */
  badge?: ReactNode;
  tone?: "default" | "accent";
  children: ReactNode;
  footnote?: ReactNode;
  className?: string;
}

export function FormSection({
  icon: Icon,
  title,
  badge,
  tone = "default",
  children,
  footnote,
  className,
}: FormSectionProps) {
  return (
    <section
      className={cn(tone === "accent" ? PANEL_ACCENT : PANEL, "p-4 sm:p-5", className)}
    >
      {/* Stacks below `sm` so a long Bengali title and its badge stop competing for the
          same row on a narrow screen. */}
      <div
        className={cn(
          "mb-4 flex flex-col gap-2 border-b-2 pb-3 sm:flex-row sm:items-center sm:justify-between sm:gap-3",
          tone === "accent" ? "border-primary/20" : "border-border",
        )}
      >
        <div className="flex min-w-0 items-center gap-2">
          <span
            className={cn(
              "grid size-7 shrink-0 place-items-center border-2 bg-background text-primary",
              tone === "accent" ? "border-primary/40" : "border-foreground",
            )}
          >
            <Icon className="size-3.5" />
          </span>
          <StrongText as="h4" className="tracking-wide">
            {title}
          </StrongText>
        </div>
        {badge ? <div className="flex shrink-0 items-center">{badge}</div> : null}
      </div>

      {children}

      {footnote ? (
        <MutedText className="mt-2.5">
          {footnote}
        </MutedText>
      ) : null}
    </section>
  );
}

/* ------------------------------------------------------------------ *
 * Radio tile — one choice-tile definition for the whole wizard
 *
 * The approximate-date precision and the money-type choices were two
 * hand-copied versions of this tile and had already drifted. 48px
 * minimum height and 13–14px Bengali keep it one-thumb friendly.
 * ------------------------------------------------------------------ */

export function RadioTile({
  id,
  value,
  label,
  selected,
  invalid = false,
}: {
  id: string;
  value: string;
  label: string;
  selected: boolean;
  invalid?: boolean;
}) {
  return (
    <div className="relative">
      <RadioGroupItem
        aria-label={label}
        className="peer absolute top-1/2 left-3 z-10 -translate-y-1/2"
        id={id}
        value={value}
      />
      <Label
        className={cn(
          "flex min-h-12 cursor-pointer items-center justify-center border-2 py-2 pr-2.5 pl-10 text-center text-[13px] leading-snug font-bold transition-all select-none sm:text-sm",
          "peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-ring",
          selected
            ? "border-foreground bg-primary/10 text-foreground shadow-hard-sm"
            : "border-border bg-background text-foreground hover:border-foreground",
          invalid && !selected && "border-destructive/50",
        )}
        htmlFor={id}
      >
        {label}
      </Label>
    </div>
  );
}
