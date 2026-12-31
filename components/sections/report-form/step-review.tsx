"use client";

/**
 * Step 4 — Review & Submit.
 *
 * Every group carries an edit button that jumps straight back to the step that owns it,
 * so correcting a typo in the institution name does not mean clicking "পূর্ববর্তী ধাপ"
 * three times. Optional fields left blank read "দেওয়া হয়নি" rather than a bare dash —
 * the reporter should be able to tell a deliberate omission from a rendering gap.
 */

import type { ReactNode } from "react";
import { Controller } from "react-hook-form";
import { CheckCircle2Icon, ShieldCheckIcon, SquarePenIcon } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import {
  REPORT_CATEGORY_META,
  DATE_PRECISION_META,
  MONEY_TYPE_META,
  type ReportCategory,
  type DatePrecision,
  type MoneyType,
} from "@/lib/domain/enums";
import { cn } from "@/lib/utils";
import { officeNameBn } from "@/lib/domain/office-name";
import { areaName } from "@/lib/domain/geo";
import { formatEvidenceSize } from "@/lib/evidence/evidence-file";

import { FieldError } from "./field";
import { useReportForm } from "./form-context";
import { MetaLabel, MutedText, StrongText } from "@/components/sections/shared/section-primitives";

const NOT_PROVIDED = "দেওয়া হয়নি";

function SummaryRow({
  label,
  value,
  muted = false,
}: {
  label: string;
  value: ReactNode;
  muted?: boolean;
}) {
  return (
    <div className="border-b border-border/60 pb-2">
      <span className="text-xs font-bold tracking-wide text-muted-foreground">
        {label}
      </span>
      <p
        className={cn(
          "mt-0.5 wrap-break-word",
          muted ? "font-normal text-muted-foreground" : "font-bold text-foreground",
        )}
      >
        {value}
      </p>
    </div>
  );
}

function SummaryGroup({
  title,
  step,
  children,
}: {
  title: string;
  step: number;
  children: ReactNode;
}) {
  const { goToStep } = useReportForm();

  return (
    <section className="space-y-2.5">
      <div className="flex items-center justify-between gap-2 border-b-2 border-border pb-1.5">
        <StrongText as="h5" className="tracking-wide">
          {title}
        </StrongText>
        <Button
          className="shrink-0"
          onClick={() => goToStep(step)}
          size="sm"
          type="button"
          variant="outline"
        >
          <SquarePenIcon aria-hidden="true" className="size-3" />
          সম্পাদনা
          <span className="sr-only"> — {title}</span>
        </Button>
      </div>
      <div className="grid gap-3.5 text-sm sm:grid-cols-2">{children}</div>
    </section>
  );
}

export function StepReview() {
  const { form, selectedCategory, scenario, evidenceFiles } = useReportForm();
  const {
    register,
    control,
    watch,
    formState: { errors },
  } = form;

  const title = watch("title");
  const institutionName = watch("institutionName");
  const institutionNameUnknown = watch("institutionNameUnknown");
  const officeName = officeNameBn(watch("officeName"));
  const incidentDate = watch("incidentDate");
  const incidentDatePrecision = watch("incidentDatePrecision") as
    | DatePrecision
    | undefined;
  const moneyAmount = watch("moneyAmount");
  const moneyType = watch("moneyType") as MoneyType | undefined;
  const officialFee = watch("officialFee");
  const accusedDesignation = watch("accusedDesignation");
  const accusedName = watch("accusedName");
  const serviceName = watch("serviceName");
  const referenceNumber = watch("referenceNumber");
  const narrative = watch("narrative");
  const area = watch("area");

  return (
    <div className="space-y-6">
      {/* Summary */}
      <div className="border-2 border-foreground bg-card p-4 shadow-hard sm:p-5">
        <div className="mb-4 flex flex-col gap-2 border-b-2 border-border pb-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-2">
            <span className="grid size-7 shrink-0 place-items-center border-2 border-foreground bg-primary text-primary-foreground">
              <ShieldCheckIcon aria-hidden="true" className="size-4" />
            </span>
            <StrongText as="h4" className="tracking-wide">
              রিপোর্টের সারসংক্ষেপ
            </StrongText>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {scenario && (
              <Badge
                
                variant="outline"
              >
                {scenario.badge}
              </Badge>
            )}
            <Badge
              className="uppercase tracking-wider"
              variant="outline"
            >
              চূড়ান্ত যাচাই
            </Badge>
          </div>
        </div>

        <div className="space-y-5">
          <SummaryGroup step={0} title="ঘটনার প্রেক্ষাপট">
            <SummaryRow label="অভিযোগের শিরোনাম" value={title || NOT_PROVIDED} />
            <SummaryRow
              label="প্রতিষ্ঠান"
              muted={!institutionName && !institutionNameUnknown}
              value={institutionNameUnknown ? "নাম জানা নেই" : institutionName || NOT_PROVIDED}
            />
            <SummaryRow
              label="অভিযোগের ধরন"
              value={
                selectedCategory
                  ? REPORT_CATEGORY_META[selectedCategory as ReportCategory]?.label
                  : "—"
              }
            />
            <SummaryRow label="এলাকা" value={areaName(area)} />
            <SummaryRow
              label="শাখা / অফিস"
              muted={!officeName}
              value={officeName || NOT_PROVIDED}
            />
            <SummaryRow
              label="ঘটনার সময়"
              value={
                <>
                  {incidentDate || "—"}{" "}
                  {incidentDatePrecision && incidentDatePrecision !== "exact" && (
                    <span className="font-normal text-muted-foreground">
                      ({DATE_PRECISION_META[incidentDatePrecision]?.label})
                    </span>
                  )}
                </>
              }
            />
          </SummaryGroup>

          <SummaryGroup step={2} title="পরিস্থিতি-নির্দিষ্ট তথ্য">
            {/* Money reads differently depending on whether this scenario needed it at
                all — "প্রযোজ্য নয়" is information, not an omission. */}
            {moneyAmount !== undefined ? (
              <SummaryRow
                label="অর্থের পরিমাণ"
                value={
                  <>
                    ৳{moneyAmount.toLocaleString("bn-BD")}{" "}
                    {moneyType && moneyType !== "unknown" && (
                      <span className="font-normal text-muted-foreground">
                        ({MONEY_TYPE_META[moneyType]?.label})
                      </span>
                    )}
                    {officialFee !== undefined ? (
                      <span className="ml-1 text-[13px] font-normal text-muted-foreground">
                        [সরকারি ফি: ৳{officialFee.toLocaleString("bn-BD")}]
                      </span>
                    ) : null}
                  </>
                }
              />
            ) : (
              <SummaryRow
                label="আর্থিক লেনদেন"
                muted
                value={
                  scenario?.needsMoney
                    ? NOT_PROVIDED
                    : `প্রযোজ্য নয় (${scenario?.badge || "অ-আর্থিক"})`
                }
              />
            )}

            <SummaryRow
              label="অভিযুক্ত কর্মকর্তা"
              muted={!accusedDesignation && !accusedName}
              value={
                accusedDesignation || accusedName
                  ? `${accusedDesignation || "—"}${accusedName ? ` (${accusedName})` : ""}`
                  : NOT_PROVIDED
              }
            />

            <SummaryRow
              label="সেবা ও রেফারেন্স"
              muted={!serviceName && !referenceNumber}
              value={
                serviceName || referenceNumber
                  ? `${serviceName || "—"}${referenceNumber ? ` [নং: ${referenceNumber}]` : ""}`
                  : NOT_PROVIDED
              }
            />
          </SummaryGroup>
        </div>

        {/* Evidence chosen in step 3 — uploaded after submission */}
        <div className="mt-5 border-t-2 border-border pt-3">
          <span className="text-[13px] font-bold tracking-wider text-muted-foreground uppercase">
            সংযুক্ত প্রমাণ ({evidenceFiles.length.toLocaleString("bn-BD")}টি)
          </span>
          {evidenceFiles.length === 0 ? (
            <MutedText className="mt-1">
              কোনো প্রমাণ ফাইল বেছে নেওয়া হয়নি। প্রমাণ ছাড়াও অভিযোগ জমা
              দেওয়া যায়।
            </MutedText>
          ) : (
            <ul className="mt-2 space-y-1.5">
              {evidenceFiles.map((file) => (
                <li
                  className="flex min-h-11 items-center justify-between gap-3 border border-border bg-muted/20 px-3 py-2 text-sm"
                  key={`${file.name}-${file.size}`}
                >
                  <span className="min-w-0 truncate font-medium text-foreground">
                    {file.name}
                  </span>
                  <span className="shrink-0 text-muted-foreground tabular-nums">
                    {formatEvidenceSize(file.size)}
                  </span>
                </li>
              ))}
            </ul>
          )}
          <MutedText className="mt-1.5">
            জমা দেওয়ার পর ফাইলগুলো আপলোড হবে; প্রতিটি ফাইলের অবস্থা
            সফলতার পাতায় দেখা যাবে।
          </MutedText>
        </div>

        {/* Narrative preview */}
        {narrative && (
          <div className="mt-5 border-t-2 border-border pt-3">
            <div className="flex items-center justify-between gap-2">
              <MetaLabel>
                বিবরণ পূর্বরূপ
              </MetaLabel>
              <span className="text-sm text-muted-foreground">
                {narrative.length.toLocaleString("bn-BD")} অক্ষর
              </span>
            </div>
            <p className="mt-1 line-clamp-4 border-2 border-border bg-muted/20 p-3 text-sm leading-relaxed text-foreground/90">
              {narrative}
            </p>
          </div>
        )}
      </div>

      {/* Anonymous inbox */}
      <div className="border-2 border-border bg-background p-4 shadow-hard-sm">
        <div className="flex items-start gap-3">
          <Controller
            control={control}
            name="enableAnonymousInbox"
            render={({ field }) => (
              <Checkbox
                checked={!!field.value}
                className="mt-0.5"
                id="enableAnonymousInbox"
                onChange={(e) =>
                  field.onChange((e.target as HTMLInputElement).checked)
                }
              />
            )}
          />
          <span className="space-y-1">
            <Label
              className="cursor-pointer py-0.5 text-sm font-bold tracking-wide text-foreground"
              htmlFor="enableAnonymousInbox"
            >
              গোপন Inbox চালু রাখুন
            </Label>
            <MutedText as="span" className="block">
              চালু রাখলে মডারেটর আপনার পরিচয় না জেনেই সাধারণ বার্তা পাঠাতে ও অতিরিক্ত তথ্য চাইতে পারবেন; সেই বার্তা Case ID ও Secret Token দিয়ে ট্র্যাকিং পেজে দেখা যাবে এবং সেখান থেকেই উত্তর দেওয়া যাবে। বন্ধ রাখলে সাধারণ যোগাযোগ হবে না — তবে একটি ব্যতিক্রম আছে: সিদ্ধান্তের বার্তা (তথ্য চাওয়া, প্রত্যাখ্যান বা সরানোর কারণ) ট্র্যাকিং পেজে দেখা যাবেই, আর তথ্য চাওয়া হলে সেখান থেকে উত্তরও দেওয়া যাবে। তবু যা জানা আছে সব এখনই লিখে দিন।
            </MutedText>
          </span>
        </div>
      </div>

      {/* Mandatory consents */}
      <div className="space-y-4 border-2 border-foreground bg-background p-4 shadow-hard-sm sm:p-5">
        <div className="flex items-center gap-2 border-b-2 border-border pb-2.5">
          <CheckCircle2Icon aria-hidden="true" className="size-4 shrink-0 text-primary" />
          <StrongText as="p" className="tracking-wide">
            সম্মতি ও নাগরিক দায়বদ্ধতা
          </StrongText>
        </div>

        <div className="space-y-1.5" id="truthAcknowledged">
          <div className="flex items-start gap-3">
            <Controller
              control={control}
              name="truthAcknowledged"
              render={({ field }) => (
                <Checkbox
                  aria-invalid={!!errors.truthAcknowledged}
                  checked={!!field.value}
                  className="mt-0.5"
                  id="truthAcknowledgedInput"
                  onChange={(e) =>
                    field.onChange((e.target as HTMLInputElement).checked)
                  }
                />
              )}
            />
            <Label className="block flex-1 cursor-pointer py-0.5 text-sm leading-relaxed font-normal text-foreground select-none" htmlFor="truthAcknowledgedInput">
              আমার জানা অনুযায়ী এই তথ্য সত্য ও বস্তুনিষ্ঠ এবং আমি কোনো ব্যক্তিগত গোপন তথ্য
              (যেমন ফোন নম্বর, NID বা ব্যক্তিগত ঠিকানা) উল্লেখ করিনি।{" "}
              <span aria-hidden="true" className="font-bold text-primary">
                *
              </span>
            </Label>
          </div>
          <FieldError className="pl-7">
            {errors.truthAcknowledged?.message}
          </FieldError>
        </div>

        <div className="space-y-1.5" id="policyAcknowledged">
          <div className="flex items-start gap-3">
            <Controller
              control={control}
              name="policyAcknowledged"
              render={({ field }) => (
                <Checkbox
                  aria-invalid={!!errors.policyAcknowledged}
                  checked={!!field.value}
                  className="mt-0.5"
                  id="policyAcknowledgedInput"
                  onChange={(e) =>
                    field.onChange((e.target as HTMLInputElement).checked)
                  }
                />
              )}
            />
            <Label className="block flex-1 cursor-pointer py-0.5 text-sm leading-relaxed font-normal text-foreground select-none" htmlFor="policyAcknowledgedInput">
              আমি শিঘুষ প্ল্যাটফর্মের প্রকাশ ও গোপনীয়তা নীতি পড়েছি এবং মেনে নিচ্ছি।{" "}
              <span aria-hidden="true" className="font-bold text-primary">
                *
              </span>
            </Label>
          </div>
          <FieldError className="pl-7">
            {errors.policyAcknowledged?.message}
          </FieldError>
        </div>
      </div>

      {/* §13 — hidden honeypot. A real browser leaves this empty. */}
      <Input
        aria-hidden="true"
        autoComplete="off"
        className="hidden"
        tabIndex={-1}
        type="text"
        {...register("contactReason")}
      />
    </div>
  );
}
