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

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

import {
  REPORT_CATEGORY_META,
  VERIFICATION_LEVEL_META,
} from "@/lib/domain/enums";
import { areaName } from "@/lib/domain/geo";
import { officeNameBn } from "@/lib/domain/office-name";
import {
  formatBnCurrency,
  formatBnDate,
  formatBnDateWithPrecision,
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

  const evidenceCount =
    report.publicEvidenceCount ?? report.evidence?.length ?? 0;
  const hasEvidence = evidenceCount > 0;
  // "প্রমাণ সংযুক্ত" verification with no public file: evidence exists but is
  // not publicly visible — say so instead of implying there is none.
  const evidenceAttachedNotPublic =
    !hasEvidence && report.verificationLevel === "evidence_attached";
  const evidenceLabel = hasEvidence
    ? `${formatBnNumber(evidenceCount)}টি প্রকাশ্য প্রমাণ`
    : evidenceAttachedNotPublic
      ? "প্রমাণ সংযুক্ত (অপ্রকাশ্য)"
      : "প্রকাশ্য প্রমাণ নেই";
  const incidentLabel = report.incidentDate
    ? formatBnDateWithPrecision(
        report.incidentDate.from,
        report.incidentDate.precision,
      )
    : "সময় জানা নেই";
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

  const moneyLabel =
    moneyAmount !== undefined && moneyAmount !== null
      ? report.money?.type === "paid"
        ? "পরিশোধিত অর্থ"
        : report.money?.type === "requested"
          ? "দাবিকৃত অর্থ"
          : "উল্লিখিত অর্থ"
      : "প্রমাণপত্র";
  const moneyValue =
    moneyAmount !== undefined && moneyAmount !== null
      ? formatBnCurrency(moneyAmount)
      : evidenceLabel;

  return (
    <article className="group relative flex flex-col justify-between overflow-hidden border-2 border-foreground bg-card shadow-hard transition-all duration-200 hover:-translate-y-1 hover:shadow-hard-lg">
      {/* Stamp row wraps instead of truncating labels at 360px */}
      <div className="flex flex-wrap items-center gap-1.5 border-b-2 border-foreground bg-muted/40 px-3 py-2.5 sm:px-4">
        <Badge className="text-[13px] tracking-wider" variant="outline">
          <FileText aria-hidden="true" className="text-primary" />
          <span>{formatCaseId(report.publicId)}</span>
        </Badge>
        <Badge className="bg-primary/10 text-[13px] whitespace-normal" variant="outline">
          <span aria-hidden="true" className="size-1.5 shrink-0 bg-primary" />
          <span className="leading-snug">{category.label}</span>
        </Badge>
        <Badge
          className={cn(
            "text-[13px] whitespace-normal",
            report.verificationLevel === "official_record"
              ? "bg-accent text-accent-foreground"
              : report.verificationLevel === "corroborated" ||
                  report.verificationLevel === "evidence_attached"
                ? "border-success bg-success text-success-foreground dark:bg-success/50 dark:text-success-foreground"
                : "border-border bg-muted/60 text-muted-foreground",
          )}
          variant="outline"
        >
          {hasEvidence ? (
            <BadgeCheck aria-hidden="true" className="text-success" />
          ) : (
            <ShieldCheck aria-hidden="true" />
          )}
          <span className="leading-snug">{verification.label}</span>
        </Badge>
        {report.publishedAt && (
          <span className="ml-auto inline-flex items-center gap-1 text-[13px] font-medium whitespace-nowrap text-muted-foreground">
            <Calendar aria-hidden="true" className="size-3.5 shrink-0" />
            <span>
              প্রকাশ: {formatBnDate(report.publishedAt)} (
              {formatBnPublishedAge(report.publishedAt)})
            </span>
          </span>
        )}
      </div>

      <div className="flex flex-1 flex-col justify-between gap-4 p-4 sm:p-5">
        <div className="space-y-2">
          <Link className="block transition-colors group-hover:text-primary" href={targetHref}>
            <h3 className="line-clamp-2 font-heading text-base leading-snug font-black text-foreground transition-colors group-hover:text-primary sm:text-lg">
              {displayTitle}
            </h3>
          </Link>
          {report.summary ? (
            <p className="line-clamp-2 border-l-2 border-foreground/30 bg-muted/20 py-1 pl-3 text-sm leading-relaxed text-muted-foreground">
              {report.summary}
            </p>
          ) : null}
        </div>

        {/* Meta boxes: institution full-width on phones, 3-up from 560px */}
        <div className="grid grid-cols-2 gap-2 border-t border-border pt-3 min-[560px]:grid-cols-3">
          <MetaBox
            className="col-span-2 min-[560px]:col-span-1"
            icon={<Building2 aria-hidden="true" className="size-3.5 shrink-0 text-primary" />}
            label="প্রতিষ্ঠান ও দপ্তর"
            value={
              institutionUnknown
                ? "অজানা"
                : officeName
                  ? `${institutionName} — ${officeName}`
                  : institutionName
            }
          />
          <MetaBox
            icon={<MapPin aria-hidden="true" className="size-3.5 shrink-0 text-primary" />}
            label="ঘটনার এলাকা"
            value={areaLabel}
          />
          <MetaBox
            className={cn(
              moneyAmount !== undefined && moneyAmount !== null
                ? "border-destructive/40 bg-destructive/5"
                : hasEvidence
                  ? "border-success/30 bg-success/5"
                  : undefined,
            )}
            icon={
              moneyAmount !== undefined && moneyAmount !== null ? (
                <Coins aria-hidden="true" className="size-3.5 shrink-0 text-destructive" />
              ) : hasEvidence ? (
                <FileCheck2 aria-hidden="true" className="size-3.5 shrink-0 text-success" />
              ) : (
                <FileText aria-hidden="true" className="size-3.5 shrink-0 text-muted-foreground" />
              )
            }
            label={moneyLabel}
            labelClassName={cn(
              moneyAmount !== undefined && moneyAmount !== null
                ? "text-destructive/90"
                : hasEvidence
                  ? "text-success"
                  : undefined,
            )}
            value={moneyValue}
            valueClassName={cn(
              "font-black",
              moneyAmount !== undefined && moneyAmount !== null
                ? "text-destructive"
                : hasEvidence
                  ? "text-success"
                  : undefined,
            )}
          />
          <MetaBox
            icon={<Calendar aria-hidden="true" className="size-3.5 shrink-0 text-primary" />}
            label="ঘটনার সময়"
            value={incidentLabel}
          />
          <MetaBox
            className={hasEvidence ? "border-success/30 bg-success/5" : undefined}
            icon={
              <FileCheck2
                aria-hidden="true"
                className={cn(
                  "size-3.5 shrink-0",
                  hasEvidence ? "text-success" : "text-muted-foreground",
                )}
              />
            }
            label="প্রমাণ"
            value={evidenceLabel}
            valueClassName={hasEvidence ? "text-success" : undefined}
          />
        </div>
      </div>

      <div className="flex flex-col gap-2.5 border-t-2 border-foreground bg-background p-3.5 min-[480px]:flex-row min-[480px]:items-center min-[480px]:justify-between sm:px-4">
        <span className="flex items-center gap-1.5 text-sm font-bold text-muted-foreground">
          <span aria-hidden="true" className="size-1.5 shrink-0 bg-primary" />
          <span>নাগরিক সংরক্ষিত রেকর্ড</span>
        </span>
        <Button asChild className="w-full min-[480px]:w-auto">
          <Link href={targetHref}>
            <span>নথি বিস্তারিত দেখুন</span>
            <ArrowUpRight aria-hidden="true" />
          </Link>
        </Button>
      </div>
    </article>
  );
}

function MetaBox({
  icon,
  label,
  value,
  className,
  labelClassName,
  valueClassName,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  className?: string;
  labelClassName?: string;
  valueClassName?: string;
}) {
  return (
    <div
      className={cn(
        "flex min-w-0 flex-col justify-center border border-border bg-background p-2.5",
        className,
      )}
    >
      <span
        className={cn(
          "flex items-center gap-1 text-[13px] font-semibold text-muted-foreground",
          labelClassName,
        )}
      >
        {icon}
        <span className="leading-snug">{label}</span>
      </span>
      <span
        className={cn(
          "mt-1 line-clamp-2 text-sm leading-snug font-bold break-words text-foreground",
          valueClassName,
        )}
        title={value}
      >
        {value}
      </span>
    </div>
  );
}
