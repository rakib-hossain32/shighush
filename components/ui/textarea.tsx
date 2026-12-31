import * as React from "react"

import { cn } from "@/lib/utils"

/**
 * Same control language as Input (border-2 border-foreground,
 * shadow-hard-sm, outline-2 focus), with leading-relaxed baked in — it
 * was the repeated className override. Height (min-h-*) stays a layout
 * className; `elevation="none"` flattens it inside shadowed panels.
 */
function Textarea({
  className,
  elevation = "sm",
  ...props
}: React.ComponentProps<"textarea"> & { elevation?: "sm" | "none" }) {
  return (
    <textarea
      data-slot="textarea"
      className={cn(
        "flex field-sizing-content min-h-24 w-full rounded-none border-2 border-foreground bg-background px-3 py-2 text-base leading-relaxed font-medium shadow-hard-sm transition-all duration-200 placeholder:text-muted-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:bg-input/50 disabled:opacity-50 aria-invalid:border-destructive md:text-sm dark:disabled:bg-input/80",
        elevation === "none" && "shadow-none",
        className
      )}
      {...props}
    />
  )
}

export { Textarea }
