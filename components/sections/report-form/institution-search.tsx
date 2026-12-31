"use client";

/**
 * Institution search/select for the report form. Suggestions come from
 * the canonical registry plus names mentioned in published reports
 * (server action); picking a registry entry links the report to that
 * institution (id + slug). Free-text names always remain possible, and
 * a backend outage degrades to an honest hint, not a blocked form.
 */

import { useEffect, useRef, useState } from "react";
import { Building2Icon, CheckCircle2Icon, Loader2Icon, SearchIcon } from "lucide-react";

import {
  searchInstitutionOptionsAction,
  type InstitutionOption,
} from "@/app/(public)/report/new/actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { areaName, normalizeAreaSlug } from "@/lib/domain/geo";
import { formatBnNumber } from "@/lib/format";
import { cn } from "@/lib/utils";

import { FIELD_INPUT, describedBy } from "./field";
import { useReportForm } from "./form-context";
import { MutedText } from "@/components/sections/shared/section-primitives";

export function InstitutionSearch({
  group,
  disabled,
  hasError,
}: {
  group?: string;
  disabled?: boolean;
  hasError?: boolean;
}) {
  const { form } = useReportForm();
  const institutionName = form.watch("institutionName") || "";
  const selectedSlug = form.watch("institutionSlug");
  const [options, setOptions] = useState<InstitutionOption[]>([]);
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [loadError, setLoadError] = useState<string | undefined>();
  const requestSeq = useRef(0);

  useEffect(() => {
    if (!open || disabled) return;
    const query = institutionName.trim();
    const seq = ++requestSeq.current;
    const timer = setTimeout(
      async () => {
        setLoading(true);
        try {
          const result = await searchInstitutionOptionsAction({ query, group });
          if (requestSeq.current !== seq) return;
          setOptions(result.options);
          setLoadError(result.error);
        } catch {
          if (requestSeq.current !== seq) return;
          setOptions([]);
          setLoadError(
            "প্রতিষ্ঠানের তালিকা এখন লোড হচ্ছে না। নামটি নিজে লিখে জমা দিতে পারবেন।",
          );
        } finally {
          if (requestSeq.current === seq) setLoading(false);
        }
      },
      query.length === 0 ? 0 : 300,
    );
    return () => clearTimeout(timer);
  }, [open, disabled, institutionName, group]);

  const choose = (option: InstitutionOption) => {
    form.setValue("institutionName", option.name, { shouldValidate: true });
    form.setValue("institutionId", option.institutionId, {
      shouldValidate: true,
    });
    form.setValue("institutionSlug", option.slug, { shouldValidate: true });
    form.setValue("institutionNameUnknown", false, { shouldValidate: true });
    // Registry areas may be legacy spellings (shibchar-sadar); store only the
    // canonical slug, and clear any stale area when the pick has none.
    form.setValue("area", normalizeAreaSlug(option.area) ?? "unknown", {
      shouldValidate: true,
    });
    setOpen(false);
  };

  return (
    <div className="relative">
      <div className="relative">
        <SearchIcon className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          aria-autocomplete="list"
          aria-describedby={describedBy("institutionName")}
          aria-expanded={open}
          aria-invalid={!!hasError}
          aria-required="true"
          autoComplete="off"
          className={cn(FIELD_INPUT, "pl-9 pr-9")}
          disabled={disabled}
          id="institutionName"
          onBlur={() => setTimeout(() => setOpen(false), 150)}
          onChange={(event) => {
            form.setValue("institutionName", event.target.value, {
              shouldValidate: true,
            });
            // Manual edits break the registry link until re-picked.
            form.setValue("institutionId", undefined);
            form.setValue("institutionSlug", undefined);
            form.setValue("area", "unknown");
            setOpen(true);
          }}
          onFocus={() => setOpen(true)}
          placeholder="প্রতিষ্ঠানের নাম লিখে খুঁজুন বা নিজে লিখুন"
          role="combobox"
          value={institutionName}
        />
        {loading ? (
          <Loader2Icon className="absolute right-3 top-1/2 size-4 -translate-y-1/2 animate-spin text-muted-foreground" />
        ) : selectedSlug ? (
          <CheckCircle2Icon className="absolute right-3 top-1/2 size-4 -translate-y-1/2 text-success" />
        ) : null}
      </div>

      {selectedSlug && (
        <p className="mt-1.5 flex items-center gap-1 text-[13px] font-bold text-success dark:text-success">
          <Building2Icon className="size-3" />
          রেজিস্ট্রির প্রতিষ্ঠানের সঙ্গে সংযুক্ত হবে
        </p>
      )}
      {loadError && open && (
        <p className="mt-1.5 text-[13px] text-muted-foreground" role="status">
          {loadError}
        </p>
      )}

      {open && !disabled && options.length > 0 && (
        <ul
          className="absolute z-20 mt-1 max-h-[55dvh] w-full overflow-y-auto overscroll-contain border-2 border-foreground bg-popover shadow-hard sm:max-h-80"
          role="listbox"
        >
          {options.map((option) => (
            <li key={`${option.source}-${option.slug ?? option.name}`}>
              <Button
                aria-selected={option.slug === selectedSlug}
                className="h-auto min-h-14 w-full items-start justify-between gap-3 px-3.5 py-3 text-left font-normal whitespace-normal"
                onMouseDown={(event) => {
                  event.preventDefault();
                  choose(option);
                }}
                role="option"
                type="button"
                variant="ghost"
              >
                <span className="min-w-0">
                  <span className="block truncate text-sm font-bold text-foreground">
                    {option.name}
                  </span>
                  <MutedText as="span" className="block">
                    {option.area ? `${areaName(option.area)} · ` : ""}
                    {option.source === "registry"
                      ? "যাচাইকৃত রেজিস্ট্রি"
                      : "রিপোর্টে উল্লিখিত নাম"}
                    {option.reportCount !== undefined &&
                      option.reportCount > 0 &&
                      ` · ${formatBnNumber(option.reportCount)}টি রিপোর্ট`}
                  </MutedText>
                </span>
                <span
                  className={cn(
                    "shrink-0 border px-1.5 py-0.5 text-xs font-bold",
                    option.source === "registry"
                      ? "border-success bg-success text-success-foreground dark:bg-success/40 dark:text-success-foreground"
                      : "border-warning bg-warning text-warning-foreground dark:bg-warning/40 dark:text-warning-foreground",
                  )}
                >
                  {option.source === "registry" ? "রেজিস্ট্রি" : "উল্লিখিত"}
                </span>
              </Button>
            </li>
          ))}
        </ul>
      )}
      {open && !disabled && !loading && options.length === 0 && !loadError && (
        <p className="mt-1.5 text-[13px] text-muted-foreground" role="status">
          মিল পাওয়া যায়নি — নামটি নিজের ভাষায় লিখলেই হবে, মডারেটর যাচাই করে
          রেজিস্ট্রির সঙ্গে মিলিয়ে দেবেন।
        </p>
      )}
    </div>
  );
}
