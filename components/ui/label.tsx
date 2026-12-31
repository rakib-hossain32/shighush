"use client"

import * as React from "react"
import * as LabelPrimitive from "@radix-ui/react-label"
import { cva, type VariantProps } from "class-variance-authority"

import { cn } from "@/lib/utils"

/**
 * Label variants, so callers stop re-specifying type/border by className:
 *
 * - `default` — inline label next to a checkbox/switch (text-sm medium).
 * - `field` — the form-field caption above an Input/Select/Textarea:
 *   text-xs bold uppercase tracking-wider (was repeated verbatim, plus
 *   near-copies at text-[13px]/muted). Pair with `className="mb-1 block"`
 *   for spacing only.
 * - `chip` — a selectable option chip wrapping a radio/checkbox:
 *   border-2 border-foreground, px-3 py-2, text-xs bold. Pass
 *   `selected` for the chosen state (primary tint + shadow-hard-sm)
 *   instead of a conditional className string.
 * - `card` — the larger selectable option card (same selected language,
 *   column layout, p-3.5). Layout inside stays the caller's.
 */
const labelVariants = cva(
  "flex items-center gap-2 text-sm leading-none font-medium select-none group-data-[disabled=true]:pointer-events-none group-data-[disabled=true]:opacity-50 peer-disabled:cursor-not-allowed peer-disabled:opacity-50",
  {
    variants: {
      variant: {
        default: "",
        field: "text-xs font-bold tracking-wider text-foreground uppercase",
        chip: "cursor-pointer justify-between border-2 border-foreground bg-background px-3 py-2 text-xs font-bold transition-all hover:bg-muted peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-ring",
        card: "cursor-pointer flex-col items-stretch justify-start gap-1.5 border-2 border-foreground bg-card p-3.5 text-sm leading-snug transition-all hover:bg-muted/40 peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-ring",
      },
      selected: {
        true: "",
        false: "",
      },
    },
    compoundVariants: [
      {
        variant: ["chip", "card"],
        selected: true,
        class: "bg-primary/10 shadow-hard-sm hover:bg-primary/10",
      },
    ],
    defaultVariants: {
      variant: "default",
      selected: false,
    },
  }
)

function Label({
  className,
  variant = "default",
  selected = false,
  ...props
}: React.ComponentProps<typeof LabelPrimitive.Root> &
  VariantProps<typeof labelVariants>) {
  return (
    <LabelPrimitive.Root
      data-slot="label"
      data-variant={variant}
      data-selected={selected || undefined}
      className={cn(labelVariants({ variant, selected }), className)}
      {...props}
    />
  )
}

export { Label, labelVariants }
