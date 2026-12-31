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
      <div className="mx-auto max-w-7xl px-3.5 py-3 sm:px-6 sm:py-4 lg:px-8 space-y-3">
        {/* 1. Top Breadcrumb & Back Navigation */}
        <div className="flex items-center justify-between gap-2 border-b border-border/70 pb-2 text-xs">
          <nav aria-label="ব্রেডক্রাম্ব" className="flex items-center gap-1.5 min-w-0">
            <Link
              href="/"
              className="inline-flex items-center gap-1 font-bold text-muted-foreground hover:text-primary transition-colors"
            >
              <Home className="size-3 sm:size-3.5" />
              <span className="hidden xs:inline">হোম</span>
            </Link>
            <span className="text-muted-foreground/50">/</span>
            <Link
              href="/reports"
              className="font-bold text-muted-foreground hover:text-primary transition-colors whitespace-nowrap"
            >
              অভিযোগের রেকর্ড
            </Link>
            <span className="text-muted-foreground/50">/</span>
            <span className="font-bold text-foreground bg-muted px-1.5 py-0.5 text-xs sm:text-xs truncate">
              {formatCaseId(report.publicId)}
            </span>
          </nav>

          <div className="flex items-center gap-2 shrink-0">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={handleCopyLink}
              className="h-7 px-2 border border-foreground text-[13px] font-bold shadow-hard-sm hover:bg-muted gap-1 cursor-pointer"
            >
              {copied ? (
                <>
                  <Check className="size-3 text-success" />
                  <span>কপি হয়েছে</span>
                </>
              ) : (
                <>
                  <Copy className="size-3 text-primary" />
                  <span>লিংক কপি</span>
                </>
              )}
            </Button>

            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={handlePrint}
              className="h-7 px-2 border border-foreground text-[13px] font-bold shadow-hard-sm hover:bg-muted gap-1 hidden sm:inline-flex cursor-pointer"
            >
              <Printer className="size-3 text-foreground" />
              <span>প্রিন্ট</span>
            </Button>

            <Link
              href="/reports"
              className="inline-flex items-center gap-1 text-[13px] font-bold text-muted-foreground hover:text-foreground transition-colors ml-1"
            >
              <ArrowLeft className="size-3" />
              <span>সব নথি</span>
            </Link>
          </div>
        </div>

        {/* 2. Dossier Identity Badges: Case ID, Category, Verification & Timestamps */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
            {/* Case ID Stamp */}
            <span className="inline-flex items-center gap-1 border-2 border-foreground bg-background px-2 py-0.5 text-xs font-black tracking-wider text-foreground shadow-hard-sm">
              <FileText className="size-3.5 text-primary shrink-0" />
              <span>নথি: {formatCaseId(report.publicId)}</span>
            </span>

            {/* Category Badge */}
            <Badge
              variant="outline"
              className="border border-foreground bg-primary/15 px-2 py-0.5 text-xs font-bold text-foreground"
            >
              <span className="size-1.5 bg-primary inline-block mr-1.5" />
              <span>{category.label}</span>
            </Badge>

            {/* Verification Status */}
            <Badge
              variant="outline"
              className={cn(
                "border px-2 py-0.5 text-xs font-bold",
                report.verificationLevel === "official_record"
                  ? "border-foreground bg-accent text-accent-foreground shadow-hard-sm"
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
            <span className="inline-flex items-center gap-1 text-xs text-muted-foreground font-medium">
              <Calendar className="size-3.5 text-muted-foreground/70" />
              <span>প্রকাশ: {formatBnDate(report.publishedAt)}</span>
              <span className="hidden sm:inline text-muted-foreground/60">
                ({formatBnPublishedAge(report.publishedAt)})
              </span>
            </span>
          )}
        </div>

        {/* 3. Main Case Title */}
        <h1 className="font-heading text-lg sm:text-2xl lg:text-3xl font-black tracking-tight text-foreground leading-snug">
          {report.title}
        </h1>

        {/* 4. Compact Single-Row Context Chips (No giant empty duplicate boxes) */}
        <div className="flex flex-wrap items-center gap-1.5 sm:gap-2 text-xs pt-0.5">
          {/* Institution Chip */}
          <div className="inline-flex items-center gap-1 border border-foreground/30 bg-muted/30 px-2 py-1 font-medium text-foreground">
            <Building2 className="size-3 text-primary shrink-0" />
            {report.institution?.slug ? (
              <Link
                href={`/institutions/${report.institution.slug}`}
                className="font-bold hover:text-primary transition-colors underline underline-offset-2"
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
          <div className="inline-flex items-center gap-1 border border-foreground/30 bg-muted/30 px-2 py-1 font-medium text-foreground">
            <MapPin className="size-3 text-primary shrink-0" />
            <span>{areaLabel}, শিবচর</span>
          </div>

          {/* Money Chip (if involved) */}
          {moneyAmount !== undefined && moneyAmount !== null && (
            <div className="inline-flex items-center gap-1 border border-destructive/40 bg-destructive/5 px-2 py-1 font-bold text-destructive">
              <Coins className="size-3 shrink-0" />
              <span>
                {money?.type === "paid" ? "পরিশোধিত: " : "দাবিকৃত: "}
                {formatBnCurrency(moneyAmount)}
              </span>
            </div>
          )}

          {/* Evidence Chip (if attached) */}
          {hasEvidence && (
            <div className="inline-flex items-center gap-1 border border-success/40 bg-success/10 px-2 py-1 font-bold text-success dark:text-success">
              <FileCheck2 className="size-3 shrink-0" />
              <span>{formatBnNumber(evidenceCount)}টি প্রমাণ সংযুক্ত</span>
            </div>
          )}

          {/* Reported Person Chip (if present) */}
          {report.reportedPerson?.name && (
            <div className="inline-flex items-center gap-1 border border-foreground/30 bg-muted/30 px-2 py-1 font-medium text-foreground">
              <UserRound className="size-3 text-primary shrink-0" />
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
