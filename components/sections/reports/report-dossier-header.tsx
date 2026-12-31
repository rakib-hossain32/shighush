"use client";

import { toast } from "sonner";
import { useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  BadgeCheck,
  Building2,
  Calendar,
  Check,
  Coins,
  Copy,
  FileCheck2,
  FileText,
  Home,
  MapPin,
  Printer,
  ShieldCheck,
  UserRound,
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
  formatBnNumber,
  formatBnPublishedAge,
  formatCaseId,
} from "@/lib/format";
import type { PublicReport } from "@/services/_shared/types";
import { cn } from "@/lib/utils";

export function ReportDossierHeader({ report }: { report: PublicReport }) {
  const [copied, setCopied] = useState(false);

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
  const money = report.money;
  const moneyAmount = money?.amount;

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
  const office = officeNameBn(report.location?.officeName);

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error("লিংক কপি করা যায়নি। ঠিকানাটি নিজে কপি করুন।");
    }
  };

  const handlePrint = () => {
    if (typeof window !== "undefined") {
      window.print();
    }
  };

  return (
    <section className="border-b-2 border-foreground bg-background">
      <div className="mx-auto max-w-7xl space-y-3.5 px-4 py-4 sm:px-6 sm:py-5 lg:px-8">
        {/* 1. Top Breadcrumb & Back Navigation */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border/70 pb-2 text-sm">
          <nav aria-label="ব্রেডক্রাম্ব" className="flex min-w-0 flex-wrap items-center gap-1.5">
            <Link
              href="/"
              className="inline-flex min-h-11 items-center gap-1.5 px-1 font-bold text-muted-foreground transition-colors hover:text-primary"
            >
              <Home aria-hidden="true" className="size-4" />
              <span>হোম</span>
            </Link>
            <span className="text-muted-foreground/50">/</span>
            <Link
              href="/reports"
              className="inline-flex min-h-11 items-center px-1 font-bold whitespace-nowrap text-muted-foreground transition-colors hover:text-primary"
            >
              অভিযোগের রেকর্ড
            </Link>
            <span className="text-muted-foreground/50">/</span>
            <span className="bg-muted px-2 py-1 text-sm font-bold break-words text-foreground">
              {formatCaseId(report.publicId)}
            </span>
          </nav>

          <div className="flex shrink-0 flex-wrap items-center gap-2">
            <Button
              onClick={handleCopyLink}
              className="px-3.5"
              type="button"
              variant="outline"
            >
              {copied ? (
                <>
                  <Check aria-hidden="true" className="size-4 text-success" />
                  <span>কপি হয়েছে</span>
                </>
              ) : (
                <>
                  <Copy aria-hidden="true" className="size-4 text-primary" />
                  <span>লিংক কপি</span>
                </>
              )}
            </Button>

            <Button
              className="hidden px-3.5 sm:inline-flex"
              onClick={handlePrint}
              type="button"
              variant="outline"
            >
              <Printer aria-hidden="true" />
              <span>প্রিন্ট</span>
            </Button>

            <Link
              href="/reports"
              className="inline-flex min-h-11 items-center gap-1.5 px-1 text-sm font-bold text-muted-foreground transition-colors hover:text-foreground"
            >
              <ArrowLeft aria-hidden="true" className="size-4" />
              <span>সব নথি</span>
            </Link>
          </div>
        </div>

        {/* 2. Dossier Identity Badges: Case ID, Category, Verification & Timestamps */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
            {/* Case ID Stamp */}
            <Badge className="text-[13px] tracking-wider" variant="outline">
              <FileText aria-hidden="true" className="text-primary" />
              <span>নথি: {formatCaseId(report.publicId)}</span>
            </Badge>

            {/* Category Badge */}
            <Badge
              variant="outline"
              className="bg-primary/15 text-[13px] whitespace-normal"
            >
              <span aria-hidden="true" className="size-1.5 shrink-0 bg-primary" />
              <span>{category.label}</span>
            </Badge>

            {/* Verification Status */}
            <Badge
              variant="outline"
              className={cn(
                "text-[13px] whitespace-normal",
                
                report.verificationLevel === "official_record"
                  ? "bg-accent text-accent-foreground"
                  : report.verificationLevel === "corroborated" ||
                      report.verificationLevel === "evidence_attached"
                    ? "border-success bg-success text-success-foreground dark:bg-success/50 dark:text-success-foreground"
                    : "border-border bg-muted/60 text-muted-foreground"
              )}
            >
              {hasEvidence ? (
                <BadgeCheck className="size-3.5 mr-1 text-success shrink-0" />
              ) : (
                <ShieldCheck className="size-3.5 mr-1 shrink-0" />
              )}
              <span>{verification.label}</span>
            </Badge>
          </div>

          {/* Published Time */}
          {report.publishedAt && (
            <span className="inline-flex flex-wrap items-center gap-1.5 text-sm font-medium text-muted-foreground">
              <Calendar aria-hidden="true" className="size-4 text-muted-foreground/70" />
              <span>প্রকাশ: {formatBnDate(report.publishedAt)}</span>
              <span className="hidden sm:inline text-muted-foreground/60">
                ({formatBnPublishedAge(report.publishedAt)})
              </span>
            </span>
          )}
        </div>

        {/* 3. Main Case Title */}
        <h1 className="font-heading text-[22px] leading-snug font-black tracking-tight text-foreground sm:text-3xl lg:text-4xl">
          {report.title}
        </h1>

        {/* 4. Compact Single-Row Context Chips (No giant empty duplicate boxes) */}
        <div className="flex flex-wrap items-center gap-2 pt-0.5 text-sm">
          {/* Institution Chip */}
          <div className="inline-flex max-w-full flex-wrap items-center gap-1.5 border border-foreground/30 bg-muted/30 px-2.5 py-1.5 font-medium break-words text-foreground">
            <Building2 aria-hidden="true" className="size-4 shrink-0 text-primary shrink-0" />
            {report.institution?.slug ? (
              <Link
                href={`/institutions/${report.institution.slug}`}
                className="font-bold break-words underline underline-offset-2 transition-colors hover:text-primary"
              >
                {institutionName}
              </Link>
            ) : (
              <span className="font-bold">
                {institutionUnknown ? "অজানা প্রতিষ্ঠান" : institutionName}
              </span>
            )}
            {office && <span className="text-muted-foreground">({office})</span>}
          </div>

          {/* Area Chip */}
          <div className="inline-flex max-w-full flex-wrap items-center gap-1.5 border border-foreground/30 bg-muted/30 px-2.5 py-1.5 font-medium break-words text-foreground">
            <MapPin aria-hidden="true" className="size-4 shrink-0 text-primary shrink-0" />
            <span>{areaLabel}, শিবচর</span>
          </div>

          {/* Money Chip (if involved) */}
          {moneyAmount !== undefined && moneyAmount !== null && (
            <div className="inline-flex max-w-full flex-wrap items-center gap-1.5 border border-destructive/40 bg-destructive/5 px-2.5 py-1.5 font-bold break-words text-destructive">
              <Coins aria-hidden="true" className="size-4 shrink-0 shrink-0" />
              <span>
                {money?.type === "paid" ? "পরিশোধিত: " : "দাবিকৃত: "}
                {formatBnCurrency(moneyAmount)}
              </span>
            </div>
          )}

          {/* Evidence Chip (if attached) */}
          {hasEvidence && (
            <div className="inline-flex max-w-full flex-wrap items-center gap-1.5 border border-success/40 bg-success/10 px-2.5 py-1.5 font-bold break-words text-success dark:text-success">
              <FileCheck2 aria-hidden="true" className="size-4 shrink-0 shrink-0" />
              <span>{formatBnNumber(evidenceCount)}টি প্রমাণ সংযুক্ত</span>
            </div>
          )}

          {/* Reported Person Chip (if present) */}
          {report.reportedPerson?.name && (
            <div className="inline-flex max-w-full flex-wrap items-center gap-1.5 border border-foreground/30 bg-muted/30 px-2.5 py-1.5 font-medium break-words text-foreground">
              <UserRound aria-hidden="true" className="size-4 shrink-0 text-primary shrink-0" />
              <span className="font-bold">{report.reportedPerson.name}</span>
              {report.reportedPerson.designation && (
                <span className="text-muted-foreground">({report.reportedPerson.designation})</span>
              )}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
