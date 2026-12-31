"use client";

import * as React from "react";
import { Compass, Layers, MapPin, ZoomIn, ZoomOut, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { toBnDigits } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { AreaStats } from "@/services/map/map.service";

interface InteractiveShibcharMapProps {
  areas: AreaStats[];
  selectedArea: AreaStats | null;
  onSelectArea: (area: AreaStats) => void;
  hoveredArea: AreaStats | null;
  onHoverArea: (area: AreaStats | null) => void;
  filterType: "all" | "পৌরসভা" | "ইউনিয়ন";
}

export function InteractiveShibcharMap({
  areas,
  selectedArea,
  onSelectArea,
  hoveredArea,
  onHoverArea,
  filterType,
}: InteractiveShibcharMapProps) {
  const [zoomLevel, setZoomLevel] = React.useState(1);

  const handleZoomIn = () => setZoomLevel((prev) => Math.min(prev + 0.25, 2));
  const handleZoomOut = () => setZoomLevel((prev) => Math.max(prev - 0.25, 0.75));
  const handleResetZoom = () => setZoomLevel(1);

  // Maximum report count for relative sizing
  const maxReports = Math.max(...areas.map((a) => a.reportCount), 1);

  return (
    <div className="relative w-full h-[460px] sm:h-[580px] lg:h-[620px] border-2 border-foreground bg-[#FBF9F4] dark:bg-[#121417] overflow-hidden select-none shadow-hard">
      {/* Map Backdrop Grid & River Geography Indicator */}
      <div
        className="absolute inset-0 opacity-20 pointer-events-none"
        style={{
          backgroundImage: `radial-gradient(var(--foreground) 1px, transparent 1px)`,
          backgroundSize: "24px 24px",
        }}
      />

      {/* Stylized River Corridor (Padma River on North-East) */}
      <svg
        className="absolute inset-0 w-full h-full pointer-events-none opacity-40 dark:opacity-20"
        viewBox="0 0 100 100"
        preserveAspectRatio="none"
      >
        <path
          d="M 10,0 Q 30,10 60,8 T 100,2 L 100,0 Z"
          fill="currentColor"
          className="text-info/30"
        />
        <path
          d="M 0,15 Q 40,8 85,2"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeDasharray="2,2"
          className="text-info/40"
        />
        {/* Express Highway Corridor Line */}
        <path
          d="M 20,100 L 50,45 L 75,0"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.2"
          strokeDasharray="3,3"
          className="text-primary/70"
        />
      </svg>

      {/* Floating Map Controls & Badges */}
      <div className="absolute top-3 left-3 z-20 flex flex-col gap-2">
        <div className="flex items-center gap-1.5 border border-foreground bg-background/95 px-2.5 py-1 text-[13px] font-bold text-foreground shadow-hard-sm">
          <Layers className="size-3 text-primary" />
          <span>টেরিটরি ভিউ (১৯টি প্রশাসনিক অঞ্চল)</span>
        </div>
        <div className="hidden sm:inline-flex items-center gap-1 border border-border bg-muted/90 px-2 py-0.5 text-xs text-muted-foreground">
          <Compass className="size-3 text-primary" />
          <span>উত্তর-পূর্বে পদ্মা নদী ও এক্সপ্রেসওয়ে</span>
        </div>
      </div>

      {/* Zoom / Pan Action Bar */}
      <div className="absolute top-3 right-3 z-20 flex items-center gap-1 bg-background border-2 border-foreground p-1 shadow-hard-sm">
        <Button
          variant="ghost"
          size="icon"
          onClick={handleZoomIn}
          className="size-7 hover:bg-muted text-foreground cursor-pointer"
          title="Zoom In"
        >
          <ZoomIn className="size-3.5" />
        </Button>
        <Button
          variant="ghost"
          size="icon"
          onClick={handleZoomOut}
          className="size-7 hover:bg-muted text-foreground cursor-pointer"
          title="Zoom Out"
        >
          <ZoomOut className="size-3.5" />
        </Button>
        <Button
          variant="ghost"
          size="icon"
          onClick={handleResetZoom}
          className="size-7 hover:bg-muted text-foreground cursor-pointer"
          title="Reset"
        >
          <RotateCcw className="size-3.5" />
        </Button>
      </div>

      {/* Legend Ribbon at Bottom Left */}
      <div className="absolute bottom-3 left-3 z-20 bg-background/95 border-2 border-foreground p-2 text-xs font-bold shadow-hard-sm space-y-1">
        <div className="text-muted-foreground text-xs uppercase tracking-wider">ঘনত্ব নির্দেশক:</div>
        <div className="flex items-center gap-3">
          <span className="flex items-center gap-1">
            <span className="size-2.5 border border-foreground bg-primary" />
            <span>পৌরসভা</span>
          </span>
          <span className="flex items-center gap-1">
            <span className="size-2.5 border border-foreground bg-foreground text-background" />
            <span>সক্রিয় অভিযোগ</span>
          </span>
          <span className="flex items-center gap-1">
            <span className="size-2.5 border border-foreground/50 bg-muted" />
            <span>০ অভিযোগ</span>
          </span>
        </div>
      </div>

      {/* Main Vector / Node Territory Map Container with Zoom Transform */}
      <div
        className="w-full h-full transition-transform duration-300 ease-out origin-center"
        style={{ transform: `scale(${zoomLevel})` }}
      >
        <div className="relative w-full h-full">
          {/* Territory Hotspot Nodes */}
          {areas.map((area) => {
            const isSelected = selectedArea?.slug === area.slug;
            const isHovered = hoveredArea?.slug === area.slug;
            const isMunicipality = area.type === "পৌরসভা";
            const isFilteredOut = filterType !== "all" && area.type !== filterType;

            const hasReports = area.reportCount > 0;
            const intensityRatio = maxReports > 0 ? area.reportCount / maxReports : 0;

            return (
              <button
                aria-label={`${area.nameBn}: ${toBnDigits(area.reportCount)}টি অভিযোগ${isSelected ? " (নির্বাচিত)" : ""}`}
                aria-pressed={isSelected}
                key={area.slug}
                onBlur={() => onHoverArea(null)}
                onClick={() => onSelectArea(area)}
                onFocus={() => onHoverArea(area)}
                onMouseEnter={() => onHoverArea(area)}
                onMouseLeave={() => onHoverArea(null)}
                tabIndex={isFilteredOut ? -1 : 0}
                type="button"
                style={{
                  left: `${area.coordinates.x}%`,
                  top: `${area.coordinates.y}%`,
                  transform: "translate(-50%, -50%)",
                }}
                className={cn(
                  "absolute z-10 cursor-pointer transition-all duration-200 group flex flex-col items-center",
                  isFilteredOut && "pointer-events-none scale-75 opacity-25"
                )}
              >
                {/* Hotspot Pulse Ring for High-Density Hotspots */}
                {hasReports && (
                  <span
                    className={cn(
                      "absolute rounded-full pointer-events-none animate-ping opacity-30",
                      isMunicipality ? "bg-primary" : "bg-destructive"
                    )}
                    style={{
                      width: `${24 + intensityRatio * 20}px`,
                      height: `${24 + intensityRatio * 20}px`,
                      animationDuration: "3s",
                    }}
                  />
                )}

                {/* Main Node Pin/Button */}
                <div
                  className={cn(
                    "relative flex items-center justify-center border-2 transition-all",
                    isMunicipality
                      ? "size-8 sm:size-9 border-foreground bg-primary text-primary-foreground shadow-hard-sm"
                      : hasReports
                        ? "size-6 sm:size-7 border-foreground bg-foreground text-background shadow-hard-sm"
                        : "size-5 sm:size-6 border-foreground/60 bg-background text-foreground/80 shadow-hard-sm",
                    isSelected && "ring-2 ring-primary ring-offset-2 scale-110 z-30 shadow-hard bg-primary text-primary-foreground",
                    isHovered && !isSelected && "scale-110 z-20"
                  )}
                >
                  {isMunicipality ? (
                    <MapPin className="size-4" />
                  ) : (
                    <span className="text-xs font-black font-mono">
                      {hasReports ? toBnDigits(area.reportCount) : "•"}
                    </span>
                  )}
                </div>

                {/* Area Title Tag */}
                <div
                  className={cn(
                    "mt-1 px-1.5 py-0.5 text-xs sm:text-[13px] font-bold border whitespace-nowrap transition-all shadow-sm",
                    isSelected
                      ? "border-foreground bg-foreground text-background font-black shadow-hard-sm"
                      : isMunicipality
                        ? "border-foreground bg-primary text-primary-foreground font-black"
                        : "border-border bg-background/95 text-foreground group-hover:border-foreground group-hover:bg-primary/20"
                  )}
                >
                  <span>{area.nameBn}</span>
                  {hasReports && (
                    <span className="ml-1 text-xs opacity-75 font-mono">
                      ({toBnDigits(area.reportCount)})
                    </span>
                  )}
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
