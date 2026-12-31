"use client"

import * as React from "react"
import { Accordion as AccordionPrimitive } from "@base-ui/react/accordion"
import { ChevronDownIcon } from "lucide-react"

import { cn } from "@/lib/utils"

/**
 * Accordion as one bordered block (border-2 border-foreground,
 * shadow-hard-sm, like Card) with 2px rules between items.
 * `variant="separated"` (on both Accordion and AccordionItem) is the FAQ
 * pattern: borderless root, each item its own bordered box that gains
 * shadow-hard-sm when open — instead of border/shadow className overrides.
 *
 * Base UI API (not Radix): there is no `type`/`collapsible` prop. Values are
 * arrays — `defaultValue={["faq-1"]}`, controlled `value` +
 * `onValueChange(value, eventDetails)`, and `multiple` lets several items
 * stay open at once (default: opening one closes the others).
 *
 * ```tsx
 * <Accordion defaultValue={["faq-1"]}>
 *   <AccordionItem value="faq-1">
 *     <AccordionTrigger>প্রশ্ন</AccordionTrigger>
 *     <AccordionContent>উত্তর</AccordionContent>
 *   </AccordionItem>
 * </Accordion>
 * ```
 */
function Accordion({
  className,
  variant = "default",
  ...props
}: AccordionPrimitive.Root.Props & { variant?: "default" | "separated" }) {
  return (
    <AccordionPrimitive.Root
      data-slot="accordion"
      data-variant={variant}
      className={cn(
        "w-full rounded-none border-2 border-foreground bg-card text-card-foreground shadow-hard-sm",
        variant === "separated" &&
          "flex flex-col gap-3 border-0 bg-transparent shadow-none",
        className
      )}
      {...props}
    />
  )
}

function AccordionItem({
  className,
  variant = "default",
  ...props
}: AccordionPrimitive.Item.Props & { variant?: "default" | "separated" }) {
  return (
    <AccordionPrimitive.Item
      data-slot="accordion-item"
      data-variant={variant}
      className={cn(
        "border-b-2 border-foreground last:border-b-0",
        variant === "separated" &&
          "border-2 border-border bg-card transition-all last:border-b-2 data-open:border-foreground data-open:shadow-hard-sm",
        className
      )}
      {...props}
    />
  )
}

function AccordionTrigger({
  className,
  children,
  ...props
}: AccordionPrimitive.Trigger.Props) {
  return (
    <AccordionPrimitive.Header className="flex">
      <AccordionPrimitive.Trigger
        data-slot="accordion-trigger"
        className={cn(
          "group/accordion-trigger flex flex-1 cursor-pointer items-start justify-between gap-4 px-4 py-4 text-left text-sm font-bold transition-colors outline-none hover:bg-muted focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring disabled:pointer-events-none disabled:opacity-50",
          className
        )}
        {...props}
      >
        {children}
        <ChevronDownIcon className="size-4 shrink-0 translate-y-0.5 transition-transform duration-200 group-data-panel-open/accordion-trigger:rotate-180" />
      </AccordionPrimitive.Trigger>
    </AccordionPrimitive.Header>
  )
}

function AccordionContent({
  className,
  variant = "default",
  children,
  ...props
}: AccordionPrimitive.Panel.Props & { variant?: "default" | "separated" }) {
  return (
    <AccordionPrimitive.Panel
      data-slot="accordion-content"
      className="h-(--accordion-panel-height) overflow-hidden text-sm transition-[height] duration-200 ease-out data-ending-style:h-0 data-starting-style:h-0"
      {...props}
    >
      <div
        className={cn(
          "px-4 pb-4",
          variant === "separated" && "border-t border-border pt-3",
          className
        )}
      >
        {children}
      </div>
    </AccordionPrimitive.Panel>
  )
}

export { Accordion, AccordionItem, AccordionTrigger, AccordionContent }
