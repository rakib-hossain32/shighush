import { Skeleton } from "@/components/ui/skeleton";
import { mapCanvasClass } from "@/components/sections/map/map-styles";
import { cn } from "@/lib/utils";

/**
 * Skeleton mirrors the real board layout (summary strip → toolbar →
 * map + dossier → list) at the same heights, so loading causes no
 * layout shift on any device.
 */
export default function Loading() {
  return (
    <div
      aria-busy="true"
      aria-label="ম্যাপের তথ্য লোড হচ্ছে"
      className="mx-auto w-full max-w-7xl space-y-5 px-3.5 py-5 sm:space-y-6 sm:px-6 sm:py-7 lg:px-8 lg:py-9"
      role="status"
    >
      <div className="space-y-2">
        <Skeleton className="h-4 w-48" />
        <Skeleton className="h-9 w-full max-w-xl" />
        <Skeleton className="h-4 w-full max-w-2xl" />
      </div>
      <Skeleton className="h-24 w-full border-2 border-foreground lg:h-[5.5rem]" />
      <Skeleton className="h-32 w-full border-2 border-foreground lg:h-[4.75rem]" />
      <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-12">
        <Skeleton
          className={cn(
            "w-full border-2 border-foreground lg:col-span-7",
            mapCanvasClass,
          )}
        />
        <Skeleton className="hidden border-2 border-foreground lg:col-span-5 lg:block lg:h-[38rem]" />
      </div>
      <Skeleton className="h-64 w-full border-2 border-foreground" />
    </div>
  );
}
