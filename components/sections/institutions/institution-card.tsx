import Link from "next/link";
import {
  ArrowUpRight,
  Building2,
  Clock3,
  FileCheck2,
  FileText,
  GraduationCap,
  Hospital,
  Landmark,
  MapPin,
  Shield,
  ShieldAlert,
  ShieldCheck,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { CardContent } from "@/components/ui/card";
import { areaName } from "@/lib/domain/geo";
import { organizationKindLabel } from "@/lib/domain/institution-groups";
import { formatBnCurrency, formatBnDate, formatBnNumber, formatBnPercent } from "@/lib/format";
import { REPORT_CATEGORY_META } from "@/lib/domain/enums";
import type { Institution } from "@/services/_shared/types";
import { MetricTile, PanelFooter, PanelHeader, PanelTitle, SectionCard } from "@/components/sections/shared/section-primitives";

function InstitutionIcon({
  kind,
  category,
  className,
}: {
  kind?: string;
  category?: string;
  className?: string;
}) {
  const k = kind?.toLowerCase() || "";
  const c = category?.toLowerCase() || "";
  if (k === "hospital" || c.includes("স্বাস্থ্য") || c.includes("health")) {
    return <Hospital className={className} />;
  }
  if (k === "education" || c.includes("শিক্ষা") || c.includes("education")) {
    return <GraduationCap className={className} />;
  }
  if (k === "police_station" || c.includes("আইন") || c.includes("police")) {
    return <Shield className={className} />;
  }
  if (
    k === "union_parishad" ||
    k === "ac_land_office" ||
    c.includes("ভূমি") ||
    c.includes("land")
  ) {
    return <Landmark className={className} />;
  }
  return <Building2 className={className} />;
}

export function InstitutionCard({ institution }: { institution: Institution }) {
  const metrics = institution.metrics;
  const isReportedName = institution.source === "reported_name";
  const targetHref = `/institutions/${institution.slug}`;
  // Absent aggregate ≠ zero: undefined renders "—", never a fake ০/০%.
  const totalReports = metrics?.totalReports;
  const recentReports = metrics?.recentReports;
  const evidenceRate = metrics?.evidenceRate;
  const evidenceRatePercent =
    evidenceRate !== undefined ? Math.round(evidenceRate * 100) : null;
  const topCategory = metrics?.byCategory?.[0];
  const money = metrics?.money;
  const moneyLine =
    money?.requested !== undefined || money?.paid !== undefined
      ? [
          money.requested !== undefined
            ? `চাওয়া ${formatBnCurrency(money.requested)}`
            : null,
          money.paid !== undefined
            ? `দেওয়া ${formatBnCurrency(money.paid)}`
            : null,
        ]
          .filter(Boolean)
          .join(" · ")
      : metrics?.reportedAmount !== undefined && metrics.reportedAmount > 0
        ? `উল্লিখিত ${formatBnCurrency(metrics.reportedAmount)}`
        : null;

  return (
    <SectionCard flush interactive className="group relative justify-between">
      {/* Top Banner: Dossier Stamp & Official Seal */}
      <PanelHeader layout="row" tone="strong" density="chip" className="gap-2">
        {/* Left Stamp: Official Tag */}
        <div className="flex items-center min-w-0">
          <Badge className="max-w-full text-[13px] whitespace-normal" variant="outline">
            <span className="size-1.5 shrink-0 bg-primary" />
            <span className="leading-snug">{organizationKindLabel(institution.organizationKind)}</span>
          </Badge>
        </div>

        {/* Right Stamp: Verification / Registry Status */}
        <div className="shrink-0">
          {isReportedName ? (
            <Badge className="border-warning bg-warning/20 text-[13px] text-warning" variant="outline">
              <ShieldAlert aria-hidden="true" />
              <span>রিপোর্টে নাম</span>
            </Badge>
          ) : (
            <Badge className="bg-accent text-[13px] text-accent-foreground" variant="outline">
              <ShieldCheck aria-hidden="true" />
              <span>রেজিস্ট্রি</span>
            </Badge>
          )}
        </div>
      </PanelHeader>

      {/* Main Identity & Content Body */}
      <CardContent className="flex flex-1 flex-col justify-between gap-4 p-4 sm:p-5">
        {/* Monogram + Title + Area */}
        <div className="flex items-start gap-3">
          {/* Tactile Civic Emblem Box */}
          <div className="grid size-11 shrink-0 place-items-center border-2 border-foreground bg-primary/10 text-primary shadow-hard-sm transition-all group-hover:bg-primary group-hover:text-primary-foreground">
            <InstitutionIcon
              kind={institution.organizationKind}
              category={institution.category}
              className="size-5 transition-transform group-hover:scale-110 sm:size-6"
            />
          </div>

          <div className="min-w-0 flex-1">
            <Link
              href={targetHref}
              className="block group-hover:text-primary transition-colors"
            >
              <PanelTitle className="line-clamp-2 leading-snug transition-colors group-hover:text-primary sm:text-lg">
                {institution.nameBn}
              </PanelTitle>
            </Link>

            <div className="flex items-center gap-1.5 pt-1 text-sm text-muted-foreground">
              <MapPin aria-hidden="true" className="size-4 shrink-0 text-primary" />
              <span className="font-semibold break-words text-foreground">
                {areaName(institution.location?.area)}
              </span>
            </div>
          </div>
        </div>

        {/* Forensic Intelligence Bento Stats */}
        <div className="space-y-2 border-t-2 border-border pt-3">
          {/* 2-Column Micro Stats Blocks */}
          <div className="grid grid-cols-2 gap-2">
            {/* Reports Stat Tile */}
            <MetricTile>
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-1.5 text-[13px] font-bold text-muted-foreground">
                  <FileText aria-hidden="true" className="size-3.5 shrink-0 text-primary" />
                  <span className="leading-snug">মোট রিপোর্ট</span>
                </span>
                <span aria-hidden="true" className="size-1.5 shrink-0 rounded-full bg-primary" />
              </div>
              <p className="mt-1.5 font-heading text-2xl leading-none font-black text-foreground">
                {totalReports !== undefined ? formatBnNumber(totalReports) : "—"}
              </p>
            </MetricTile>

            {/* Recent 90 Days Tile */}
            <MetricTile>
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-1.5 text-[13px] font-bold text-muted-foreground">
                  <Clock3 aria-hidden="true" className="size-3.5 shrink-0 text-primary" />
                  <span className="leading-snug">গত ৯০ দিন</span>
                </span>
                {recentReports !== undefined && recentReports > 0 && (
                  <span aria-hidden="true" className="size-1.5 shrink-0 animate-pulse rounded-full bg-success" />
                )}
              </div>
              <p className="mt-1.5 font-heading text-2xl leading-none font-black text-foreground">
                {recentReports !== undefined ? formatBnNumber(recentReports) : "—"}
              </p>
            </MetricTile>
          </div>

          {/* Evidence / response rates — only when the backend sent them */}
          {evidenceRatePercent !== null ? (
            <MetricTile className="bg-muted/40">
              <div className="mb-1.5 flex items-center justify-between text-sm">
                <span className="flex items-center gap-1.5 font-bold text-foreground">
                  <FileCheck2 aria-hidden="true" className="size-4 shrink-0 text-success" />
                  <span>প্রমাণ হার</span>
                </span>
                <span className="font-mono font-black text-foreground shrink-0">
                  {formatBnPercent(evidenceRate)}
                </span>
              </div>
              <Progress
                aria-label={`প্রমাণ হার ${formatBnPercent(evidenceRate)}`}
                className="[&_[data-slot=progress-track]]:h-2.5"
                indicatorClassName="bg-success"
                value={evidenceRatePercent}
              />
              {metrics?.responseRate !== undefined && (
                <p className="mt-1.5 text-[13px] text-muted-foreground">
                  প্রতিষ্ঠানের জবাবের হার {formatBnPercent(metrics.responseRate)}
                </p>
              )}
            </MetricTile>
          ) : (
            <p className="border border-dashed border-border bg-muted/20 px-3 py-2 text-[13px] text-muted-foreground">
              প্রমাণ ও জবাবের হার এখনো পাওয়া যায়নি — শূন্য বলে ধরে নেওয়া যাবে না।
            </p>
          )}

          {(topCategory || moneyLine || metrics?.lastPublishedAt) && (
            <div className="space-y-1 text-[13px] leading-relaxed text-muted-foreground">
              {topCategory && (
                <p>
                  প্রধান অভিযোগ:{" "}
                  <strong className="text-foreground">
                    {REPORT_CATEGORY_META[topCategory.category].label}
                  </strong>{" "}
                  ({formatBnNumber(topCategory.count)}টি)
                </p>
              )}
              {moneyLine && <p>অর্থ: {moneyLine}</p>}
              {metrics?.lastPublishedAt && (
                <p>
                  সর্বশেষ প্রকাশিত রিপোর্ট:{" "}
                  {formatBnDate(metrics.lastPublishedAt)}
                </p>
              )}
            </div>
          )}
        </div>
      </CardContent>

      {/* Footer Action Strip */}
      <PanelFooter className="flex-col gap-2.5 bg-background p-3.5 min-[480px]:flex-row min-[480px]:items-center min-[480px]:justify-between sm:px-4">
        <span className="text-sm font-bold text-muted-foreground">
          {isReportedName ? "অস্থায়ী প্রোফাইল" : "রেজিস্ট্রি নথি"}
        </span>

        <Button asChild className="w-full min-[480px]:w-auto">
          <Link href={targetHref}>
            <span>প্রোফাইল দেখুন</span>
            <ArrowUpRight aria-hidden="true" />
          </Link>
        </Button>
      </PanelFooter>
    </SectionCard>
  );
}
