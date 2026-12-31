import { mergeProps } from "@base-ui/react/merge-props"
import { useRender } from "@base-ui/react/use-render"
import { cva, type VariantProps } from "class-variance-authority"

import { cn } from "@/lib/utils"

/**
 * One badge language: rounded-none, border-2 border-foreground, bold type —
 * the same border language as Button/Card/Input. Colour lives in `variant`
 * (including the soft tints callers used to hand-roll, e.g.
 * `border-primary/30 bg-primary/10 text-primary` → `primary-soft`, and
 * `border-warning bg-warning/15 text-warning` → `warning`), size in `size`
 * (`md` is the text-[13px] step callers kept overriding to), and the hard
 * shadow in `elevation` (`sm` replaces the repeated `shadow-hard-sm`
 * className override; badges stay flat by default so dense tables do not
 * turn into a wall of shadows). `wrap` allows multi-line Bengali labels
 * instead of a `whitespace-normal` override.
 */
const badgeVariants = cva(
  "group/badge inline-flex w-fit shrink-0 items-center justify-center gap-1 rounded-none border-2 border-foreground font-bold whitespace-nowrap transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring has-data-[icon=inline-end]:pr-1.5 has-data-[icon=inline-start]:pl-1.5 aria-invalid:border-destructive [&>svg]:pointer-events-none [&>svg]:size-3.5!",
  {
    variants: {
      variant: {
        default: "bg-primary text-primary-foreground",
        secondary:
          "bg-secondary text-secondary-foreground [a]:hover:bg-secondary/80",
        destructive: "bg-destructive text-destructive-foreground",
        outline: "bg-background text-foreground [a]:hover:bg-muted",
        ghost: "border-transparent hover:bg-muted hover:text-foreground",
        link: "border-transparent text-primary underline-offset-4 hover:underline",
        accent: "bg-accent text-accent-foreground",
        "primary-soft": "border-primary/30 bg-primary/10 text-primary",
        warning: "border-warning bg-warning/15 text-warning",
        success: "border-success bg-success text-success-foreground",
        muted: "bg-muted text-muted-foreground",
        // For dark (foreground) surfaces.
        inverse:
          "border-background/20 bg-background/10 text-background backdrop-blur-xs",
      },
      size: {
        sm: "min-h-6 px-2 py-0.5 text-xs",
        md: "min-h-6 px-2.5 py-0.5 text-[13px]",
        lg: "px-3.5 py-1.5 text-[13px]",
      },
      elevation: {
        none: "",
        sm: "shadow-hard-sm",
        hard: "shadow-hard",
      },
      wrap: {
        true: "text-left whitespace-normal",
        false: "",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "sm",
      elevation: "none",
      wrap: false,
    },
  }
)

function Badge({
  className,
  variant = "default",
  size = "sm",
  elevation = "none",
  wrap = false,
  render,
  ...props
}: useRender.ComponentProps<"span"> & VariantProps<typeof badgeVariants>) {
  return useRender({
    defaultTagName: "span",
    props: mergeProps<"span">(
      {
        className: cn(badgeVariants({ variant, size, elevation, wrap }), className),
      },
      props
    ),
    render,
    state: {
      slot: "badge",
      variant,
    },
  })
}

export { Badge, badgeVariants }
