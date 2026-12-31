"use client"

import * as React from "react"
import { Tabs as TabsPrimitive } from "@base-ui/react/tabs"

import { cn } from "@/lib/utils"

/**
 * Tabs in the site language: one bordered strip (border-2 border-foreground,
 * shadow-hard-sm, h-11 like Input/Button), square triggers divided by 2px
 * rules, the active trigger filled with primary. Keyboard/ARIA come from
 * Base UI.
 *
 * ```tsx
 * <Tabs defaultValue="queue">
 *   <TabsList>
 *     <TabsTrigger value="queue">সারি</TabsTrigger>
 *     <TabsTrigger value="done">সম্পন্ন</TabsTrigger>
 *   </TabsList>
 *   <TabsContent value="queue">…</TabsContent>
 *   <TabsContent value="done">…</TabsContent>
 * </Tabs>
 * ```
 * Controlled: `value` + `onValueChange(value, eventDetails)` on Tabs.
 */
function Tabs({ className, ...props }: TabsPrimitive.Root.Props) {
  return (
    <TabsPrimitive.Root
      data-slot="tabs"
      className={cn(
        "group/tabs flex flex-col gap-3 data-[orientation=vertical]:flex-row",
        className
      )}
      {...props}
    />
  )
}

function TabsList({ className, ...props }: TabsPrimitive.List.Props) {
  return (
    <TabsPrimitive.List
      data-slot="tabs-list"
      className={cn(
        "inline-flex h-11 w-fit shrink-0 items-stretch rounded-none border-2 border-foreground bg-background shadow-hard-sm group-data-[orientation=vertical]/tabs:h-auto group-data-[orientation=vertical]/tabs:flex-col",
        className
      )}
      {...props}
    />
  )
}

function TabsTrigger({ className, ...props }: TabsPrimitive.Tab.Props) {
  return (
    <TabsPrimitive.Tab
      data-slot="tabs-trigger"
      className={cn(
        "inline-flex cursor-pointer items-center justify-center gap-1.5 border-r-2 border-foreground px-4 text-sm font-bold whitespace-nowrap transition-colors outline-none last:border-r-0 hover:bg-muted focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring disabled:pointer-events-none disabled:opacity-50 data-active:bg-primary data-active:text-primary-foreground data-active:hover:bg-primary group-data-[orientation=vertical]/tabs:justify-start group-data-[orientation=vertical]/tabs:border-r-0 group-data-[orientation=vertical]/tabs:border-b-2 group-data-[orientation=vertical]/tabs:py-2.5 group-data-[orientation=vertical]/tabs:last:border-b-0 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
        className
      )}
      {...props}
    />
  )
}

function TabsContent({ className, ...props }: TabsPrimitive.Panel.Props) {
  return (
    <TabsPrimitive.Panel
      data-slot="tabs-content"
      className={cn(
        "flex-1 outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
        className
      )}
      {...props}
    />
  )
}

export { Tabs, TabsList, TabsTrigger, TabsContent }
