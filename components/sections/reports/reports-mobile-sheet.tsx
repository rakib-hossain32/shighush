"use client";

import { useState } from "react";
import { Building2, RotateCcw, SlidersHorizontal } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import type { ReportFilterInput } from "@/lib/domain/schemas";
import { toBnDigits } from "@/lib/format";
import { cn } from "@/lib/utils";
import {
  ReportsFilterGroups,
  type ReportFilterGroupName,
  type ReportFilterSelection,
} from "@/components/sections/reports/reports-filter-fields";

type Props = {
  filters: ReportFilterInput;
};

function appliedSelection(filters: ReportFilterInput): ReportFilterSelection {
  return {
    category: filters.category || [],
    verificationLevel: filters.verificationLevel || [],
    area: filters.area || [],
  };
}

export function ReportsMobileSheet({ filters }: Props) {
  const [open, setOpen] = useState(false);
  const [institution, setInstitution] = useState(filters.institution ?? "");
  const [selection, setSelection] = useState<ReportFilterSelection>(() =>
    appliedSelection(filters),
  );

  // Badge counts what is actually applied (URL), not the unsubmitted draft.
  const applied = appliedSelection(filters);
  const activeCount =
    applied.category.length +
    applied.verificationLevel.length +
    applied.area.length +
    (filters.institution ? 1 : 0);

  // Opening starts from the applied filters; closing without applying
  // (X / Escape / backdrop) discards the draft instead of keeping it.
  const handleOpenChange = (next: boolean) => {
    setInstitution(filters.institution ?? "");
    setSelection(appliedSelection(filters));
    setOpen(next);
  };

  const toggleValue = (group: ReportFilterGroupName, value: string) => {
    setSelection((current) => ({
      ...current,
      [group]: current[group].includes(value)
        ? current[group].filter((item) => item !== value)
        : [...current[group], value],
    }));
  };

  const handleReset = () => {
    setInstitution("");
    setSelection({ category: [], verificationLevel: [], area: [] });
  };

  return (
    <Sheet onOpenChange={handleOpenChange} open={open}>
      <SheetTrigger
        render={
          <Button
            className={cn(activeCount > 0 && "bg-primary/15")}
            type="button"
            variant="outline"
          />
        }
      >
        <SlidersHorizontal aria-hidden="true" className="text-primary" />
        <span>ফিল্টার</span>
        {activeCount > 0 && (
          <Badge className="px-1.5">{toBnDigits(activeCount)}</Badge>
        )}
      </SheetTrigger>

      <SheetContent
        className="mx-auto flex max-h-[92dvh] w-full flex-col overflow-hidden bg-background p-0 sm:max-w-xl"
        side="bottom"
      >
        <SheetHeader className="border-b-2 border-border bg-card p-4 sm:p-5">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className="grid size-9 shrink-0 place-items-center border border-foreground bg-primary/20 text-primary">
                <SlidersHorizontal aria-hidden="true" className="size-4" />
              </span>
              <div>
                <SheetTitle className="font-heading text-lg font-bold text-foreground">
                  ফিল্টার ও অনুসন্ধান
                </SheetTitle>
                <SheetDescription className="text-sm leading-relaxed text-muted-foreground">
                  পছন্দমতো ক্যাটাগরি, এলাকা বা যাচাইয়ের স্তর নির্বাচন করুন
                </SheetDescription>
              </div>
            </div>

            {activeCount > 0 && (
              <Button
                className="min-h-11 shrink-0 px-2 text-destructive hover:text-destructive"
                onClick={handleReset}
                size="sm"
                type="button"
                variant="ghost"
              >
                <RotateCcw aria-hidden="true" />
                <span>সব মুছুন</span>
              </Button>
            )}
          </div>
        </SheetHeader>

        {/* Scrollable form body — the shared filter groups, draft model */}
        <form
          action="/reports"
          className="flex-1 space-y-6 overflow-y-auto p-4 sm:p-5"
          id="mobile-filter-form"
          method="GET"
        >
          {/* Preserve search and sort (legitimate hidden fields) */}
          {filters.search && (
            <input name="search" type="hidden" value={filters.search} />
          )}
          {filters.sort && (
            <input name="sort" type="hidden" value={filters.sort} />
          )}

          <div className="space-y-2">
            <Label htmlFor="mobile-institution">
              <Building2 aria-hidden="true" className="size-3.5 text-primary" />
              প্রতিষ্ঠান বা অফিস
            </Label>
            <Input
              id="mobile-institution"
              name="institution"
              onChange={(event) => setInstitution(event.target.value)}
              className="h-11 text-base sm:text-sm"
              placeholder="যেমন: সাব-রেজিস্ট্রি, ভূমি অফিস..."
              value={institution}
            />
          </div>

          <ReportsFilterGroups
            formFields
            idPrefix="mobile"
            layout="grid"
            onToggle={toggleValue}
            selection={selection}
          />
        </form>

        <SheetFooter className="flex-row items-center gap-3 border-t-2 border-border bg-card p-4 pb-[max(1rem,env(safe-area-inset-bottom))] sm:p-5">
          <Button
            className="flex-1"
            onClick={handleReset}
            type="button"
            variant="outline"
          >
            <RotateCcw aria-hidden="true" />
            রিসেট
          </Button>
          <Button className="flex-2" form="mobile-filter-form" type="submit">
            ফলাফল দেখুন
          </Button>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}
