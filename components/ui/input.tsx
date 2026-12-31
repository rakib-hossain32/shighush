import * as React from "react"
import { Input as InputPrimitive } from "@base-ui/react/input"

import { cn } from "@/lib/utils"

/**
 * Input in the one control language shared with Button/SelectTrigger/
 * Textarea: h-11, rounded-none, border-2 border-foreground, shadow-hard-sm,
 * outline-2 focus (never a ring). `elevation="none"` is the flat variant
 * for inputs sitting inside an already-shadowed panel — use it instead of
 * a `shadow-none`/`shadow-hard-sm` className override. Icon padding
 * (pl-9/pr-10) stays a layout className.
 */
function Input({
  className,
  type,
  elevation = "sm",
  ...props
}: React.ComponentProps<"input"> & { elevation?: "sm" | "none" }) {
  return (
    <InputPrimitive
      type={type}
      data-slot="input"
      className={cn(
        "h-11 w-full min-w-0 rounded-none border-2 border-foreground bg-background px-3 py-2 shadow-hard-sm text-base font-medium transition-all duration-200 placeholder:text-muted-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:pointer-events-none disabled:cursor-not-allowed disabled:bg-input/50 disabled:opacity-50 aria-invalid:border-destructive md:text-sm dark:disabled:bg-input/80",
        elevation === "none" && "shadow-none",
        className
      )}
      {...props}
    />
  )
}

export { Input }
