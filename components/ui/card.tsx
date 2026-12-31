import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"

import { cn } from "@/lib/utils"

/**
 * Card in the site's one surface language: rounded-none, border-2
 * border-foreground, hard shadow. The repeated className overrides now
 * have names instead:
 *
 * - `elevation="hard"` — shadow-hard (was the single most repeated Card
 *   override); `sm` (default) is shadow-hard-sm, `none` is flat.
 * - `flush` — gap-0 py-0, for cards whose header/content/footer own
 *   their padding (was `className="py-0 shadow-hard"` everywhere).
 * - `variant="dashed"` — empty-state card (border-dashed).
 * - `variant="interactive"` — lift-on-hover card
 *   (hover:-translate-y-0.5 + hover:shadow-hard) for linked cards.
 *
 * CardHeader `variant="divided"` is the bordered header band
 * (border-b-2 border-foreground bg-muted/40, own padding — pair with a
 * flush Card); `variant="bar"` adds the title-left/actions-right row.
 * CardFooter `variant="bar"` is the same row treatment for footers.
 */
const cardVariants = cva(
  "group/card flex flex-col gap-(--card-spacing) overflow-hidden rounded-none border-2 border-foreground bg-card py-(--card-spacing) text-sm text-card-foreground [--card-spacing:--spacing(4)] has-data-[slot=card-footer]:pb-0 has-[>img:first-child]:pt-0 data-[size=sm]:[--card-spacing:--spacing(3)] data-[size=sm]:has-data-[slot=card-footer]:pb-0",
  {
    variants: {
      variant: {
        default: "",
        dashed: "border-dashed",
        interactive:
          "transition-all duration-200 hover:-translate-y-0.5 hover:shadow-hard",
      },
      elevation: {
        sm: "shadow-hard-sm",
        hard: "shadow-hard",
        none: "shadow-none",
      },
      flush: {
        true: "gap-0 py-0",
        false: "",
      },
    },
    defaultVariants: {
      variant: "default",
      elevation: "sm",
      flush: false,
    },
  }
)

function Card({
  className,
  size = "default",
  variant = "default",
  elevation = "sm",
  flush = false,
  ...props
}: React.ComponentProps<"div"> &
  VariantProps<typeof cardVariants> & { size?: "default" | "sm" }) {
  return (
    <div
      data-slot="card"
      data-size={size}
      data-variant={variant}
      className={cn(cardVariants({ variant, elevation, flush }), className)}
      {...props}
    />
  )
}

const cardHeaderVariants = cva(
  "group/card-header @container/card-header grid auto-rows-min items-start gap-1 px-(--card-spacing) has-data-[slot=card-action]:grid-cols-[1fr_auto] has-data-[slot=card-description]:grid-rows-[auto_auto] [.border-b]:pb-(--card-spacing)",
  {
    variants: {
      variant: {
        default: "",
        divided: "border-b-2 border-foreground bg-muted/40 p-4 sm:p-5",
        bar: "flex flex-row flex-wrap items-center justify-between gap-3 border-b-2 border-foreground bg-muted/40 p-4 sm:px-6 sm:py-4",
      },
    },
    defaultVariants: { variant: "default" },
  }
)

function CardHeader({
  className,
  variant = "default",
  ...props
}: React.ComponentProps<"div"> & VariantProps<typeof cardHeaderVariants>) {
  return (
    <div
      data-slot="card-header"
      data-variant={variant}
      className={cn(cardHeaderVariants({ variant }), className)}
      {...props}
    />
  )
}

function CardTitle({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="card-title"
      className={cn(
        "font-heading text-base leading-snug font-bold text-foreground group-data-[size=sm]/card:text-sm",
        className
      )}
      {...props}
    />
  )
}

function CardDescription({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="card-description"
      className={cn("text-sm leading-relaxed text-muted-foreground", className)}
      {...props}
    />
  )
}

function CardAction({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="card-action"
      className={cn(
        "col-start-2 row-span-2 row-start-1 self-start justify-self-end",
        className
      )}
      {...props}
    />
  )
}

function CardContent({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="card-content"
      className={cn("px-(--card-spacing)", className)}
      {...props}
    />
  )
}

const cardFooterVariants = cva(
  "flex items-center border-t-2 border-foreground bg-muted/50 p-(--card-spacing)",
  {
    variants: {
      variant: {
        default: "",
        bar: "flex-wrap justify-between gap-3",
      },
    },
    defaultVariants: { variant: "default" },
  }
)

function CardFooter({
  className,
  variant = "default",
  ...props
}: React.ComponentProps<"div"> & VariantProps<typeof cardFooterVariants>) {
  return (
    <div
      data-slot="card-footer"
      data-variant={variant}
      className={cn(cardFooterVariants({ variant }), className)}
      {...props}
    />
  )
}

export {
  Card,
  CardHeader,
  CardFooter,
  CardTitle,
  CardAction,
  CardDescription,
  CardContent,
  cardVariants,
  cardHeaderVariants,
  cardFooterVariants,
}
