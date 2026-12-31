"use client";

import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetTitle,
} from "@/components/ui/sheet";
import type { MapAreaStats } from "./area-stats";
import { AreaDossierContent } from "./area-dossier-panel";

interface AreaMapMobileSheetProps {
  area: MapAreaStats | null;
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
}

/**
 * Mobile bottom sheet. The body is the exact same AreaDossierContent the
 * desktop panel renders — same information, same style, no second copy to
 * drift. Sheet provides focus trap, swipe/overlay dismissal and the close
 * button; we only add the grab handle and safe-area padding.
 */
export function AreaMapMobileSheet({
  area,
  isOpen,
  onOpenChange,
}: AreaMapMobileSheetProps) {
  if (!area) return null;

  return (
    <Sheet onOpenChange={onOpenChange} open={isOpen}>
      <SheetContent
        className="max-h-[88dvh] overflow-y-auto border-t-2 border-foreground bg-card px-4 pt-2 pb-[max(1.25rem,env(safe-area-inset-bottom))] sm:px-5"
        side="bottom"
      >
        {/* Grab handle */}
        <div
          aria-hidden
          className="mx-auto h-1.5 w-12 shrink-0 bg-foreground/30"
        />
        <SheetTitle className="sr-only">{area.nameBn} এলাকার বিবরণ</SheetTitle>
        <SheetDescription className="sr-only">
          {area.nameBn} এলাকার অভিযোগের সারসংক্ষেপ ও পরিসংখ্যান
        </SheetDescription>
        <AreaDossierContent area={area} />
      </SheetContent>
    </Sheet>
  );
}
