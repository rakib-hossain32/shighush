"use client";

/**
 * Category picker — step 1's most consequential control.
 *
 * This one choice decides whether the wizard demands money fields at all (`needsMoney`
 * in `CATEGORY_SCENARIOS`), yet it used to live inside a `<Select>`: a harassment victim
 * had no way to know they would never be asked about money, and an extortion victim had
 * no way to know they would. Tiles put that branch on screen before the reporter commits.
 *
 * Built on the shadcn `RadioGroup` primitive (one `RadioGroupItem` + `Label`
 * per tile), which buys correct group semantics and arrow-key navigation.
 */

import { BanknoteIcon, ShieldOffIcon } from "lucide-react";
import { Controller, type Control } from "react-hook-form";

import type { ReportSubmitInput } from "@/lib/domain/schemas";
import {
  REPORT_CATEGORIES,
  REPORT_CATEGORY_META,
  type ReportCategory,
} from "@/lib/domain/enums";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { cn } from "@/lib/utils";

import { FieldError } from "./field";
import { CATEGORY_SCENARIOS } from "./types";

const LABEL_ID = "category-picker-label";

interface CategoryPickerProps {
  control: Control<ReportSubmitInput>;
  error?: string;
}

export function CategoryPicker({ control, error }: CategoryPickerProps) {
  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between gap-2">
        <span
          className="text-[13px] font-bold tracking-wide text-foreground sm:text-sm"
          id={LABEL_ID}
        >
          কী ধরনের সমস্যা?{" "}
          <span aria-hidden="true" className="font-bold text-primary">
            *
          </span>
          <span className="sr-only">(আবশ্যক)</span>
        </span>
        <span className="shrink-0 text-[13px] text-muted-foreground">
          একটি বেছে নিন
        </span>
      </div>

      <Controller
        control={control}
        name="category"
        render={({ field }) => (
          <RadioGroup
            aria-labelledby={LABEL_ID}
            className="grid grid-cols-1 gap-2.5 min-[440px]:grid-cols-2 sm:gap-3"
            id="category"
            name={field.name}
            onBlur={field.onBlur}
            onValueChange={(value) => field.onChange(value)}
            ref={field.ref}
            value={field.value ?? ""}
          >
            {REPORT_CATEGORIES.map((cat) => {
              const scenario = CATEGORY_SCENARIOS[cat];
              const selected = field.value === cat;
              const inputId = `category-${cat}`;

              return (
                <div className="relative" key={cat}>
                  <RadioGroupItem
                    aria-label={REPORT_CATEGORY_META[cat as ReportCategory].label}
                    className="peer absolute top-3.5 left-3 z-10"
                    id={inputId}
                    value={cat}
                  />
                  <Label
                    className={cn(
                      "flex h-full min-h-24 cursor-pointer flex-col items-stretch justify-start gap-1.5 border-2 p-3 pl-10 transition-all select-none sm:p-3.5 sm:pl-11",
                      "peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-ring",
                      selected
                        ? "border-foreground bg-primary/10 shadow-hard-sm"
                        : "border-border bg-background hover:border-foreground",
                    )}
                    htmlFor={inputId}
                  >
                    <span className="flex flex-wrap items-start justify-between gap-1 sm:gap-1.5">
                      <span className="min-w-0 text-sm leading-snug font-bold text-foreground">
                        {REPORT_CATEGORY_META[cat as ReportCategory].label}
                      </span>
                      <span
                        className={cn(
                          "max-w-full border px-1.5 py-0.5 text-center text-xs leading-snug font-bold break-words",
                          selected
                            ? "border-foreground bg-primary text-primary-foreground"
                            : "border-border bg-card text-muted-foreground",
                        )}
                      >
                        {scenario.badge}
                      </span>
                    </span>

                    <span className="text-[13px] leading-relaxed font-normal text-muted-foreground sm:line-clamp-2">
                      {scenario.shortHint}
                    </span>

                    {/* Money requirement indicator */}
                    <span
                      className={cn(
                        "mt-auto inline-flex items-center gap-1 pt-0.5 text-xs font-bold uppercase tracking-wider sm:gap-1.5 sm:pt-1",
                        scenario.needsMoney
                          ? "text-primary"
                          : "text-muted-foreground",
                      )}
                    >
                      {scenario.needsMoney ? (
                        <>
                          <BanknoteIcon aria-hidden="true" className="size-2.5 shrink-0 sm:size-3" />
                          <span className="truncate">টাকার অঙ্ক লাগবে</span>
                        </>
                      ) : (
                        <>
                          <ShieldOffIcon aria-hidden="true" className="size-2.5 shrink-0 sm:size-3" />
                          <span className="truncate">টাকার তথ্য লাগবে না</span>
                        </>
                      )}
                    </span>
                  </Label>
                </div>
              );
            })}
          </RadioGroup>
        )}
      />

      <FieldError id="category-error">{error}</FieldError>
    </div>
  );
}
