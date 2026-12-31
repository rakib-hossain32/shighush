"use client";

import * as React from "react";
import { Minus, Plus, RotateCcw } from "lucide-react";

import { Button } from "@/components/ui/button";
import { toBnDigits } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { MapAreaStats } from "./area-stats";
import { mapCanvasClass } from "./map-styles";

interface InteractiveShibcharMapProps {
  areas: MapAreaStats[];
  selectedArea: MapAreaStats | null;
  onSelectArea: (area: MapAreaStats) => void;
  hoveredArea: MapAreaStats | null;
  onHoverArea: (area: MapAreaStats | null) => void;
  filterType: "all" | "পৌরসভা" | "ইউনিয়ন";
}

const ZOOM_STEPS = [0.85, 1, 1.25, 1.5] as const;

const LEGEND = [
  { label: "পৌরসভা", swatch: "bg-primary" },
  { label: "অভিযোগ আছে", swatch: "bg-foreground" },
  { label: "০ অভিযোগ", swatch: "bg-background" },
] as const;

/**
 * Stylised territory map: one tappable node per union/municipality.
 * Declutter rules (mobile-first):
 * - name labels show only for the municipality, the selected/hovered node,
 *   and — from `sm` up — every node; on phones the count badge + the
 *   selected-area bar carry the meaning instead of 19 overlapping labels.
 * - every node is a ≥44px touch target even though the visible pin is small.
 * - the pulse animation runs on the single selected node only
 *   (motion-safe), not on every hotspot at once.
 */
export function InteractiveShibcharMap({
  areas,
  selectedArea,
  onSelectArea,
  hoveredArea,
  onHoverArea,
  filterType,
}: InteractiveShibcharMapProps) {
  const [zoomIndex, setZoomIndex] = React.useState(1);
  const zoom = ZOOM_STEPS[zoomIndex];

  return (
    <div
      className={cn(
        "relative w-full overflow-hidden border-2 border-foreground bg-card select-none",
        mapCanvasClass,
      )}
    >
      {/* Paper dot grid + river/highway geography, kept faint */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(var(--foreground)_1px,transparent_1px)] bg-[size:22px_22px] opacity-[0.14]"
      />
      <svg
        aria-hidden
        className="pointer-events-none absolute inset-0 h-full w-full opacity-35"
        preserveAspectRatio="none"
        viewBox="0 0 100 100"
      >
        <path
          className="text-info/40"
          d="M 10,0 Q 30,10 60,8 T 100,2 L 100,0 Z"
          fill="currentColor"
        />
        <path
          className="text-primary/60"
          d="M 20,100 L 50,45 L 75,0"
          fill="none"
          stroke="currentColor"
          strokeDasharray="3,3"
          strokeWidth="1"
        />
      </svg>

      {/* Zoom controls — one compact toolbar, top-right */}
      <div className="absolute top-3 right-3 z-20 flex items-center gap-0.5 border-2 border-foreground bg-background p-0.5 shadow-hard-sm">
        <Button
          aria-label="ম্যাপ ছোট করুন"
          disabled={zoomIndex === 0}
          onClick={() => setZoomIndex((i) => Math.max(0, i - 1))}
          size="icon-sm"
          type="button"
          variant="ghost"
        >
          <Minus aria-hidden />
        </Button>
        <Button
          aria-label="জুম আগের অবস্থায় ফেরান"
          disabled={zoomIndex === 1}
          onClick={() => setZoomIndex(1)}
          size="icon-sm"
          type="button"
          variant="ghost"
        >
          <RotateCcw aria-hidden />
        </Button>
        <Button
          aria-label="ম্যাপ বড় করুন"
          disabled={zoomIndex === ZOOM_STEPS.length - 1}
          onClick={() =>
            setZoomIndex((i) => Math.min(ZOOM_STEPS.length - 1, i + 1))
          }
          size="icon-sm"
          type="button"
          variant="ghost"
        >
          <Plus aria-hidden />
        </Button>
      </div>

      {/* Legend — single quiet strip, bottom-left */}
      <ul
        aria-label="ম্যাপের চিহ্নের অর্থ"
        className="absolute bottom-3 left-3 z-20 flex items-center gap-3 border-2 border-foreground bg-background/95 px-2.5 py-1.5 text-xs font-bold shadow-hard-sm"
      >
        {LEGEND.map((item) => (
          <li className="flex items-center gap-1.5" key={item.label}>
            <span
              aria-hidden
              className={cn("size-2.5 border border-foreground", item.swatch)}
            />
            {item.label}
          </li>
        ))}
      </ul>

      {/* Nodes */}
      <div
        className="h-full w-full origin-center transition-transform duration-300 ease-out motion-reduce:transition-none"
        style={{ transform: `scale(${zoom})` }}
      >
        <div className="relative h-full w-full">
          {areas.map((area) => {
            const isSelected = selectedArea?.slug === area.slug;
            const isHovered = hoveredArea?.slug === area.slug;
            const isMunicipality = area.type === "পৌরসভা";
            const isFilteredOut =
              filterType !== "all" && area.type !== filterType;
            const hasReports = area.reportCount > 0;
            const showLabel = isSelected || isHovered || isMunicipality;

            return (
              <Button
                aria-label={`${area.nameBn}: ${toBnDigits(area.reportCount)}টি অভিযোগ${isSelected ? " (নির্বাচিত)" : ""}`}
                aria-pressed={isSelected}
                className={cn(
                  // ≥44px touch target; the visible pin inside is smaller.
                  "group absolute z-10 size-11 flex-col gap-0 border-transparent bg-transparent px-0 py-0 shadow-none transition-opacity duration-200 hover:translate-x-0 hover:translate-y-0 hover:bg-transparent hover:shadow-none active:translate-x-0 active:translate-y-0",
                  isSelected && "z-30",
                  isFilteredOut && "pointer-events-none opacity-20",
                )}
                key={area.slug}
                onBlur={() => onHoverArea(null)}
                onClick={() => onSelectArea(area)}
                onFocus={() => onHoverArea(area)}
                onMouseEnter={() => onHoverArea(area)}
                onMouseLeave={() => onHoverArea(null)}
                style={{
                  left: `${area.coordinates.x}%`,
                  top: `${area.coordinates.y}%`,
                  transform: "translate(-50%, -50%)",
                }}
                tabIndex={isFilteredOut ? -1 : 0}
                type="button"
                variant="ghost"
              >
                {isSelected && (
                  <span
                    aria-hidden
                    className="absolute size-9 rounded-full bg-primary/40 motion-safe:animate-ping"
                  />
                )}
                <span
                  className={cn(
                    "relative grid place-items-center border-2 font-mono font-black transition-transform duration-200",
                    isMunicipality
                      ? "size-9 border-foreground bg-primary text-xs text-primary-foreground shadow-hard-sm"
                      : hasReports
                        ? "size-7 border-foreground bg-foreground text-xs text-background shadow-hard-sm"
                        : "size-6 border-foreground/50 bg-background text-[10px] text-muted-foreground",
                    (isSelected || isHovered) && "scale-110",
                    isSelected &&
                      "border-foreground bg-primary text-primary-foreground shadow-hard",
                  )}
                >
                  {hasReports ? toBnDigits(area.reportCount) : "০"}
                </span>
                <span
                  className={cn(
                    "pointer-events-none absolute top-full left-1/2 mt-0.5 -translate-x-1/2 border px-1.5 py-px text-xs font-bold whitespace-nowrap",
                    showLabel ? "block" : "hidden sm:block",
                    isSelected
                      ? "border-foreground bg-foreground text-background shadow-hard-sm"
                      : "border-border bg-background/95 text-foreground",
                  )}
                >
                  {area.nameBn}
                </span>
              </Button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
