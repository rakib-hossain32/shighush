"use client";

import * as React from "react";
import dynamic from "next/dynamic";
import { ArrowRight, Search, SearchX, X } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { formatBnCurrency, toBnDigits } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { AreaStatistics } from "@/services";
import { buildMapAnalytics, type MapAreaStats } from "./area-stats";
import { AreaDossierPanel } from "./area-dossier-panel";
import { AreaMapMobileSheet } from "./area-map-mobile-sheet";
import { mapCanvasClass, mapEyebrowClass, mapPanelClass } from "./map-styles";

/**
 * The map canvas is the heaviest part of the page; load it lazily behind a
 * skeleton of exactly the same height so first paint is the summary +
 * toolbar and nothing shifts when the map arrives.
 */
const InteractiveShibcharMap = dynamic(
  () =>
    import("./interactive-shibchar-map").then(
      (mod) => mod.InteractiveShibcharMap,
    ),
  {
    loading: () => (
      <Skeleton
        aria-label="ম্যাপ লোড হচ্ছে"
        className={cn("w-full border-2 border-foreground", mapCanvasClass)}
      />
    ),
  },
);

interface AreaMapBoardProps {
  /** Server-side per-area aggregate (GET /statistics/areas) — never a
      client-side count over a capped report list. */
  statistics: AreaStatistics;
  /** Shareable selection from `?area=<slug>`, validated by the page. */
  initialAreaSlug?: string;
}

const SORT_OPTIONS = [
  { value: "reports", label: "অভিযোগের সংখ্যা" },
  { value: "verified", label: "যাচাইয়ের হার" },
  { value: "name", label: "নামের ক্রম" },
] as const;
type SortBy = (typeof SORT_OPTIONS)[number]["value"];

type AreaTypeFilter = "all" | "পৌরসভা" | "ইউনিয়ন";

export function AreaMapBoard({ statistics, initialAreaSlug }: AreaMapBoardProps) {
  const analytics = React.useMemo(
    () => buildMapAnalytics(statistics),
    [statistics],
  );

  const [searchQuery, setSearchQuery] = React.useState("");
  const [filterType, setFilterType] = React.useState<AreaTypeFilter>("all");
  const [sortBy, setSortBy] = React.useState<SortBy>("reports");
  const [selectedSlug, setSelectedSlug] = React.useState<string | null>(
    () =>
      analytics.areas.find((a) => a.slug === initialAreaSlug)?.slug ??
      analytics.topHotspot?.slug ??
      analytics.areas.find((a) => a.slug === "shibchar-municipality")?.slug ??
      analytics.areas[0]?.slug ??
      null,
  );
  const [hoveredArea, setHoveredArea] = React.useState<MapAreaStats | null>(
    null,
  );
  const [isSheetOpen, setIsSheetOpen] = React.useState(false);

  const selectedArea =
    analytics.areas.find((a) => a.slug === selectedSlug) ?? null;

  const filteredAreas = React.useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return analytics.areas
      .filter((area) => {
        if (filterType !== "all" && area.type !== filterType) return false;
        if (!query) return true;
        return (
          area.nameBn.toLowerCase().includes(query) ||
          area.slug.toLowerCase().includes(query)
        );
      })
      .sort((a, b) => {
        if (sortBy === "reports") return b.reportCount - a.reportCount;
        if (sortBy === "verified")
          return (b.verifiedRate ?? -1) - (a.verifiedRate ?? -1);
        return a.nameBn.localeCompare(b.nameBn, "bn");
      });
  }, [analytics.areas, filterType, searchQuery, sortBy]);

  const isFiltering = searchQuery.trim() !== "" || filterType !== "all";

  const handleSelectArea = (area: MapAreaStats) => {
    setSelectedSlug(area.slug);
    // Shareable state without a navigation/rerender.
    if (typeof window !== "undefined") {
      const url = new URL(window.location.href);
      url.searchParams.set("area", area.slug);
      window.history.replaceState(null, "", url);
    }
    // Below lg the dossier lives in a bottom sheet; on desktop/tablet-wide
    // it is already visible beside the map, so selecting just updates it.
    if (typeof window !== "undefined" && window.innerWidth < 1024) {
      setIsSheetOpen(true);
    }
  };

  const clearFilters = () => {
    setSearchQuery("");
    setFilterType("all");
  };

  const summary = [
    {
      label: "মোট অভিযোগ",
      value: `${toBnDigits(analytics.totalReports)}টি`,
      hint: "সব সময়ের প্রকাশিত নথি",
    },
    {
      label: "রিপোর্ট আছে এমন এলাকা",
      value: `${toBnDigits(analytics.areasWithReports)}/${toBnDigits(analytics.areas.length)}টি`,
      hint: "১ পৌরসভা · ১৮ ইউনিয়ন",
    },
    analytics.averageVerifiedRate !== null
      ? {
          label: "যাচাইকৃত হার",
          value: `${toBnDigits(analytics.averageVerifiedRate)}%`,
          hint: `${toBnDigits(analytics.totalVerified ?? 0)}টি যাচাইকৃত`,
        }
      : {
          label: "সর্বাধিক রিপোর্টের এলাকা",
          value: analytics.topHotspot
            ? analytics.topHotspot.nameBn
            : analytics.tiedTopCount > 1
              ? "একাধিক এলাকা সমান"
              : "—",
          hint: analytics.topHotspot
            ? `${toBnDigits(analytics.topHotspot.reportCount)}টি প্রকাশিত রিপোর্ট`
            : analytics.tiedTopCount > 1
              ? `${toBnDigits(analytics.tiedTopCount)}টি এলাকায় সমান সংখ্যা`
              : "এখনো কোনো প্রকাশিত রিপোর্ট নেই",
        },
    analytics.totalMoney !== null && analytics.totalMoney > 0
      ? {
          label: "উল্লিখিত অর্থ",
          value: formatBnCurrency(analytics.totalMoney),
          hint:
            statistics.moneyScope?.label ??
            "রিপোর্টে বর্ণিত অঙ্ক, প্রমাণিত নয়",
        }
      : {
          label: "এলাকা উল্লেখ নেই",
          value: `${toBnDigits(analytics.unmappedReports)}টি`,
          hint:
            analytics.unmappedReports > 0
              ? "এই রিপোর্টগুলো ম্যাপের কোনো এলাকায় বসে না"
              : "সব রিপোর্ট এলাকায় চিহ্নিত",
        },
  ];

  const typeFilters: Array<{ value: AreaTypeFilter; label: string }> = [
    { value: "all", label: `সব (${toBnDigits(analytics.areas.length)})` },
    { value: "পৌরসভা", label: "পৌরসভা (১)" },
    { value: "ইউনিয়ন", label: "ইউনিয়ন (১৮)" },
  ];

  return (
    <div className="space-y-5 sm:space-y-6">
      {/* Summary — one quiet strip, not four competing cards */}
      <dl
        className={cn(
          mapPanelClass,
          "grid grid-cols-2 divide-x divide-border lg:grid-cols-4",
        )}
      >
        {summary.map((item, index) => (
          <div
            className={cn(
              "px-4 py-3.5 sm:px-5",
              index >= 2 && "border-t border-border lg:border-t-0",
              index === 2 && "border-l-0 lg:border-l",
            )}
            key={item.label}
          >
            <dt className={mapEyebrowClass}>{item.label}</dt>
            <dd className="mt-1 font-mono text-xl leading-none font-black text-foreground sm:text-2xl">
              {item.value}
            </dd>
            <dd className="mt-1 text-xs text-muted-foreground">{item.hint}</dd>
          </div>
        ))}
      </dl>

      {analytics.totalReports === 0 ? (
        <p className="border border-dashed border-border bg-muted/30 p-4 text-center text-sm text-muted-foreground" role="status">
          এখনো কোনো প্রকাশিত রিপোর্ট নেই বলে সব এলাকায় সংখ্যা শূন্য। প্রথম
          রিপোর্ট প্রকাশিত হলেই এই ম্যাপে দেখা যাবে।
        </p>
      ) : analytics.unmappedReports > 0 ? (
        <p className="border border-dashed border-border bg-muted/30 p-3 text-sm text-muted-foreground" role="status">
          মোট {toBnDigits(analytics.totalReports)}টি প্রকাশিত রিপোর্টের মধ্যে{" "}
          {toBnDigits(analytics.unmappedReports)}টির এলাকা চিহ্নিত নয়, তাই
          সেগুলো ম্যাপের কোনো বিন্দুতে দেখা যাচ্ছে না — মোট সংখ্যায় সেগুলো
          ধরা আছে।
        </p>
      ) : null}

      {/* Toolbar — search, type filter, sort in one row (stacks on mobile) */}
      <div
        className={cn(
          mapPanelClass,
          "flex flex-col gap-3 p-3 sm:p-4 lg:flex-row lg:items-center",
        )}
      >
        <div className="relative min-w-0 flex-1">
          <Search
            aria-hidden
            className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
          />
          <Input
            aria-label="ইউনিয়ন বা পৌরসভার নাম দিয়ে খুঁজুন"
            className="pr-10 pl-9"
            onChange={(event) => setSearchQuery(event.target.value)}
            placeholder="এলাকার নাম দিয়ে খুঁজুন…"
            type="search"
            value={searchQuery}
          />
          {searchQuery && (
            <Button
              aria-label="খোঁজ মুছে ফেলুন"
              className="absolute top-1/2 right-1 -translate-y-1/2"
              onClick={() => setSearchQuery("")}
              size="icon-sm"
              type="button"
              variant="ghost"
            >
              <X aria-hidden />
            </Button>
          )}
        </div>

        <div
          aria-label="এলাকার ধরন"
          className="flex shrink-0 items-center gap-2 overflow-x-auto pb-0.5 lg:pb-0"
          role="group"
        >
          {typeFilters.map((filter) => (
            <Button
              aria-pressed={filterType === filter.value}
              className="shrink-0"
              key={filter.value}
              onClick={() => setFilterType(filter.value)}
              size="sm"
              type="button"
              variant={filterType === filter.value ? "default" : "outline"}
            >
              {filter.label}
            </Button>
          ))}
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <Label className="text-sm font-bold" htmlFor="area-sort">
            সাজান
          </Label>
          <Select
            onValueChange={(value) => {
              if (value) setSortBy(value as SortBy);
            }}
            value={sortBy}
          >
            <SelectTrigger
              aria-label="এলাকা সাজানোর ক্রম"
              className="w-full min-w-44 sm:w-44"
              id="area-sort"
            >
              <SelectValue>
                {SORT_OPTIONS.find((o) => o.value === sortBy)?.label}
              </SelectValue>
            </SelectTrigger>
            <SelectContent>
              {SORT_OPTIONS.map((option) => (
                <SelectItem key={option.value} value={option.value}>
                  {option.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Map + dossier. Tablet: stacked with dossier below the map at
          natural height. Desktop (lg+): side by side, dossier sticky. */}
      <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-12">
        <div className="space-y-3 lg:col-span-7">
          <InteractiveShibcharMap
            areas={analytics.areas}
            searchQuery={searchQuery}
            filterType={filterType}
            hoveredArea={hoveredArea}
            onHoverArea={setHoveredArea}
            onSelectArea={handleSelectArea}
            selectedArea={selectedArea}
          />

          {/* Mobile/tablet selected-area bar — always visible, one tap to
              the full dossier sheet. */}
          {selectedArea && (
            <div
              className={cn(
                mapPanelClass,
                "flex items-center justify-between gap-3 p-3 shadow-hard-sm lg:hidden",
              )}
            >
              <div className="min-w-0">
                <span className={cn(mapEyebrowClass, "block")}>
                  নির্বাচিত এলাকা
                </span>
                <span className="block truncate font-heading text-base font-black text-foreground">
                  {selectedArea.nameBn}
                  <span className="ml-2 font-mono text-sm font-bold text-muted-foreground">
                    {toBnDigits(selectedArea.reportCount)}টি অভিযোগ
                  </span>
                </span>
              </div>
              <Button
                className="shrink-0"
                onClick={() => setIsSheetOpen(true)}
                type="button"
              >
                বিবরণ
                <ArrowRight aria-hidden />
              </Button>
            </div>
          )}
        </div>

        <div className="hidden lg:sticky lg:top-24 lg:col-span-5 lg:block lg:h-[38rem]">
          <AreaDossierPanel area={selectedArea} />
        </div>
      </div>

      {/* Ranked area list — the precise, scannable companion to the map.
          Rows are ≥48px touch targets with a share bar, so ranking reads
          at a glance on every device. */}
      <section aria-label="সকল এলাকার তালিকা" className={cn(mapPanelClass, "p-3 sm:p-4")}>
        <div className="flex flex-wrap items-baseline justify-between gap-2 px-1 pb-3">
          <h2 className="font-heading text-base font-black tracking-tight text-foreground">
            এলাকাভিত্তিক তালিকা
          </h2>
          <p className="text-xs text-muted-foreground" role="status">
            {toBnDigits(filteredAreas.length)}টি এলাকা দেখানো হচ্ছে
            {isFiltering && (
              <Button
                className="ml-2 h-auto px-1 py-0 text-xs"
                onClick={clearFilters}
                type="button"
                variant="link"
              >
                ফিল্টার মুছুন
              </Button>
            )}
          </p>
        </div>

        {filteredAreas.length === 0 ? (
          <div className="flex flex-col items-center gap-3 border border-dashed border-border px-4 py-10 text-center">
            <SearchX aria-hidden className="size-8 text-muted-foreground" />
            <p className="text-sm text-muted-foreground">
              এই খোঁজে কোনো এলাকা পাওয়া যায়নি।
            </p>
            <Button onClick={clearFilters} type="button" variant="outline">
              সব এলাকা দেখুন
            </Button>
          </div>
        ) : (
          <ul className="grid grid-cols-1 gap-2 sm:grid-cols-2 xl:grid-cols-3">
            {filteredAreas.map((area) => {
              const isSelected = selectedArea?.slug === area.slug;
              // Bar = share of all mapped reports (labelled as such),
              // rank numbers only under report-count sort, ties shared.
              const share =
                analytics.totalReports > 0
                  ? Math.round(
                      (area.reportCount / analytics.totalReports) * 100,
                    )
                  : 0;
              const rank =
                sortBy === "reports"
                  ? filteredAreas.findIndex(
                      (other) => other.reportCount === area.reportCount,
                    ) + 1
                  : null;
              return (
                <li key={area.slug}>
                  <Button
                    aria-pressed={isSelected}
                    className={cn(
                      "h-auto min-h-14 w-full flex-col items-stretch justify-center gap-1.5 px-3 py-2.5 text-left whitespace-normal",
                      !isSelected && "shadow-none hover:shadow-hard-sm",
                    )}
                    onClick={() => handleSelectArea(area)}
                    type="button"
                    variant={isSelected ? "default" : "outline"}
                  >
                    <span className="flex w-full items-center gap-2">
                      <span
                        className={cn(
                          "w-6 shrink-0 font-mono text-xs font-bold",
                          isSelected
                            ? "text-primary-foreground/80"
                            : "text-muted-foreground",
                        )}
                      >
                        {rank !== null ? toBnDigits(rank) : "·"}
                      </span>
                      <span className="min-w-0 flex-1 truncate text-sm font-bold">
                        {area.nameBn}
                      </span>
                      {area.type === "পৌরসভা" && (
                        <Badge
                          className="shrink-0"
                          variant={isSelected ? "secondary" : "outline"}
                        >
                          পৌরসভা
                        </Badge>
                      )}
                      <span className="shrink-0 font-mono text-sm font-black">
                        {toBnDigits(area.reportCount)}টি
                        {analytics.totalReports > 0 && area.reportCount > 0 && (
                          <span className="ml-1 text-xs font-bold opacity-70">
                            ({toBnDigits(share)}%)
                          </span>
                        )}
                      </span>
                    </span>
                    <Progress
                      aria-hidden
                      className={cn(
                        "w-full",
                        isSelected &&
                          "[&_[data-slot=progress-indicator]]:bg-primary-foreground",
                      )}
                      value={share}
                    />
                  </Button>
                </li>
              );
            })}
          </ul>
        )}
      </section>

      <AreaMapMobileSheet
        area={selectedArea}
        isOpen={isSheetOpen}
        onOpenChange={setIsSheetOpen}
      />
    </div>
  );
}
