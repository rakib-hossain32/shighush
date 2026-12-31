"use client";

import dynamic from "next/dynamic";
import type { ReactNode } from "react";

// Toaster is a leaf that renders nothing until a toast fires, so it can be
// client-only: sonner leaves the initial bundle and loads in its own chunk
// after hydration, well before any user action can fire a toast.
// (`ssr: false` is only allowed inside a Client Component in Next 16,
// which is why these dynamic imports live here and not in app/layout.tsx.)
const Toaster = dynamic(
  () => import("@/components/ui/sonner").then((mod) => mod.Toaster),
  { ssr: false },
);

// TooltipProvider wraps the whole tree, so it must NOT use `ssr: false`:
// the loading fallback would replace {children}, blanking the server HTML
// until the chunk loads, and swapping the fallback for the provider would
// remount the entire subtree (losing form/focus state). Default dynamic
// (SSR on) still code-splits @base-ui/react/tooltip out of the main chunk
// into a parallel chunk while SSR output and hydration stay identical.
const TooltipProvider = dynamic(() =>
  import("@/components/ui/tooltip").then((mod) => mod.TooltipProvider),
);

export function Providers({ children }: { children: ReactNode }) {
  return (
    <>
      <TooltipProvider>{children}</TooltipProvider>
      <Toaster />
    </>
  );
}
