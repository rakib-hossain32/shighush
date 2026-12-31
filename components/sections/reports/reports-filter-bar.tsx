"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowUpDown,
  ChevronDown,
  MapPin,
  RotateCcw,
  Search,
  ShieldCheck,
  Tag,
  X,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
} from "@/components/ui/select";
import { REPORT_SORTS, REPORT_SORT_META } from "@/lib/domain/enums";
import type { ReportFilterInput } from "@/lib/domain/schemas";
import { toBnDigits } from "@/lib/format";
import { cn } from "@/lib/utils";
import { ReportsMobileSheet } from "@/components/sections/reports/reports-mobile-sheet";
import {
  ReportsFilterGroup,
  type ReportFilterGroupName,
} from "@/components/sections/reports/reports-filter-fields";
import { SearchInput } from "@/components/sections/shared/section-primitives";

type Props = {
  filters: ReportFilterInput;
};

const POPOVERS: Array<{
  name: ReportFilterGroupName;
  label: string;
  icon: typeof Tag;
}> = [
  { name: "category", label: "অভিযোগের ধরন", icon: Tag },
  { name: "verificationLevel", label: "যাচাইয়ের স্তর", icon: ShieldCheck },
  { name: "area", label: "এলাকা / ইউনিয়ন", icon: MapPin },
];

export function ReportsFilterBar({ filters }: Props) {
  const router = useRouter();
  const [searchValue, setSearchValue] = useState(filters.search ?? "");

  const currentSort =
    (filters.sort as keyof typeof REPORT_SORT_META) || "newest";
  const currentSortLabel = REPORT_SORT_META[currentSort]?.label || "নতুন আগে";

  const selection: Record<ReportFilterGroupName, string[]> = {
    category: filters.category || [],
    verificationLevel: filters.verificationLevel || [],
    area: filters.area || [],
  };

  // Navigation helper that updates query string
  const updateQuery = (
    changes: Partial<Record<string, string | string[] | undefined>>,
  ) => {
    const params = new URLSearchParams();

    const searchVal =
      "search" in changes ? (changes.search as string) : filters.search;
    if (searchVal) params.set("search", searchVal);

    const instVal =
      "institution" in changes
        ? (changes.institution as string)
        : filters.institution;
    if (instVal) params.set("institution", instVal);

    const sortVal =
      "sort" in changes ? (changes.sort as string) : filters.sort;
    if (sortVal && sortVal !== "newest") params.set("sort", sortVal);

    for (const group of POPOVERS) {
      const values =
        group.name in changes
          ? (changes[group.name] as string[])
          : selection[group.name];
      values?.forEach((value) => params.append(group.name, value));
    }

    const qs = params.toString();
    router.push(qs ? `/reports?${qs}` : "/reports");
  };

  const toggleGroupValue = (group: ReportFilterGroupName, value: string) => {
    const current = selection[group];
    const next = current.includes(value)
      ? current.filter((item) => item !== value)
      : [...current, value];
    updateQuery({ [group]: next });
  };

  const activeFiltersCount =
    selection.category.length +
    selection.verificationLevel.length +
    selection.area.length +
    (filters.institution ? 1 : 0) +
    (filters.search ? 1 : 0);

  return (
    <div className="w-full">
      {/* Search and action bar — one row across mobile & desktop. Every
          control is the shared shadcn primitive at its default size, so
          search, filter triggers and sort share one height/style. */}
      <div className="flex items-center gap-2">
        <form
          className="relative min-w-0 flex-1"
          onSubmit={(event) => {
            event.preventDefault();
            updateQuery({ search: searchValue || undefined });
          }}
          role="search"
        >
          <Search
            aria-hidden="true"
            className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
          />
          <SearchInput
            aria-label="রিপোর্ট খুঁজুন"
            className="pl-9 pr-12"
            onChange={(event) => setSearchValue(event.target.value)}
            placeholder="শিরোনাম, প্রতিষ্ঠান বা কিওয়ার্ড দিয়ে খুঁজুন..."
            value={searchValue}
          />
          {searchValue && (
            <Button
              aria-label="অনুসন্ধান মুছুন"
              className="absolute right-0.5 top-1/2 size-10 -translate-y-1/2"
              onClick={() => {
                setSearchValue("");
                updateQuery({ search: undefined });
              }}
              size="icon-sm"
              title="অনুসন্ধান মুছুন"
              type="button"
              variant="ghost"
            >
              <X aria-hidden="true" />
            </Button>
          )}
        </form>

        {/* Mobile & tablet drawer trigger (below lg the popovers would crush the search field) */}
        <div className="shrink-0 lg:hidden">
          <ReportsMobileSheet filters={filters} />
        </div>

        {/* Desktop popover filters — same shared groups as the sheet */}
        <div className="hidden shrink-0 flex-wrap items-center gap-2 lg:flex">
          {POPOVERS.map(({ name, label, icon: Icon }) => {
            const selected = selection[name];
            return (
              <Popover key={name}>
                <PopoverTrigger
                  render={
                    <Button
                      className={cn(selected.length > 0 && "bg-primary/15")}
                      type="button"
                      variant="outline"
                    />
                  }
                >
                  <Icon aria-hidden="true" className="text-primary" />
                  <span>{label}</span>
                  {selected.length > 0 && (
                    <Badge className="px-1.5">
                      {toBnDigits(selected.length)}
                    </Badge>
                  )}
                  <ChevronDown
                    aria-hidden="true"
                    className="text-muted-foreground"
                  />
                </PopoverTrigger>
                <PopoverContent align="start" className="w-[min(20rem,calc(100vw-2rem))] p-4">
                  <ReportsFilterGroup
                    idPrefix="bar"
                    legendVariant="popover"
                    name={name}
                    onClearGroup={(group) => updateQuery({ [group]: [] })}
                    onToggle={toggleGroupValue}
                    selected={selected}
                  />
                </PopoverContent>
              </Popover>
            );
          })}

          {/* Sort */}
          <div className="w-44">
            <Select
              onValueChange={(value) =>
                updateQuery({ sort: value || "newest" })
              }
              value={currentSort}
            >
              <SelectTrigger
                aria-label="সাজানোর ক্রম"
                className="w-full"
              >
                <span className="flex items-center gap-1.5 truncate">
                  <ArrowUpDown
                    aria-hidden="true"
                    className="size-4 shrink-0 text-primary"
                  />
                  <span className="truncate">{currentSortLabel}</span>
                </span>
              </SelectTrigger>
              <SelectContent>
                {REPORT_SORTS.map((value) => (
                  <SelectItem key={value} value={value}>
                    {REPORT_SORT_META[value].label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {activeFiltersCount > 0 && (
            <Button
              className="text-destructive hover:text-destructive"
              onClick={() => {
                setSearchValue("");
                router.push(
                  filters.sort && filters.sort !== "newest"
                    ? `/reports?sort=${filters.sort}`
                    : "/reports",
                );
              }}
              title="সব ফিল্টার মুছে ফেলুন"
              type="button"
              variant="outline"
            >
              <RotateCcw aria-hidden="true" />
              <span>রিসেট</span>
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
