import Link from "next/link";
import { BarChart3, CheckCircle, Shield } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { CardContent } from "@/components/ui/card";
import {
  REPORT_CATEGORY_META,
  REPORT_STATUS_META,
  VERIFICATION_LEVEL_META,
  type ReportCategory,
  type ReportStatus,
  type VerificationLevel,
} from "@/lib/domain/enums";
import { formatBnCount, formatBnDate, formatBnNumber } from "@/lib/format";
import type {
  InstitutionMetrics,
  PublicReport,
} from "@/services/_shared/types";
import {
  MutedText,
  PanelHeader,
  PanelTitle,
  SectionCard,
} from "@/components/sections/shared/section-primitives";

function countBy<T extends string>(
  reports: PublicReport[],
  pick: (report: PublicReport) => T,
): Array<{ key: T; count: number }> {
  const counts = new Map<T, number>();
  for (const report of reports) {
    const key = pick(report);
    counts.set(key, (counts.get(key) ?? 0) + 1);
  }
  return [...counts.entries()]
    .map(([key, count]) => ({ key, count }))
    .sort((a, b) => b.count - a.count);
}

/**
 * Breakdown analysis. Backend aggregates win; when they are absent but
 * reports are listed below, the breakdown is computed from those listed
 * reports and labelled as exactly that sample — it must never claim
 * "কোনো প্রকাশিত রিপোর্ট পাওয়া যায়নি" under a visible report list.
 */
export function InstitutionReportAnalysis({
  reports,
  metrics,
  institutionSlug,
}: {
  reports: PublicReport[];
  metrics?: InstitutionMetrics;
  institutionSlug?: string;
}) {
  const sampleNote =
    reports.length > 0
      ? `নিচে তালিকাভুক্ত সাম্প্রতিক ${formatBnNumber(reports.length)}টি রিপোর্টের ভিত্তিতে`
      : null;

  const categories: Array<{ category: ReportCategory; count: number }> =
    metrics?.byCategory?.length
      ? [...metrics.byCategory].sort((a, b) => b.count - a.count)
      : countBy(reports, (report) => report.category).map((row) => ({
          category: row.key,
          count: row.count,
        }));
  const categoryIsSample = !metrics?.byCategory?.length && reports.length > 0;
  const maxCount = Math.max(1, ...categories.map((c) => c.count));

  const verificationMix: Array<{ level: VerificationLevel; count: number }> =
    metrics?.byVerification?.length
      ? metrics.byVerification
      : countBy(reports, (report) => report.verificationLevel).map((row) => ({
          level: row.key,
          count: row.count,
        }));

  const statusMix: Array<{ status: ReportStatus; count: number }> =
    metrics?.byStatus?.length
      ? metrics.byStatus
      : countBy(reports, (report) => report.status).map((row) => ({
          status: row.key,
          count: row.count,
        }));

  const trend = metrics?.trend ?? [];
  const trendMax = Math.max(1, ...trend.map((bucket) => bucket.count));
  const knownZero =
    metrics?.totalReports === 0 && reports.length === 0;

  const categoryHref = (category: ReportCategory) =>
    institutionSlug
      ? `/reports?institution=${encodeURIComponent(institutionSlug)}&category=${category}`
      : `/reports?category=${category}`;

  return (
    <SectionCard flush>
      <PanelHeader layout="row" density="row">
        <div>
          <div className="flex items-center gap-1.5 text-[13px] font-bold uppercase tracking-wider text-primary">
            <BarChart3 className="size-3.5" />
            <span>অভিযোগের ধরনভিত্তিক বিশ্লেষণ</span>
          </div>
          <PanelTitle size="lg" className="mt-1">
            কোন বিষয়ে নাগরিক প্রতিবেদন এসেছে
          </PanelTitle>
          {categoryIsSample && sampleNote && (
            <MutedText size="small" className="mt-1">
              {sampleNote} — সম্পূর্ণ হিসাব সার্ভার থেকে এলে এখানে বদলে যাবে।
            </MutedText>
          )}
        </div>
        <Badge variant="outline">
          <span>পরিসংখ্যান চিত্র</span>
        </Badge>
      </PanelHeader>

      <CardContent className="space-y-6 p-4 sm:p-6">
        {categories.length > 0 ? (
          <>
            <div className="space-y-4">
              {categories.map(({ category, count }) => {
                const catMeta = REPORT_CATEGORY_META[category] || {
                  label: category,
                };
                const percentage = Math.round((count / maxCount) * 100);
                return (
                  <div key={category} className="space-y-1.5">
                    <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
                      <Link
                        className="font-bold text-foreground transition-colors hover:text-primary hover:underline"
                        href={categoryHref(category)}
                      >
                        {catMeta.label}
                      </Link>
                      <span className="border border-border bg-background px-2 py-1 text-[13px] font-bold">
                        {formatBnCount(count)}
                      </span>
                    </div>
                    <Progress
                      aria-label={`${catMeta.label}: ${formatBnCount(count)}`}
                      className="[&_[data-slot=progress-track]]:h-3"
                      value={percentage}
                    />
                  </div>
                );
              })}
            </div>

            {statusMix.length > 0 && (
              <div className="border-t-2 border-border pt-5">
                <div className="mb-3 flex items-center gap-1.5 text-[13px] font-bold uppercase tracking-wider text-primary">
                  <CheckCircle className="size-3.5" />
                  <span>রিপোর্টের অবস্থা অনুযায়ী</span>
                </div>
                <ul className="flex flex-wrap gap-1.5">
                  {statusMix.map((row) => (
                    <li key={row.status}>
                      <Badge variant="secondary">
                        {REPORT_STATUS_META[row.status]?.label ?? row.status}
                        <span className="font-mono">
                          {formatBnNumber(row.count)}টি
                        </span>
                      </Badge>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {verificationMix.length > 0 && (
              <div className="border-t-2 border-border pt-5">
                <div className="mb-3 flex items-center gap-1.5 text-[13px] font-bold uppercase tracking-wider text-primary">
                  <Shield className="size-3.5" />
                  <span>যাচাইয়ের স্তরভিত্তিক বিন্যাস</span>
                </div>
                <div className="grid grid-cols-1 gap-2.5 min-[560px]:grid-cols-2">
                  {verificationMix.map(({ level, count }) => {
                    const verMeta = VERIFICATION_LEVEL_META[level] || {
                      label: level,
                    };
                    return (
                      <div
                        key={level}
                        className="flex min-h-11 items-center justify-between gap-3 border border-border bg-background p-3"
                      >
                        <div className="flex items-center gap-2">
                          <CheckCircle className="size-3.5 shrink-0 text-primary" />
                          <span className="text-sm leading-snug font-medium text-foreground">
                            {verMeta.label}
                          </span>
                        </div>
                        <Badge variant="secondary">
                          {formatBnNumber(count)}
                        </Badge>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {trend.length > 1 && (
              <div className="border-t-2 border-border pt-5">
                <div className="mb-3 flex items-center gap-1.5 text-[13px] font-bold uppercase tracking-wider text-primary">
                  <BarChart3 className="size-3.5" />
                  <span>সময়ের ধারা</span>
                </div>
                <div
                  aria-hidden="true"
                  className="flex h-28 items-end gap-1.5 border-b-2 border-foreground"
                >
                  {trend.slice(-12).map((bucket, index) => (
                    <div
                      className="flex h-full min-w-0 flex-1 flex-col items-center justify-end gap-1"
                      key={`${bucket.period}-${index}`}
                      title={`${formatBnDate(bucket.period)}: ${formatBnNumber(bucket.count)}টি`}
                    >
                      <span className="text-[11px] font-bold text-muted-foreground">
                        {formatBnNumber(bucket.count)}
                      </span>
                      <div
                        className="w-full max-w-10 border-2 border-foreground bg-secondary"
                        style={{
                          height: `${Math.max(4, Math.round((bucket.count / trendMax) * 100))}%`,
                        }}
                      />
                    </div>
                  ))}
                </div>
                <ul className="sr-only">
                  {trend.map((bucket, index) => (
                    <li key={`sr-${bucket.period}-${index}`}>
                      {formatBnDate(bucket.period)}:{" "}
                      {formatBnNumber(bucket.count)}টি প্রকাশিত রিপোর্ট
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </>
        ) : (
          <div className="border border-dashed border-border bg-muted/20 p-5 text-center text-sm leading-relaxed text-muted-foreground">
            {knownZero
              ? "এই প্রতিষ্ঠানের নামে এখনো কোনো প্রকাশিত রিপোর্ট নেই।"
              : "ধরনভিত্তিক বিশ্লেষণের তথ্য এখনো পাওয়া যায়নি — রিপোর্ট নেই বলে ধরে নেওয়া যাবে না।"}
          </div>
        )}

        <div className="border-t border-border pt-3">
          <MutedText>
            * একই ঘটনার একাধিক রিপোর্টকে স্বতন্ত্র প্রমাণ হিসেবে গণ্য করা হয় না; তথ্যের
            সত্যতা নিশ্চিত করার জন্য প্রমাণপত্র ও স্বতন্ত্র যাচাই-স্তর আলাদা করে মূল্যায়ন করা হয়।
          </MutedText>
        </div>
      </CardContent>
    </SectionCard>
  );
}
