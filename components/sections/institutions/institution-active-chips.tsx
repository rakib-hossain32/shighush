"use client";

import Link from "next/link";
import { FilterX, MapPin, Search, Shapes, X } from "lucide-react";
import { useRouter } from "next/navigation";

import { Badge } from "@/components/ui/badge";
import { AREAS } from "@/lib/domain/geo";
import { INSTITUTION_DIRECTORY_GROUPS } from "./institution-directory-groups";

type Props = {
  search?: string;
  group?: string;
  area?: readonly string[];
};

export function InstitutionActiveChips({ search, group, area }: Props) {
  const router = useRouter();
  const selectedArea = area?.[0];

  const groupLabel = INSTITUTION_DIRECTORY_GROUPS.find(
    (g) => g.value === group,
  )?.label;
  const areaLabel = AREAS.find((a) => a.slug === selectedArea)?.nameBn;

  const hasActiveFilters = Boolean(search || group || selectedArea);
  if (!hasActiveFilters) return null;

  function removeFilter(key: "search" | "group" | "area") {
    const params = new URLSearchParams(window.location.search);
    params.delete(key);
    params.delete("page");
    router.push(`/institutions${params.size ? `?${params}` : ""}`);
  }

  return (
    <div className="flex flex-wrap items-center gap-2 pt-1">
      <span className="text-[11px] font-bold text-muted-foreground">
        সক্রিয় ফিল্টার:
      </span>

      {search && (
        <Badge
          variant="outline"
          className="rounded-none border border-foreground bg-background px-2 py-1 text-xs font-bold text-foreground shadow-[1px_1px_0_var(--foreground)]"
        >
          <Search className="size-3 text-primary mr-1" />
          <span>“{search}”</span>
          <button
            type="button"
            onClick={() => removeFilter("search")}
            className="ml-1.5 text-muted-foreground hover:text-foreground cursor-pointer"
            aria-label="অনুসন্ধান ফিল্টার মুছুন"
          >
            <X className="size-3" />
          </button>
        </Badge>
      )}

      {group && groupLabel && (
        <Badge
          variant="outline"
          className="rounded-none border border-foreground bg-background px-2 py-1 text-xs font-bold text-foreground shadow-[1px_1px_0_var(--foreground)]"
        >
          <Shapes className="size-3 text-primary mr-1" />
          <span>ধরন: {groupLabel}</span>
          <button
            type="button"
            onClick={() => removeFilter("group")}
            className="ml-1.5 text-muted-foreground hover:text-foreground cursor-pointer"
            aria-label="ধরন ফিল্টার মুছুন"
          >
            <X className="size-3" />
          </button>
        </Badge>
      )}

      {selectedArea && areaLabel && (
        <Badge
          variant="outline"
          className="rounded-none border border-foreground bg-background px-2 py-1 text-xs font-bold text-foreground shadow-[1px_1px_0_var(--foreground)]"
        >
          <MapPin className="size-3 text-primary mr-1" />
          <span>এলাকা: {areaLabel}</span>
          <button
            type="button"
            onClick={() => removeFilter("area")}
            className="ml-1.5 text-muted-foreground hover:text-foreground cursor-pointer"
            aria-label="এলাকা ফিল্টার মুছুন"
          >
            <X className="size-3" />
          </button>
        </Badge>
      )}

      <Link
        href="/institutions"
        className="inline-flex items-center gap-1 text-[11px] font-bold text-primary hover:underline ml-1"
      >
        <FilterX className="size-3" />
        <span>সব মুছুন</span>
      </Link>
    </div>
  );
}
