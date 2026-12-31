"use client";

import { FilterX, MapPin, Search, Shapes } from "lucide-react";
import { useRouter } from "next/navigation";

import { AREAS } from "@/lib/domain/geo";
import { FilterChip } from "@/components/sections/reports/filter-chip";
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
    (item) => item.value === group,
  )?.label;
  const areaLabel = AREAS.find((item) => item.slug === selectedArea)?.nameBn;

  const hasActiveFilters = Boolean(search || group || selectedArea);
  if (!hasActiveFilters) return null;

  function removeFilter(key: "search" | "group" | "area") {
    const params = new URLSearchParams(window.location.search);
    params.delete(key);
    params.delete("page");
    router.push(`/institutions${params.size ? `?${params}` : ""}`);
  }

  return (
    <div className="flex flex-wrap items-center gap-2">
      <span className="text-sm font-bold text-muted-foreground">
        সক্রিয় ফিল্টার:
      </span>

      {search && (
        <FilterChip
          icon={<Search aria-hidden="true" className="text-primary" />}
          label={`“${search}”`}
          onRemove={() => removeFilter("search")}
          removeLabel="অনুসন্ধান ফিল্টার মুছুন"
        />
      )}
      {group && groupLabel && (
        <FilterChip
          icon={<Shapes aria-hidden="true" className="text-primary" />}
          label={`ধরন: ${groupLabel}`}
          onRemove={() => removeFilter("group")}
          removeLabel="ধরন ফিল্টার মুছুন"
        />
      )}
      {selectedArea && areaLabel && (
        <FilterChip
          icon={<MapPin aria-hidden="true" className="text-primary" />}
          label={`এলাকা: ${areaLabel}`}
          onRemove={() => removeFilter("area")}
          removeLabel="এলাকা ফিল্টার মুছুন"
        />
      )}
      <FilterChip
        clearAll
        href="/institutions"
        icon={<FilterX aria-hidden="true" />}
        label="সব মুছুন"
        removeLabel="সব ফিল্টার মুছুন"
      />
    </div>
  );
}
