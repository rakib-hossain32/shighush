import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"

import { cn } from "@/lib/utils"

/**
 * The site's repeated text styles, named once. These replace the exact
 * class strings that were copy-pasted across dozens of files:
 *
 * - `heading-sm`  font-heading text-sm font-bold text-foreground   (x19)
 * - `heading-xs`  font-heading text-xs font-bold text-foreground   (x7)
 * - `muted`       text-sm leading-relaxed text-muted-foreground    (x16)
 * - `eyebrow`     font-mono text-xs font-bold uppercase
 *                 tracking-wider text-primary                      (x14)
 *
 * Usage — pick the semantic tag with `as`, keep className for layout
 * (margin, truncation, alignment) only:
 *
 *   <Text variant="heading-sm" as="h3">শিরোনাম</Text>
 *   <Text variant="muted">ব্যাখ্যা…</Text>
 *   <Eyebrow>বিভাগ</Eyebrow>
 *   <Heading size="lg" as="h2">বড় শিরোনাম</Heading>
 *   <Muted size="xs" className="mt-1">ছোট নোট</Muted>
 *
 * Or compose the classes directly: `cn(textVariants({ variant: "muted" }))`.
 */
const textVariants = cva("", {
  variants: {
    variant: {
      "heading-xs": "font-heading text-xs font-bold text-foreground",
      "heading-sm": "font-heading text-sm font-bold text-foreground",
      "heading-base": "font-heading text-base font-bold text-foreground",
      "heading-lg": "font-heading text-lg font-bold text-foreground",
      "heading-xl":
        "font-heading text-xl leading-snug font-black text-foreground sm:text-2xl",
      body: "text-sm leading-relaxed text-foreground",
      muted: "text-sm leading-relaxed text-muted-foreground",
      "muted-xs": "text-xs leading-relaxed text-muted-foreground",
      caption: "text-xs text-muted-foreground",
      eyebrow:
        "font-mono text-xs font-bold tracking-wider text-primary uppercase",
      "eyebrow-muted":
        "font-heading text-xs font-bold tracking-wider text-muted-foreground uppercase",
    },
  },
  defaultVariants: { variant: "body" },
})

type TextTag = "p" | "span" | "div" | "h1" | "h2" | "h3" | "h4" | "li" | "dt" | "dd"

type TextProps = React.HTMLAttributes<HTMLElement> &
  VariantProps<typeof textVariants> & {
    /** Semantic tag to render. Defaults to `p`. */
    as?: TextTag
  }

function Text({ className, variant = "body", as: Tag = "p", ...props }: TextProps) {
  return (
    <Tag
      data-slot="text"
      data-variant={variant}
      className={cn(textVariants({ variant }), className)}
      {...props}
    />
  )
}

const headingSizeVariant = {
  xs: "heading-xs",
  sm: "heading-sm",
  base: "heading-base",
  lg: "heading-lg",
  xl: "heading-xl",
} as const

function Heading({
  size = "base",
  as = "h2",
  ...props
}: Omit<TextProps, "variant"> & { size?: keyof typeof headingSizeVariant }) {
  return <Text variant={headingSizeVariant[size]} as={as} {...props} />
}

function Muted({
  size = "sm",
  as = "p",
  ...props
}: Omit<TextProps, "variant"> & { size?: "sm" | "xs" }) {
  return <Text variant={size === "xs" ? "muted-xs" : "muted"} as={as} {...props} />
}

function Eyebrow({
  tone = "primary",
  as = "p",
  ...props
}: Omit<TextProps, "variant"> & { tone?: "primary" | "muted" }) {
  return (
    <Text variant={tone === "muted" ? "eyebrow-muted" : "eyebrow"} as={as} {...props} />
  )
}

export { Text, Heading, Muted, Eyebrow, textVariants }
export type { TextProps }
