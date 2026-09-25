import Link from "next/link";
import {
  ArrowUpRight,
  Building2,
  Calendar,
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

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { areaName } from "@/lib/domain/geo";
import { organizationKindLabel } from "@/lib/domain/institution-groups";
import { formatBnNumber, formatBnRelative } from "@/lib/format";
import type { Institution } from "@/services/_shared/types";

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
  const totalReports = metrics?.totalReports ?? 0;
  const recentReports = metrics?.recentReports ?? 0;
  const evidenceRatePercent = metrics?.evidenceRate
    ? Math.round(metrics.evidenceRate * 100)
    : 0;

  return (
    <Card className="group relative flex flex-col justify-between overflow-hidden rounded-none border-2 border-foreground bg-card p-0 shadow-[2px_2px_0_var(--foreground)] sm:shadow-[3px_3px_0_var(--foreground)] transition-all duration-200 hover:-translate-y-0.5 hover:border-foreground hover:shadow-[4px_4px_0_var(--foreground)] sm:hover:shadow-[5px_5px_0_var(--foreground)] ring-0">
      {/* Top Banner: Dossier Stamp & Official Seal */}
      <CardHeader className="flex flex-row items-center justify-between gap-1.5 border-b-2 border-foreground bg-muted/60 p-1.5 min-[400px]:p-2 sm:px-4 sm:py-2.5">
        {/* Left Stamp: Official Tag */}
        <div className="flex items-center min-w-0">
          <span className="inline-flex items-center gap-1 border border-foreground sm:border-2 bg-background px-1.5 py-0.5 text-[9px] min-[400px]:text-[10px] sm:text-[11px] font-black tracking-wider text-foreground shadow-[0.5px_0.5px_0_var(--foreground)] sm:shadow-[1px_1px_0_var(--foreground)] truncate">
            <span className="size-1 sm:size-1.5 bg-primary shrink-0 inline-block" />
            <span className="truncate">{organizationKindLabel(institution.organizationKind)}</span>
          </span>
        </div>

        {/* Right Stamp: Verification / Registry Status */}
        <div className="shrink-0">
          {isReportedName ? (
            <span className="inline-flex items-center gap-0.5 sm:gap-1 border border-amber-600 bg-amber-500/20 px-1 min-[400px]:px-1.5 py-0.5 text-[8px] min-[400px]:text-[9px] sm:text-[10px] font-black text-amber-950 dark:text-amber-300">
              <ShieldAlert className="size-2.5 sm:size-3 shrink-0 text-amber-700 dark:text-amber-400" />
              <span className="hidden min-[360px]:inline">রিপোর্টে নাম</span>
            </span>
          ) : (
            <span className="inline-flex items-center gap-0.5 sm:gap-1 border sm:border-2 border-foreground bg-accent px-1 min-[400px]:px-1.5 py-0.5 text-[8px] min-[400px]:text-[9px] sm:text-[10px] font-black text-accent-foreground shadow-[0.5px_0.5px_0_var(--foreground)] sm:shadow-[1px_1px_0_var(--foreground)]">
              <ShieldCheck className="size-2.5 sm:size-3 shrink-0" />
              <span>রেজিস্ট্রি</span>
            </span>
          )}
        </div>
      </CardHeader>

      {/* Main Identity & Content Body */}
      <CardContent className="flex flex-1 flex-col justify-between space-y-2.5 min-[400px]:space-y-3 sm:space-y-4 p-2.5 min-[400px]:p-3 sm:p-5">
        {/* Monogram + Title + Area */}
        <div className="flex items-start gap-2 min-[400px]:gap-2.5 sm:gap-3.5">
          {/* Tactile Civic Emblem Box */}
          <div className="grid size-8 min-[400px]:size-9 sm:size-11 shrink-0 place-items-center border-2 border-foreground bg-primary/10 text-primary shadow-[1px_1px_0_var(--foreground)] sm:shadow-[2px_2px_0_var(--foreground)] transition-all group-hover:bg-primary group-hover:text-foreground">
            <InstitutionIcon
              kind={institution.organizationKind}
              category={institution.category}
              className="size-4 min-[400px]:size-5 sm:size-6 transition-transform group-hover:scale-110"
            />
          </div>

          <div className="min-w-0 flex-1">
            <Link
              href={targetHref}
              className="block group-hover:text-primary transition-colors"
            >
              <CardTitle className="font-heading text-xs min-[400px]:text-sm sm:text-base font-black leading-snug text-foreground group-hover:text-primary line-clamp-2 transition-colors">
                {institution.nameBn}
              </CardTitle>
            </Link>

            <div className="flex items-center gap-1 text-[10px] min-[400px]:text-[11px] text-muted-foreground pt-0.5 truncate">
              <MapPin className="size-2.5 min-[400px]:size-3 text-primary shrink-0" />
              <span className="truncate font-semibold text-foreground">
                {areaName(institution.location?.area)}
              </span>
            </div>
          </div>
        </div>

        {/* Forensic Intelligence Bento Stats */}
        <div className="space-y-1.5 sm:space-y-2 border-t border-border/80 pt-2 sm:pt-3">
          {/* 2-Column Micro Stats Blocks */}
          <div className="grid grid-cols-2 gap-1.5 sm:gap-2">
            {/* Reports Stat Tile */}
            <div className="border border-border sm:border-2 bg-background p-1.5 min-[400px]:p-2 sm:p-2.5 transition-colors group-hover:border-foreground/60">
              <div className="flex items-center justify-between">
                <span className="text-[9px] min-[400px]:text-[10px] font-bold text-muted-foreground flex items-center gap-1 truncate">
                  <FileText className="size-2.5 sm:size-3 text-primary shrink-0" />
                  <span className="truncate">মোট রিপোর্ট</span>
                </span>
                <span className="size-1 sm:size-1.5 rounded-full bg-primary shrink-0" />
              </div>
              <p className="mt-1 font-heading text-base min-[400px]:text-lg sm:text-2xl font-black text-foreground leading-none">
                {formatBnNumber(totalReports)}
              </p>
            </div>

            {/* Recent 90 Days Tile */}
            <div className="border border-border sm:border-2 bg-background p-1.5 min-[400px]:p-2 sm:p-2.5 transition-colors group-hover:border-foreground/60">
              <div className="flex items-center justify-between">
                <span className="text-[9px] min-[400px]:text-[10px] font-bold text-muted-foreground flex items-center gap-1 truncate">
                  <Clock3 className="size-2.5 sm:size-3 text-primary shrink-0" />
                  <span className="truncate">গত ৯০ দিন</span>
                </span>
                {recentReports > 0 && (
                  <span className="size-1 sm:size-1.5 rounded-full bg-emerald-600 animate-pulse shrink-0" />
                )}
              </div>
              <p className="mt-1 font-heading text-base min-[400px]:text-lg sm:text-2xl font-black text-foreground leading-none">
                {formatBnNumber(recentReports)}
              </p>
            </div>
          </div>

          {/* Credibility & Evidence Bar */}
          <div className="border border-border bg-muted/40 p-1.5 min-[400px]:p-2 text-xs">
            <div className="flex items-center justify-between text-[9px] min-[400px]:text-[10px] sm:text-[11px] mb-1">
              <span className="flex items-center gap-1 font-bold text-foreground truncate">
                <FileCheck2 className="size-2.5 sm:size-3 text-emerald-600 shrink-0" />
                <span className="truncate">প্রমাণ হার</span>
              </span>
              <span className="font-mono font-black text-foreground shrink-0">
                {formatBnNumber(evidenceRatePercent)}%
              </span>
            </div>

            {/* Micro Progress Bar */}
            <div className="h-1 sm:h-1.5 w-full border border-foreground/30 bg-background overflow-hidden">
              <div
                className="h-full bg-emerald-600 transition-all duration-500"
                style={{ width: `${evidenceRatePercent}%` }}
              />
            </div>
          </div>
        </div>
      </CardContent>

      {/* Footer Action Strip */}
      <CardFooter className="flex items-center justify-between gap-1.5 border-t-2 border-foreground bg-background p-2 min-[400px]:p-2.5 sm:p-3 rounded-none">
        <span className="hidden min-[480px]:inline text-[10px] sm:text-[11px] font-black text-muted-foreground truncate">
          {isReportedName ? "অস্থায়ী প্রোফাইল" : "রেজিস্ট্রি নথি"}
        </span>

        <Button
          asChild
          size="sm"
          className="w-full min-[480px]:w-auto rounded-none border border-foreground sm:border-2 bg-primary px-2 min-[400px]:px-2.5 sm:px-3.5 py-1 sm:py-1.5 h-6 min-[400px]:h-7 sm:h-8 text-[10px] min-[400px]:text-[11px] sm:text-xs font-black text-foreground shadow-[1px_1px_0_var(--foreground)] sm:shadow-[2px_2px_0_var(--foreground)] hover:translate-x-0.5 hover:translate-y-0.5 hover:shadow-none transition-all cursor-pointer"
        >
          <Link href={targetHref} className="inline-flex items-center justify-center gap-1">
            <span>প্রোফাইল দেখুন</span>
            <ArrowUpRight className="size-3 sm:size-3.5" />
          </Link>
        </Button>
      </CardFooter>
    </Card>
  );
}
