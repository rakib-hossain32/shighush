import * as React from "react"
import { Slot } from "@radix-ui/react-slot"
import { Button as ButtonPrimitive } from "@base-ui/react/button"
import { cva, type VariantProps } from "class-variance-authority"

import { cn } from "@/lib/utils"

/**
 * One button language for the whole site, matching Input / Select / Textarea /
 * Card / Badge: rounded-none, border-2 border-foreground, shadow-hard-sm and
 * an outline-2 focus (never a ring). Pressing a button pushes it into its
 * hard shadow (hover/active translate + shadow-none), the same pattern the
 * hand-built page buttons used. `ghost` and `link` are exempt from the
 * border/shadow so they can sit inside toolbars and text.
 *
 * Sizes are a real scale: xs h-8, sm h-9, default h-11 (same height as
 * Input/SelectTrigger), lg h-12; icon sizes match those heights. `touch`
 * is the h-11/min-w-11 pagination-and-filter-chip size (callers used to
 * bolt `min-h-11 min-w-11 px-3.5` onto `sm`), and `inline` is the
 * height-less text button (callers used to bolt `h-auto px-0` on) — pair
 * it with `link`/`ghost`.
 *
 * Elevation is its own axis so nobody overrides the shadow by className:
 * `sm` (default, shadow-hard-sm), `hard` (shadow-hard, for hero/footer
 * CTAs) and `none`. `ghost`/`link`/`inverse` stay flat at the default
 * elevation; pass elevation="hard" explicitly to lift them.
 */
const buttonVariants = cva(
  "group/button inline-flex shrink-0 cursor-pointer items-center justify-center rounded-none border-2 border-foreground bg-clip-padding text-sm font-bold whitespace-nowrap transition-all outline-none select-none hover:translate-x-0.5 hover:translate-y-0.5 hover:shadow-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring active:translate-x-0.5 active:translate-y-0.5 active:shadow-none disabled:pointer-events-none disabled:opacity-50 aria-disabled:pointer-events-none aria-disabled:opacity-50 aria-invalid:border-destructive [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  {
    variants: {
      variant: {
        default: "bg-primary text-primary-foreground hover:bg-primary",
        outline:
          "bg-background text-foreground hover:bg-muted aria-expanded:bg-muted",
        secondary:
          "bg-secondary text-secondary-foreground hover:bg-secondary aria-expanded:bg-secondary",
        ghost:
          "border-transparent shadow-none hover:translate-x-0 hover:translate-y-0 hover:bg-muted hover:text-foreground active:translate-x-0 active:translate-y-0 aria-expanded:bg-muted",
        destructive:
          "bg-destructive text-destructive-foreground hover:bg-destructive",
        link: "border-transparent text-primary shadow-none underline-offset-4 hover:translate-x-0 hover:translate-y-0 hover:underline active:translate-x-0 active:translate-y-0",
        accent:
          "bg-accent text-accent-foreground hover:bg-accent",
        // For dark (foreground) surfaces: transparent fill, background ink.
        inverse:
          "border-background/40 bg-transparent text-background shadow-none hover:border-background hover:bg-background/10 hover:text-background",
      },
      size: {
        default:
          "h-11 gap-2 px-4 has-data-[icon=inline-end]:pr-3 has-data-[icon=inline-start]:pl-3",
        xs: "h-8 gap-1 px-2.5 text-xs [&_svg:not([class*='size-'])]:size-3.5",
        sm: "h-9 gap-1.5 px-3 text-sm [&_svg:not([class*='size-'])]:size-4",
        lg: "h-12 gap-2 px-5 text-base",
        icon: "size-11",
        "icon-xs": "size-8 [&_svg:not([class*='size-'])]:size-3.5",
        "icon-sm": "size-9",
        "icon-lg": "size-12",
        touch: "h-11 min-w-11 gap-1.5 px-3.5",
        inline: "h-auto gap-1 px-0 py-0",
      },
      elevation: {
        sm: "shadow-hard-sm",
        hard: "shadow-hard",
        none: "shadow-none hover:translate-x-0 hover:translate-y-0 active:translate-x-0 active:translate-y-0",
      },
    },
    compoundVariants: [
      // Flat variants stay flat unless elevation="hard" is asked for.
      {
        variant: ["ghost", "link", "inverse"],
        elevation: "sm",
        class:
          "shadow-none hover:translate-x-0 hover:translate-y-0 active:translate-x-0 active:translate-y-0",
      },
    ],
    defaultVariants: {
      variant: "default",
      size: "default",
      elevation: "sm",
    },
  }
)

export interface ButtonProps
  extends ButtonPrimitive.Props,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean
}

function Button({
  className,
  variant = "default",
  size = "default",
  elevation = "sm",
  asChild = false,
  ...props
}: ButtonProps) {
  if (asChild) {
    // Slot renders a plain element (usually <a>), so Base UI's render-prop
    // style/className callbacks and nativeButton flag must not leak through.
    const { style, ...rest } = props
    const slotProps = { ...rest }
    delete slotProps.render
    delete slotProps.nativeButton
    return (
      <Slot
        data-slot="button"
        className={cn(buttonVariants({ variant, size, elevation, className }))}
        style={typeof style === "function" ? undefined : style}
        {...slotProps}
      />
    )
  }

  return (
    <ButtonPrimitive
      data-slot="button"
      className={cn(buttonVariants({ variant, size, elevation, className }))}
      {...props}
    />
  )
}

export { Button, buttonVariants }
