"use client"

import * as React from "react"
import { Radio as RadioPrimitive } from "@base-ui/react/radio"
import { RadioGroup as RadioGroupPrimitive } from "@base-ui/react/radio-group"

import { cn } from "@/lib/utils"

/**
 * Radio group matching Checkbox (size-5, border-2 border-foreground,
 * outline-2 focus, primary fill when chosen) — round, so it never reads as
 * a checkbox. A hidden native input carries the form value.
 *
 * ```tsx
 * <RadioGroup name="visibility" defaultValue="public" onValueChange={setValue}>
 *   <div className="flex items-center gap-2">
 *     <RadioGroupItem value="public" id="vis-public" />
 *     <Label htmlFor="vis-public">সবার জন্য</Label>
 *   </div>
 * </RadioGroup>
 * ```
 * Controlled: `value` + `onValueChange(value, eventDetails)` on RadioGroup.
 */
function RadioGroup({ className, ...props }: RadioGroupPrimitive.Props) {
  return (
    <RadioGroupPrimitive
      data-slot="radio-group"
      className={cn("grid gap-3", className)}
      {...props}
    />
  )
}

function RadioGroupItem({ className, ...props }: RadioPrimitive.Root.Props) {
  return (
    <RadioPrimitive.Root
      data-slot="radio-group-item"
      className={cn(
        "flex size-5 shrink-0 cursor-pointer items-center justify-center rounded-full border-2 border-foreground bg-background transition-colors outline-none hover:bg-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring aria-invalid:border-destructive data-checked:bg-primary data-checked:hover:bg-primary data-disabled:cursor-not-allowed data-disabled:opacity-50",
        className
      )}
      {...props}
    >
      <RadioPrimitive.Indicator
        data-slot="radio-group-indicator"
        className="flex items-center justify-center"
      >
        <span className="size-2 rounded-full bg-primary-foreground" />
      </RadioPrimitive.Indicator>
    </RadioPrimitive.Root>
  )
}

export { RadioGroup, RadioGroupItem }
