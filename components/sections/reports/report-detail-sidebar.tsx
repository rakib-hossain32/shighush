import type { ReactNode } from "react";
import Link from "next/link";
import {
  ArrowUpRight,
  BadgeCheck,
  Banknote,
  Building2,
  CalendarDays,
  FileText,
  Landmark,
  MapPin,
  UserRound,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { CardContent } from "@/components/ui/card";
import {
  REPORT_CATEGORY_META,
  VERIFICATION_LEVEL_META,
} from "@/lib/domain/enums";
import { areaName } from "@/lib/domain/geo";
import { officeNameBn } from "@/lib/domain/office-name";
import {
  formatBnCurrency,
  formatBnDateWithPrecision,
  formatCaseId,
} from "@/lib/format";
import type { PublicReport } from "@/services/_shared/types";
import { cn } from "@/lib/utils";
import { PanelHeader, PanelTitle, SectionCard } from "@/components/sections/shared/section-primitives";

export function ReportDetailSidebar({ report }: { report: PublicReport }) {
  const money = report.money;
  const moneyAmount = money?.amount;
  const overcharge =
    moneyAmount !== undefined && money?.officialFee !== undefined
      ? moneyAmount - money.officialFee
      : undefined;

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

  return (
    <aside className="space-y-4 lg:sticky lg:top-20">
      {/* 1. Official Dossier Ledger Card — Balanced Key-Value Rows (No Empty Dead Space) */}
      <SectionCard>
        <PanelHeader>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="grid size-8 shrink-0 place-items-center border border-foreground bg-primary/20 text-primary">
                <FileText className="size-3.5" />
              </span>
              <PanelTitle>
                নথি সারসংক্ষেপ ও রেকর্ড
              </PanelTitle>
            </div>
            <span className="text-[13px] font-mono font-black text-foreground bg-background border border-foreground px-1.5 py-0.5 shadow-hard-sm">
              {formatCaseId(report.publicId)}
            </span>
          </div>
        </PanelHeader>

        <CardContent className="divide-y divide-border p-4 text-sm">
          {/* Row: Verification Level */}
          <MetaRow icon={<BadgeCheck className="size-3.5 text-primary" />} label="যাচাইয়ের স্তর">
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
              {verification.label}
            </Badge>
          </MetaRow>

          {/* Row: Category */}
          <MetaRow icon={<Landmark className="size-3.5 text-primary" />} label="অভিযোগের ধরন">
            <span className="font-black text-foreground">{category.label}</span>
          </MetaRow>

          {/* Row: Incident Date */}
          <MetaRow icon={<CalendarDays className="size-3.5 text-primary" />} label="ঘটনার সময়">
            <span className="font-bold text-foreground">
              {formatBnDateWithPrecision(
                report.incidentDate?.from,
                report.incidentDate?.precision ?? "unknown"
              )}
            </span>
          </MetaRow>

          {/* Row: Institution */}
          <MetaRow icon={<Building2 className="size-3.5 text-primary" />} label="প্রতিষ্ঠান ও দপ্তর">
            <div className="min-w-0">
              {report.institution?.slug ? (
                <Link
                  href={`/institutions/${report.institution.slug}`}
                  className="inline-flex min-h-11 items-center gap-1 font-bold break-words text-foreground underline underline-offset-2 transition-colors hover:text-primary"
                >
                  <span>{report.institution.nameBn}</span>
                  <ArrowUpRight className="size-3 shrink-0" />
                </Link>
              ) : (
                <span
                  className={cn(
                    "font-bold",
                    institutionUnknown ? "text-muted-foreground" : "text-foreground"
                  )}
                >
                  {institutionUnknown ? "অজানা প্রতিষ্ঠান" : institutionName}
                </span>
              )}
              {office && (
                <span className="block text-[13px] text-muted-foreground mt-0.5">
                  শাখা: {office}
                </span>
              )}
            </div>
          </MetaRow>

          {/* Row: Reported Person (if present) */}
          {report.reportedPerson && (
            <MetaRow icon={<UserRound className="size-3.5 text-primary" />} label="উল্লিখিত ব্যক্তি">
              <div className="min-w-0">
                {report.reportedPerson.slug ? (
                  <Link
                    href={`/people/${report.reportedPerson.slug}`}
                    className="inline-flex min-h-11 items-center gap-1 font-black break-words text-foreground underline underline-offset-2 transition-colors hover:text-primary"
                  >
                    <span>
                      {report.reportedPerson.name ||
                        report.reportedPerson.designation ||
                        "ব্যক্তি-প্রোফাইল"}
                    </span>
                    <ArrowUpRight className="size-3 shrink-0" />
                  </Link>
                ) : (
                  <span className="font-black text-foreground">
                    {report.reportedPerson.name || report.reportedPerson.designation}
                  </span>
                )}
                {report.reportedPerson.name && report.reportedPerson.designation && (
                  <span className="block text-[13px] text-muted-foreground mt-0.5">
                    পদবি: {report.reportedPerson.designation}
                  </span>
                )}
              </div>
            </MetaRow>
          )}

          {/* Row: Location */}
          <MetaRow icon={<MapPin className="size-3.5 text-primary" />} label="ঘটনাস্থল">
            <div className="min-w-0">
              <span className="font-bold text-foreground">{areaLabel}</span>
              <span className="block text-[13px] text-muted-foreground">
                শিবচর, মাদারীপুর
              </span>
            </div>
          </MetaRow>

          {/* Row: Financial Ledger */}
          {moneyAmount !== undefined && moneyAmount !== null && (
            <div className="space-y-2 py-3">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-1.5 text-sm font-bold text-destructive">
                  <Banknote className="size-3.5" />
                  <span>{money?.type === "paid" ? "পরিশোধিত অর্থ" : "দাবিকৃত অর্থ"}</span>
                </div>
                <span className="text-base font-black text-destructive">
                  {formatBnCurrency(moneyAmount)}
                </span>
              </div>

              {money?.officialFee !== undefined && (
                <div className="space-y-1.5 border border-destructive/20 bg-destructive/5 p-3 text-sm">
                  <div className="flex items-center justify-between text-muted-foreground">
                    <span>সরকারি নির্ধারিত ফি:</span>
                    <span className="font-bold text-foreground">{formatBnCurrency(money.officialFee)}</span>
                  </div>
                  {overcharge !== undefined && overcharge > 0 && (
                    <div className="flex items-center justify-between font-black text-destructive border-t border-destructive/20 pt-1">
                      <span>অতিরিক্ত দাবি / ঘুষ:</span>
                      <span>{formatBnCurrency(overcharge)}</span>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
        </CardContent>
      </SectionCard>
    </aside>
  );
}

function MetaRow({
  icon,
  label,
  children,
}: {
  icon: ReactNode;
  label: string;
  children: ReactNode;
}) {
  return (
    <div className="grid gap-1 py-3 first:pt-0 last:pb-0">
      <div className="flex items-center gap-1.5 text-[13px] font-bold text-muted-foreground">
        {icon}
        <span>{label}</span>
      </div>
      <div className="min-w-0 text-sm font-bold break-words text-foreground">
        {children}
      </div>
    </div>
  );
}
