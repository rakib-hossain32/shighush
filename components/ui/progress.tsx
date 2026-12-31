"use client"

import * as React from "react"
import { Progress as ProgressPrimitive } from "@base-ui/react/progress"

import { cn } from "@/lib/utils"

/**
 * Progress bar in the site language: square track with border-2
 * border-foreground, primary fill. `value` is 0–100 by default (`min`/`max`
 * to change the range); omit it or pass `null` for an indeterminate bar.
 * `indicatorClassName` recolours the fill (e.g. `bg-secondary`).
 *
 * ```tsx
 * <Progress value={60} aria-label="ধাপ ৩ / ৫" />
 * ```
 * ProgressLabel / ProgressValue are optional companions rendered by the
 * caller next to the bar; pass children to Progress only to replace the
 * default track entirely.
 */
function Progress({
  className,
  indicatorClassName,
  value = null,
  children,
  ...props
}: Omit<ProgressPrimitive.Root.Props, "value"> & {
  value?: number | null
  indicatorClassName?: string
}) {
  return (
    <ProgressPrimitive.Root
      data-slot="progress"
      value={value}
      className={cn("w-full", className)}
      {...props}
    >
      {children ?? (
        <ProgressTrack>
          <ProgressIndicator className={indicatorClassName} />
        </ProgressTrack>
      )}
    </ProgressPrimitive.Root>
  )
}

function ProgressTrack({ className, ...props }: ProgressPrimitive.Track.Props) {
  return (
    <ProgressPrimitive.Track
      data-slot="progress-track"
      className={cn(
        "h-4 w-full overflow-hidden rounded-none border-2 border-foreground bg-muted",
        className
      )}
      {...props}
    />
  )
}

function ProgressIndicator({
  className,
  ...props
}: ProgressPrimitive.Indicator.Props) {
  return (
    <ProgressPrimitive.Indicator
      data-slot="progress-indicator"
      className={cn(
        "h-full bg-primary transition-[width] duration-300 ease-out data-indeterminate:w-1/3 data-indeterminate:animate-pulse",
        className
      )}
      {...props}
    />
  )
}

function ProgressLabel({ className, ...props }: ProgressPrimitive.Label.Props) {
  return (
    <ProgressPrimitive.Label
      data-slot="progress-label"
      className={cn("text-sm font-bold", className)}
      {...props}
    />
  )
}

function ProgressValue({ className, ...props }: ProgressPrimitive.Value.Props) {
  return (
    <ProgressPrimitive.Value
      data-slot="progress-value"
      className={cn("text-sm font-medium tabular-nums", className)}
      {...props}
    />
  )
}

export { Progress, ProgressTrack, ProgressIndicator, ProgressLabel, ProgressValue }
