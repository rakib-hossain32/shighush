"use client"

import * as React from "react"
import { Switch as SwitchPrimitive } from "@base-ui/react/switch"

import { cn } from "@/lib/utils"

/**
 * Switch matching Checkbox/RadioGroup: square track, border-2
 * border-foreground, primary fill when on, outline-2 focus. A hidden native
 * input carries the form value (`name`, submitted value `"on"` by default).
 *
 * ```tsx
 * <Switch checked={on} onCheckedChange={setOn} aria-label="প্রকাশ্য" />
 * <Switch defaultChecked name="visible" size="sm" />
 * ```
 */
function Switch({
  className,
  size = "default",
  ...props
}: SwitchPrimitive.Root.Props & { size?: "default" | "sm" }) {
  return (
    <SwitchPrimitive.Root
      data-slot="switch"
      data-size={size}
      className={cn(
        "peer inline-flex shrink-0 cursor-pointer items-center rounded-none border-2 border-foreground bg-background px-0.5 transition-colors outline-none hover:bg-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring aria-invalid:border-destructive data-checked:bg-primary data-checked:hover:bg-primary data-disabled:cursor-not-allowed data-disabled:opacity-50",
        size === "sm" ? "h-5 w-9" : "h-6 w-11",
        className
      )}
      {...props}
    >
      <SwitchPrimitive.Thumb
        data-slot="switch-thumb"
        className={cn(
          "pointer-events-none block rounded-none bg-foreground transition-transform duration-200 data-checked:bg-primary-foreground",
          size === "sm"
            ? "size-3 data-checked:translate-x-4"
            : "size-4 data-checked:translate-x-5"
        )}
      />
    </SwitchPrimitive.Root>
  )
}

export { Switch }
