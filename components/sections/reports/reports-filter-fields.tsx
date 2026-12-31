"use client";

import { useState } from "react";
import { MapPin, ShieldCheck, Tag } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  REPORT_CATEGORIES,
  REPORT_CATEGORY_META,
  VERIFICATION_LEVELS,
  VERIFICATION_LEVEL_META,
} from "@/lib/domain/enums";
import { AREAS } from "@/lib/domain/geo";
import { toBnDigits } from "@/lib/format";
import { cn } from "@/lib/utils";

/**
 * The single reports-filter implementation. The desktop popover bar, the
 * mobile sheet and the sidebar panel all render these groups, so the
 * option rows (shadcn Checkbox + Label), group headers and area search
 * exist exactly once and cannot drift apart.
 *
 * Two submission models share the same fields:
 * - instant: `onToggle`/`onClearGroup` update the URL immediately (bar);
 * - draft form: `formFields` puts name/value on each checkbox so a plain
 *   GET form carries the selection (mobile sheet, panel).
 */

export type ReportFilterGroupName = "category" | "verificationLevel" | "area";

export type ReportFilterSelection = Record<ReportFilterGroupName, string[]>;

const GROUPS: Array<{
  name: ReportFilterGroupName;
  legend: string;
  popoverLegend: string;
  icon: typeof Tag;
  options: Array<{ value: string; label: string }>;
  searchable?: boolean;
}> = [
  {
    name: "category",
    legend: "অভিযোগের ধরন",
    popoverLegend: "অভিযোগের ধরন নির্বাচন করুন",
    icon: Tag,
    options: REPORT_CATEGORIES.map((value) => ({
      value,
      label: REPORT_CATEGORY_META[value].label,
    })),
  },
  {
    name: "verificationLevel",
    legend: "যাচাইয়ের স্তর",
    popoverLegend: "যাচাইয়ের স্তর নির্বাচন করুন",
    icon: ShieldCheck,
    options: VERIFICATION_LEVELS.map((value) => ({
      value,
      label: VERIFICATION_LEVEL_META[value].label,
    })),
  },
  {
    name: "area",
    legend: "ইউনিয়ন বা এলাকা",
    popoverLegend: "শিবচরের এলাকা নির্বাচন করুন",
    icon: MapPin,
    options: AREAS.map((area) => ({ value: area.slug, label: area.nameBn })),
    searchable: true,
  },
];

export const REPORT_FILTER_GROUPS = GROUPS;

export function ReportsFilterGroup({
  name,
  selected,
  onToggle,
  onClearGroup,
  layout = "list",
  idPrefix,
  formFields = false,
  showLegend = true,
  legendVariant = "legend",
}: {
  name: ReportFilterGroupName;
  selected: string[];
  onToggle: (group: ReportFilterGroupName, value: string) => void;
  onClearGroup?: (group: ReportFilterGroupName) => void;
  layout?: "list" | "grid" | "grid-2";
  idPrefix: string;
  formFields?: boolean;
  showLegend?: boolean;
  legendVariant?: "legend" | "popover";
}) {
  const group = GROUPS.find((item) => item.name === name) ?? GROUPS[0];
  const Icon = group.icon;
  const [optionSearch, setOptionSearch] = useState("");
  const options = group.searchable
    ? group.options.filter((option) =>
        option.label.toLowerCase().includes(optionSearch.toLowerCase()),
      )
    : group.options;

  return (
    <fieldset className="space-y-2.5">
      {showLegend && (
        <legend className="sr-only">{group.legend}</legend>
      )}
      <div
        aria-hidden={!showLegend}
        className="flex items-center justify-between gap-2"
      >
        <span className="flex items-center gap-1.5 text-sm font-bold text-foreground">
          <Icon aria-hidden="true" className="size-4 shrink-0 text-primary" />
          {legendVariant === "popover" ? group.popoverLegend : group.legend}
        </span>
        {selected.length > 0 &&
          (onClearGroup ? (
            <Button
              className="min-h-11 px-2 text-destructive hover:text-destructive"
              onClick={() => onClearGroup(name)}
              size="sm"
              type="button"
              variant="ghost"
            >
              মুছুন
            </Button>
          ) : (
            <Badge variant="secondary">
              {toBnDigits(selected.length)}টি নির্বাচিত
            </Badge>
          ))}
      </div>

      {group.searchable && (
        <Input
          aria-label="এলাকা খুঁজুন"
          onChange={(event) => setOptionSearch(event.target.value)}
          placeholder="এলাকা খুঁজুন..."
          value={optionSearch}
        />
      )}

      <div
        className={cn(
          "grid gap-1.5",
          layout === "grid" && "grid-cols-1 min-[480px]:grid-cols-2 gap-2",
          layout === "grid-2" &&
            "max-h-64 grid-cols-1 min-[480px]:grid-cols-2 overflow-y-auto pr-1",
          layout === "list" && "max-h-56 overflow-y-auto pr-1",
        )}
      >
        {options.map((option) => {
          const checked = selected.includes(option.value);
          const id = `${idPrefix}-${name}-${option.value}`;
          return (
            <Label
              className={cn(
                "min-h-11 cursor-pointer justify-between gap-2 border-2 px-3 py-2.5 text-sm leading-snug transition-colors",
                checked
                  ? "border-foreground bg-primary/10 font-bold text-foreground shadow-hard-sm"
                  : "border-border bg-card font-medium text-muted-foreground hover:border-foreground hover:text-foreground",
              )}
              htmlFor={id}
              key={option.value}
            >
              <span className="min-w-0 break-words">{option.label}</span>
              <Checkbox
                checked={checked}
                id={id}
                name={formFields ? name : undefined}
                onChange={() => onToggle(name, option.value)}
                value={formFields ? option.value : undefined}
              />
            </Label>
          );
        })}
        {options.length === 0 && (
          <p className="border border-dashed border-border p-3 text-center text-sm text-muted-foreground min-[480px]:col-span-2">
            এই নামে কোনো এলাকা পাওয়া যায়নি।
          </p>
        )}
      </div>
    </fieldset>
  );
}

export function ReportsFilterGroups({
  selection,
  onToggle,
  layout = "list",
  idPrefix,
  formFields = false,
}: {
  selection: ReportFilterSelection;
  onToggle: (group: ReportFilterGroupName, value: string) => void;
  layout?: "list" | "grid";
  idPrefix: string;
  formFields?: boolean;
}) {
  return (
    <div className="space-y-6">
      {GROUPS.map((group) => (
        <ReportsFilterGroup
          formFields={formFields}
          idPrefix={idPrefix}
          key={group.name}
          layout={
            layout === "grid"
              ? group.name === "area"
                ? "grid-2"
                : "grid"
              : "list"
          }
          name={group.name}
          onToggle={onToggle}
          selected={selection[group.name]}
        />
      ))}
    </div>
  );
}
