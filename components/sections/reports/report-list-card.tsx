import Link from "next/link";
import {
  ArrowUpRight,
  BadgeCheck,
  Building2,
  Calendar,
  Coins,
  FileCheck2,
  FileText,
  MapPin,
  ShieldCheck,
} from "lucide-react";

import {
  REPORT_CATEGORY_META,
  VERIFICATION_LEVEL_META,
} from "@/lib/domain/enums";
import { areaName } from "@/lib/domain/geo";
import { officeNameBn } from "@/lib/domain/office-name";
import {
  formatBnCurrency,
  formatBnNumber,
  formatBnPublishedAge,
  formatCaseId,
} from "@/lib/format";
import type { PublicReport } from "@/services/_shared/types";
import { cn } from "@/lib/utils";

export function ReportListCard({ report }: { report: PublicReport }) {
  const verification = VERIFICATION_LEVEL_META[report.verificationLevel] || {
    label: report.verificationLevel,
    short: report.verificationLevel,
    tone: "muted" as const,
  };

  const category = REPORT_CATEGORY_META[report.category] || {
    label: report.category,
    short: report.category,
    tone: "neutral" as const,
  };

  const hasEvidence = Boolean(report.evidence && report.evidence.length > 0);
  const evidenceCount = report.evidence?.length ?? 0;
  const moneyAmount = report.money?.amount;
  const institutionName =
    report.institution?.nameBn ||
    report.institutionName ||
    "প্রতিষ্ঠানের নাম জানা নেই";
  const institutionUnknown =
    report.institutionNameUnknown ||
    institutionName === "অজানা প্রতিষ্ঠান" ||
    institutionName === "প্রতিষ্ঠানের নাম জানা নেই";
  const areaLabel =
    report.location?.area && report.location.area !== "unknown"
      ? areaName(report.location.area)
      : "এলাকা উল্লেখ নেই";
  const displayTitle = report.title || "শিরোনাম উল্লেখ করা হয়নি";
  const officeName = officeNameBn(report.location?.officeName);
  const targetHref = `/reports/${report.slug || report.publicId || report.id}`;

  return (
    <article className="group relative border-2 border-foreground bg-card rounded-none shadow-[3px_3px_0_var(--foreground)] hover:shadow-[5px_5px_0_var(--foreground)] hover:-translate-y-1 transition-all duration-200 flex flex-col justify-between overflow-hidden">
      {/* Top Banner: Dossier Stamp & Verification Seal — Strictly 1 Single Responsive Row */}
      <div className="border-b-2 border-foreground bg-muted/40 px-1.5 py-1 min-[360px]:px-2 min-[360px]:py-1.5 sm:px-3 sm:py-2 flex items-center justify-between gap-1 flex-nowrap w-full overflow-hidden">
        {/* Left Badges: ID + Category */}
        <div className="flex items-center gap-1 min-[360px]:gap-1.5 shrink-0 min-w-0">
          {/* 1. Official Tracking ID */}
          <span className="inline-flex items-center gap-0.5 min-[360px]:gap-1 border border-foreground sm:border-2 bg-background px-1 py-0.5 min-[360px]:px-1.5 text-[8px] min-[360px]:text-[9px] sm:text-[10px] font-black tracking-wider text-foreground shadow-[0.5px_0.5px_0_var(--foreground)] sm:shadow-[1px_1px_0_var(--foreground)] shrink-0">
            <FileText className="size-2 min-[360px]:size-2.5 sm:size-3 text-primary shrink-0" />
            <span>{formatCaseId(report.publicId)}</span>
          </span>

          {/* 2. Category Tag */}
          <span className="inline-flex items-center gap-0.5 min-[360px]:gap-1 border border-foreground bg-primary/10 px-1 py-0.5 min-[360px]:px-1.5 text-[8px] min-[360px]:text-[9px] sm:text-[10px] font-bold text-foreground shrink-0">
            <span className="size-1 min-[360px]:size-1.5 rounded-none bg-primary inline-block shrink-0" />
            <span className="truncate max-w-[52px] min-[360px]:max-w-[75px] sm:max-w-none">{category.label}</span>
          </span>
        </div>

        {/* Right Badges: Verification Status + Timestamp */}
        <div className="flex items-center gap-1 min-[360px]:gap-1.5 shrink-0 min-w-0">
          {/* 3. Verification Badge */}
          <span
            className={cn(
              "inline-flex items-center gap-0.5 min-[360px]:gap-1 border px-1 py-0.5 min-[360px]:px-1.5 text-[7.5px] min-[360px]:text-[8.5px] min-[400px]:text-[9px] sm:text-[10px] font-bold shrink-0",
              report.verificationLevel === "official_record"
                ? "border-foreground bg-accent text-accent-foreground shadow-[0.5px_0.5px_0_var(--foreground)]"
                : report.verificationLevel === "corroborated" ||
                    report.verificationLevel === "evidence_attached"
                  ? "border-emerald-700 bg-emerald-50 text-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-300"
                  : "border-border bg-muted/60 text-muted-foreground",
            )}
          >
            {hasEvidence ? (
              <BadgeCheck className="size-2 min-[360px]:size-2.5 sm:size-3 shrink-0 text-emerald-600" />
            ) : (
              <ShieldCheck className="size-2 min-[360px]:size-2.5 sm:size-3 shrink-0" />
            )}
            <span className="truncate max-w-[50px] min-[360px]:max-w-[70px] sm:max-w-none">{verification.label}</span>
          </span>

          {/* 4. Published Time */}
          {report.publishedAt && (
            <span className="inline-flex items-center gap-0.5 text-[7.5px] min-[360px]:text-[8.5px] min-[400px]:text-[9px] sm:text-[10px] font-medium text-muted-foreground whitespace-nowrap shrink-0">
              <Calendar className="size-2 min-[360px]:size-2.5 sm:size-3 text-muted-foreground/80 shrink-0" />
              <span>{formatBnPublishedAge(report.publishedAt)}</span>
            </span>
          )}
        </div>
      </div>

      {/* Main Content Body */}
      <div className="p-3 sm:p-5 space-y-2.5 sm:space-y-3 flex-1 flex flex-col justify-between">
        <div className="space-y-1.5 sm:space-y-2">
          {/* Title */}
          <Link
            href={targetHref}
            className="block group-hover:text-primary transition-colors"
          >
            <h3 className="font-heading text-sm sm:text-base lg:text-lg font-black text-foreground group-hover:text-primary leading-snug transition-colors line-clamp-2">
              {displayTitle}
            </h3>
          </Link>

          {/* Forensic Summary */}
          {report.summary ? (
            <div className="border-l-2 border-foreground/30 bg-muted/20 pl-2.5 sm:pl-3 py-1 text-xs sm:text-sm text-muted-foreground line-clamp-2 leading-relaxed">
              {report.summary}
            </div>
          ) : null}
        </div>

        {/* 3 Bento Intelligence Boxes — All 3 in ONE single line with truncate */}
        <div className="grid grid-cols-3 gap-1 min-[360px]:gap-1.5 sm:gap-2 pt-2 border-t border-border">
          {/* 1. Institution */}
          <div className="border border-border bg-background p-1 min-[360px]:p-1.5 sm:p-2 min-w-0 overflow-hidden flex flex-col justify-center">
            <div className="flex items-center gap-0.5 min-[360px]:gap-1 text-[7.5px] min-[360px]:text-[8.5px] min-[400px]:text-[9.5px] sm:text-[10px] text-muted-foreground font-semibold truncate">
              <Building2 className="size-2 min-[360px]:size-2.5 sm:size-3 text-primary shrink-0" />
              <span className="truncate">প্রতিষ্ঠান<span className="hidden min-[480px]:inline"> ও দপ্তর</span></span>
            </div>
            <span
              className="block mt-0.5 text-[9.5px] min-[360px]:text-[10.5px] min-[400px]:text-[11.5px] sm:text-xs font-bold text-foreground truncate"
              title={institutionName}
            >
              {institutionUnknown ? "অজানা" : institutionName}
            </span>
          </div>

          {/* 2. Area */}
          <div className="border border-border bg-background p-1 min-[360px]:p-1.5 sm:p-2 min-w-0 overflow-hidden flex flex-col justify-center">
            <div className="flex items-center gap-0.5 min-[360px]:gap-1 text-[7.5px] min-[360px]:text-[8.5px] min-[400px]:text-[9.5px] sm:text-[10px] text-muted-foreground font-semibold truncate">
              <MapPin className="size-2 min-[360px]:size-2.5 sm:size-3 text-primary shrink-0" />
              <span className="truncate"><span className="hidden min-[480px]:inline">ঘটনার </span>এলাকা</span>
            </div>
            <span
              className="block mt-0.5 text-[9.5px] min-[360px]:text-[10.5px] min-[400px]:text-[11.5px] sm:text-xs font-bold text-foreground truncate"
              title={areaLabel}
            >
              {areaLabel}
            </span>
          </div>

          {/* 3. Money / Evidence */}
          <div
            className={cn(
              "border p-1 min-[360px]:p-1.5 sm:p-2 min-w-0 overflow-hidden flex flex-col justify-center",
              moneyAmount !== undefined && moneyAmount !== null
                ? "border-destructive/40 bg-destructive/5"
                : hasEvidence
                  ? "border-emerald-600/30 bg-emerald-500/5"
                  : "border-border bg-background",
            )}
          >
            <div className="flex items-center gap-0.5 min-[360px]:gap-1 text-[7.5px] min-[360px]:text-[8.5px] min-[400px]:text-[9.5px] sm:text-[10px] font-semibold truncate">
              {moneyAmount !== undefined && moneyAmount !== null ? (
                <>
                  <Coins className="size-2 min-[360px]:size-2.5 sm:size-3 text-destructive shrink-0" />
                  <span className="truncate text-destructive/90">
                    {report.money?.type === "paid" ? "পরিশোধিত" : "দাবিকৃত"}
                    <span className="hidden min-[480px]:inline"> অর্থ</span>
                  </span>
                </>
              ) : hasEvidence ? (
                <>
                  <FileCheck2 className="size-2 min-[360px]:size-2.5 sm:size-3 text-emerald-700 dark:text-emerald-400 shrink-0" />
                  <span className="truncate text-emerald-800 dark:text-emerald-300">প্রমাণপত্র</span>
                </>
              ) : (
                <>
                  <FileText className="size-2 min-[360px]:size-2.5 sm:size-3 text-muted-foreground shrink-0" />
                  <span className="truncate text-muted-foreground">রেকর্ড</span>
                </>
              )}
            </div>
            <span
              className={cn(
                "block mt-0.5 text-[9.5px] min-[360px]:text-[10.5px] min-[400px]:text-[11.5px] sm:text-xs font-black truncate",
                moneyAmount !== undefined && moneyAmount !== null
                  ? "text-destructive"
                  : hasEvidence
                    ? "text-emerald-800 dark:text-emerald-300"
                    : "text-foreground",
              )}
              title={
                moneyAmount !== undefined && moneyAmount !== null
                  ? formatBnCurrency(moneyAmount)
                  : hasEvidence
                    ? `${formatBnNumber(evidenceCount)}টি প্রমাণ`
                    : "নাগরিক নথি"
              }
            >
              {moneyAmount !== undefined && moneyAmount !== null
                ? formatBnCurrency(moneyAmount)
                : hasEvidence
                  ? `${formatBnNumber(evidenceCount)}টি প্রমাণ`
                  : "নাগরিক নথি"}
            </span>
          </div>
        </div>
      </div>

      {/* Footer Action Strip */}
      <div className="border-t-2 border-foreground bg-background p-3 flex items-center justify-between gap-2">
        <span className="text-[11px] font-bold text-muted-foreground flex items-center gap-1">
          <span className="size-1.5 bg-primary inline-block" />
          <span>নাগরিক সংরক্ষিত রেকর্ড</span>
        </span>

        <Link
          href={targetHref}
          className="inline-flex items-center gap-1.5 border-2 border-foreground bg-primary px-3 py-1.5 text-xs font-bold text-foreground shadow-[2px_2px_0_var(--foreground)] hover:translate-x-0.5 hover:translate-y-0.5 hover:shadow-none transition-all cursor-pointer"
        >
          <span>নথি বিস্তারিত দেখুন</span>
          <ArrowUpRight className="size-3.5" />
        </Link>
      </div>
    </article>
  );
}
