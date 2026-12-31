import { FilterX } from "lucide-react";

import {
  REPORT_CATEGORY_META,
  VERIFICATION_LEVEL_META,
} from "@/lib/domain/enums";
import { areaName } from "@/lib/domain/geo";
import type { ReportFilterInput } from "@/lib/domain/schemas";
import { FilterChip } from "@/components/sections/reports/filter-chip";

type Props = {
  filters: ReportFilterInput;
};

function removeFilterUrl(
  filters: ReportFilterInput,
  removeKey: string,
  removeValue?: string,
): string {
  const params = new URLSearchParams();

  if (filters.search && removeKey !== "search") {
    params.set("search", filters.search);
  }
  if (filters.institution && removeKey !== "institution") {
    params.set("institution", filters.institution);
  }
  if (filters.sort && filters.sort !== "newest") {
    params.set("sort", filters.sort);
  }

  filters.category.forEach((c) => {
    if (removeKey === "category" && c === removeValue) return;
    params.append("category", c);
  });

  filters.verificationLevel.forEach((v) => {
    if (removeKey === "verificationLevel" && v === removeValue) return;
    params.append("verificationLevel", v);
  });

  filters.area.forEach((a) => {
    if (removeKey === "area" && a === removeValue) return;
    params.append("area", a);
  });

  const query = params.toString();
  return query ? `/reports?${query}` : "/reports";
}

export function ReportsActiveChips({ filters }: Props) {
  const hasActiveFilters =
    Boolean(filters.search) ||
    Boolean(filters.institution) ||
    filters.category.length > 0 ||
    filters.verificationLevel.length > 0 ||
    filters.area.length > 0;

  if (!hasActiveFilters) return null;

  const chips: Array<{ key: string; label: string; href: string }> = [
    ...(filters.search
      ? [
          {
            key: "search",
            label: `অনুসন্ধান: “${filters.search}”`,
            href: removeFilterUrl(filters, "search"),
          },
        ]
      : []),
    ...(filters.institution
      ? [
          {
            key: "institution",
            label: `প্রতিষ্ঠান: “${filters.institution}”`,
            href: removeFilterUrl(filters, "institution"),
          },
        ]
      : []),
    ...filters.category.map((cat) => {
      const label =
        REPORT_CATEGORY_META[cat as keyof typeof REPORT_CATEGORY_META]
          ?.label ?? cat;
      return {
        key: `cat-${cat}`,
        label,
        href: removeFilterUrl(filters, "category", cat),
      };
    }),
    ...filters.verificationLevel.map((lvl) => {
      const label =
        VERIFICATION_LEVEL_META[lvl as keyof typeof VERIFICATION_LEVEL_META]
          ?.label ?? lvl;
      return {
        key: `lvl-${lvl}`,
        label,
        href: removeFilterUrl(filters, "verificationLevel", lvl),
      };
    }),
    ...filters.area.map((area) => ({
      key: `area-${area}`,
      label: areaName(area),
      href: removeFilterUrl(filters, "area", area),
    })),
  ];

  return (
    <div className="flex flex-wrap items-center gap-2">
      <span className="text-sm font-bold text-muted-foreground">
        সক্রিয় ফিল্টার:
      </span>
      {chips.map((chip) => (
        <FilterChip
          href={chip.href}
          key={chip.key}
          label={chip.label}
          removeLabel={`${chip.label} ফিল্টার মুছুন`}
        />
      ))}
      <FilterChip
        clearAll
        href={filters.sort ? `/reports?sort=${filters.sort}` : "/reports"}
        icon={<FilterX aria-hidden="true" />}
        label="সব মুছুন"
        removeLabel="সব ফিল্টার মুছুন"
      />
    </div>
  );
}
