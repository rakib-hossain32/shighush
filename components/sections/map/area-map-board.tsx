"use client";

import * as React from "react";
import {
  ArrowRight,
  Coins,
  Layers,
  MapPinned,
  Search,
  ShieldCheck,
  TrendingUp,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  formatBnCurrency,
  toBnDigits,
} from "@/lib/format";
import { cn } from "@/lib/utils";
import type { PublicReport } from "@/services/_shared/types";
import { buildTerritoryAnalytics, type AreaStats } from "@/services/map/map.service";
import { InteractiveShibcharMap } from "./interactive-shibchar-map";
import { AreaDossierPanel } from "./area-dossier-panel";
import { AreaMapMobileSheet } from "./area-map-mobile-sheet";

interface AreaMapBoardProps {
  initialReports?: PublicReport[];
}

export function AreaMapBoard({ initialReports = [] }: AreaMapBoardProps) {
  const analytics = React.useMemo(
    () => buildTerritoryAnalytics(initialReports),
    [initialReports]
  );

  const [searchQuery, setSearchQuery] = React.useState("");
  const [filterType, setFilterType] = React.useState<"all" | "পৌরসভা" | "ইউনিয়ন">("all");
  const [sortBy, setSortBy] = React.useState<"reports" | "verified" | "name">("reports");

  // Select Shibchar Municipality by default or top hotspot
  const defaultArea =
    analytics.topHotspot ||
    analytics.areas.find((a) => a.slug === "shibchar-municipality") ||
    analytics.areas[0];

  const [selectedArea, setSelectedArea] = React.useState<AreaStats | null>(defaultArea);
  const [hoveredArea, setHoveredArea] = React.useState<AreaStats | null>(null);
  const [isMobileSheetOpen, setIsMobileSheetOpen] = React.useState(false);

  // Filtered and sorted area list
  const filteredAreas = React.useMemo(() => {
    return analytics.areas
      .filter((area) => {
        if (filterType !== "all" && area.type !== filterType) return false;
        if (searchQuery.trim()) {
          const q = searchQuery.toLowerCase().trim();
          return (
            area.nameBn.toLowerCase().includes(q) ||
            area.slug.toLowerCase().includes(q)
          );
        }
        return true;
      })
      .sort((a, b) => {
        if (sortBy === "reports") return b.reportCount - a.reportCount;
        if (sortBy === "verified") return b.verifiedRate - a.verifiedRate;
        return a.nameBn.localeCompare(b.nameBn, "bn");
      });
  }, [analytics.areas, filterType, searchQuery, sortBy]);

  const handleSelectArea = (area: AreaStats) => {
    setSelectedArea(area);
    if (typeof window !== "undefined" && window.innerWidth < 1024) {
      setIsMobileSheetOpen(true);
    }
  };

  return (
    <div className="space-y-6">
      {/* 1. Top Civic Overview Metrics Ribbon */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <div className="border-2 border-foreground bg-card p-3.5 sm:p-4 shadow-hard space-y-1">
          <div className="flex items-center gap-1.5 text-xs text-muted-foreground font-bold">
            <MapPinned className="size-3.5 text-primary shrink-0" />
            <span>কাভার্ড এলাকা</span>
          </div>
          <div className="text-xl sm:text-2xl font-black text-foreground font-mono">
            {toBnDigits(analytics.areas.length)}টি
          </div>
          <span className="text-xs text-muted-foreground block">
            ১টি পৌরসভা ও ১৮টি ইউনিয়ন
          </span>
        </div>

        <div className="border-2 border-foreground bg-card p-3.5 sm:p-4 shadow-hard space-y-1">
          <div className="flex items-center gap-1.5 text-xs text-muted-foreground font-bold">
            <TrendingUp className="size-3.5 text-primary shrink-0" />
            <span>মোট নথিভুক্ত অভিযোগ</span>
          </div>
          <div className="text-xl sm:text-2xl font-black text-foreground font-mono">
            {toBnDigits(analytics.totalReports)}টি
          </div>
          <span className="text-xs text-muted-foreground block">
            নাগরিক যাচাইকৃত রেকর্ড
          </span>
        </div>

        <div className="border-2 border-foreground bg-card p-3.5 sm:p-4 shadow-hard space-y-1">
          <div className="flex items-center gap-1.5 text-xs text-muted-foreground font-bold">
            <Coins className="size-3.5 text-primary shrink-0" />
            <span>চিহ্নিত আর্থিক স্কেল</span>
          </div>
          <div className="text-xl sm:text-2xl font-black text-foreground font-mono">
            {analytics.totalMoney > 0 ? formatBnCurrency(analytics.totalMoney) : "—"}
          </div>
          <span className="text-xs text-muted-foreground block">
            রিপোর্টকৃত আর্থিক অনিয়ম
          </span>
        </div>

        <div className="border-2 border-foreground bg-card p-3.5 sm:p-4 shadow-hard space-y-1">
          <div className="flex items-center gap-1.5 text-xs text-muted-foreground font-bold">
            <ShieldCheck className="size-3.5 text-success shrink-0" />
            <span>গড় প্রমাণ ও জবাবদিহিতা</span>
          </div>
          <div className="text-xl sm:text-2xl font-black text-foreground font-mono">
            {toBnDigits(analytics.averageVerifiedRate)}%
          </div>
          <span className="text-xs text-muted-foreground block">
            {toBnDigits(analytics.totalVerified)}টি যাচাইকৃত নথি
          </span>
        </div>
      </div>

      {/* 2. Search, Filter & Quick Sort Strip */}
      <div className="border-2 border-foreground bg-card p-3 sm:p-4 shadow-hard space-y-3">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          {/* Search Field */}
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
            <Input
              type="text"
              placeholder="ইউনিয়ন বা পৌরসভার নাম দিয়ে খুঁজুন..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="h-9.5 pl-9 border-2 border-foreground bg-background text-xs font-medium shadow-hard-sm placeholder:text-muted-foreground"
            />
          </div>

          {/* Sort (state existed without any control) */}
          <label className="flex items-center gap-2 text-xs font-bold">
            সাজান
            <select
              aria-label="এলাকা সাজানোর ক্রম"
              className="min-h-11 border-2 border-foreground bg-background px-2 text-xs font-bold"
              onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
              value={sortBy}
            >
              <option value="reports">অভিযোগের সংখ্যা</option>
              <option value="verified">যাচাইয়ের হার</option>
              <option value="name">নামের ক্রম</option>
            </select>
          </label>

          {/* Filter Chips */}
          <div className="flex flex-wrap items-center gap-2" role="group" aria-label="এলাকার ধরন">
            <Button
              variant={filterType === "all" ? "default" : "outline"}
              size="sm"
              onClick={() => setFilterType("all")}
              className={cn(
                "h-8 border-2 border-foreground text-xs font-bold cursor-pointer",
                filterType === "all"
                  ? "bg-primary text-primary-foreground shadow-hard-sm"
                  : "bg-background text-foreground hover:bg-muted"
              )}
            >
              সব এলাকা ({toBnDigits(analytics.areas.length)})
            </Button>
            <Button
              variant={filterType === "পৌরসভা" ? "default" : "outline"}
              size="sm"
              onClick={() => setFilterType("পৌরসভা")}
              className={cn(
                "h-8 border-2 border-foreground text-xs font-bold cursor-pointer",
                filterType === "পৌরসভা"
                  ? "bg-primary text-primary-foreground shadow-hard-sm"
                  : "bg-background text-foreground hover:bg-muted"
              )}
            >
              পৌরসভা (১)
            </Button>
            <Button
              variant={filterType === "ইউনিয়ন" ? "default" : "outline"}
              size="sm"
              onClick={() => setFilterType("ইউনিয়ন")}
              className={cn(
                "h-8 border-2 border-foreground text-xs font-bold cursor-pointer",
                filterType === "ইউনিয়ন"
                  ? "bg-primary text-primary-foreground shadow-hard-sm"
                  : "bg-background text-foreground hover:bg-muted"
              )}
            >
              ইউনিয়ন (১৮)
            </Button>
          </div>
        </div>
      </div>

      {/* 3. Main Geospatial Dossier Board (Desktop Split Screen, Mobile Stacked) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Left Side: Interactive Vector Map (7 Cols) */}
        <div className="lg:col-span-7 space-y-3">
          <InteractiveShibcharMap
            areas={filteredAreas}
            selectedArea={selectedArea}
            onSelectArea={handleSelectArea}
            hoveredArea={hoveredArea}
            onHoverArea={setHoveredArea}
            filterType={filterType}
          />

          {/* Mobile Quick Action Strip when an area is tapped */}
          <div className="lg:hidden">
            {selectedArea && (
              <div className="border-2 border-foreground bg-card p-3 shadow-hard-sm flex items-center justify-between gap-2">
                <div>
                  <span className="text-xs text-muted-foreground block font-bold">
                    নির্বাচিত এলাকা:
                  </span>
                  <span className="font-heading font-black text-sm text-foreground">
                    {selectedArea.nameBn} ({toBnDigits(selectedArea.reportCount)}টি অভিযোগ)
                  </span>
                </div>
                <Button
                  size="sm"
                  onClick={() => setIsMobileSheetOpen(true)}
                  className="border-2 border-foreground bg-primary text-primary-foreground font-bold text-xs shadow-hard-sm hover:translate-x-0.5 hover:translate-y-0.5 hover:shadow-none transition-all cursor-pointer"
                >
                  <span>ডসিয়ার খুলুন</span>
                  <ArrowRight className="size-3 ml-1" />
                </Button>
              </div>
            )}
          </div>
        </div>

        {/* Right Side: Area Dossier Panel (5 Cols - Desktop Only) */}
        <div className="hidden lg:block lg:col-span-5 h-[620px]">
          <AreaDossierPanel area={selectedArea} />
        </div>
      </div>

      {/* 4. Quick Area Direct Selector Grid (All 19 Areas) */}
      <div className="border-2 border-foreground bg-card p-4 shadow-hard space-y-3">
        <div className="flex items-center justify-between border-b border-border pb-2">
          <div className="flex items-center gap-2 font-bold text-xs text-foreground">
            <Layers className="size-3.5 text-primary" />
            <span>সকল ইউনিয়ন ও পৌরসভার তালিকা</span>
          </div>
          <span className="text-[13px] text-muted-foreground font-mono">
            মোট {toBnDigits(filteredAreas.length)}টি এলাকা
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-2">
          {filteredAreas.map((area) => {
            const isSelected = selectedArea?.slug === area.slug;
            return (
              <button
                key={area.slug}
                onClick={() => handleSelectArea(area)}
                className={cn(
                  "p-2 text-left border-2 text-xs transition-all cursor-pointer flex flex-col justify-between gap-1",
                  isSelected
                    ? "border-foreground bg-primary text-primary-foreground font-bold shadow-hard-sm"
                    : "border-border bg-background hover:border-foreground hover:bg-muted/30 text-foreground"
                )}
              >
                <span className="truncate font-semibold text-[13px]">
                  {area.nameBn}
                </span>
                <div className="flex items-center justify-between text-xs text-muted-foreground font-mono">
                  <span>{area.type}</span>
                  <span className={cn("font-bold", area.reportCount > 0 && "text-foreground")}>
                    {toBnDigits(area.reportCount)}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* 5. Mobile Drawer Bottom Sheet */}
      <AreaMapMobileSheet
        area={selectedArea}
        isOpen={isMobileSheetOpen}
        onOpenChange={setIsMobileSheetOpen}
      />
    </div>
  );
}
