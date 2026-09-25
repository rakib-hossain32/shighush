import { BarChart3, CheckCircle, Shield } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  REPORT_CATEGORY_META,
  VERIFICATION_LEVEL_META,
} from "@/lib/domain/enums";
import { formatBnCount, formatBnNumber } from "@/lib/format";
import type {
  InstitutionMetrics,
  PublicReport,
} from "@/services/_shared/types";

export function InstitutionReportAnalysis({
  reports,
  metrics,
}: {
  reports: PublicReport[];
  metrics?: InstitutionMetrics;
}) {
  const categories = (metrics?.byCategory ?? [])
    .slice()
    .sort((a, b) => b.count - a.count);
  const maxCount = Math.max(1, ...categories.map((c) => c.count));

  const verificationMix = Object.entries(
    reports.reduce<Record<string, number>>((acc, report) => {
      acc[report.verificationLevel] = (acc[report.verificationLevel] ?? 0) + 1;
      return acc;
    }, {}),
  ) as Array<[keyof typeof VERIFICATION_LEVEL_META, number]>;

  return (
    <Card className="rounded-none border-2 border-foreground bg-card p-0 shadow-[3px_3px_0_var(--foreground)] ring-0">
      <CardHeader className="flex flex-row items-center justify-between gap-3 border-b-2 border-foreground bg-muted/40 p-4 sm:px-6 sm:py-3.5">
        <div>
          <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-primary">
            <BarChart3 className="size-3.5" />
            <span>অভিযোগের ধরনভিত্তিক বিশ্লেষণ</span>
          </div>
          <CardTitle className="mt-1 font-heading text-lg sm:text-xl font-black text-foreground">
            কোন বিষয়ে নাগরিক প্রতিবেদন এসেছে
          </CardTitle>
        </div>

        <Badge
          variant="outline"
          className="rounded-none border-2 border-foreground bg-background px-2.5 py-1 text-xs font-black text-foreground shadow-[1px_1px_0_var(--foreground)]"
        >
          <span>পরিসংখ্যান চিত্র</span>
        </Badge>
      </CardHeader>

      <CardContent className="p-4 sm:p-6 space-y-6">
        {categories.length > 0 ? (
          <>
            {/* Category breakdown meters */}
            <div className="space-y-4">
              {categories.map(({ category, count }) => {
                const catMeta = REPORT_CATEGORY_META[category] || {
                  label: category,
                };
                const percentage = Math.round((count / maxCount) * 100);

                return (
                  <div key={category} className="space-y-1.5">
                    <div className="flex items-center justify-between gap-3 text-xs sm:text-sm">
                      <span className="font-bold text-foreground">
                        {catMeta.label}
                      </span>
                      <span className="border border-border bg-background px-2 py-0.5 font-bold text-xs">
                        {formatBnCount(count)}
                      </span>
                    </div>

                    {/* Neo-brutalist Progress Bar */}
                    <div className="h-2.5 w-full border border-foreground bg-muted/60 p-0.5">
                      <div
                        className="h-full bg-primary transition-all duration-500"
                        style={{ width: `${percentage}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Verification level breakdown */}
            {verificationMix.length > 0 && (
              <div className="border-t-2 border-border pt-5">
                <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-primary mb-3">
                  <Shield className="size-3.5" />
                  <span>যাচাইয়ের স্তরভিত্তিক বিন্যাস</span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {verificationMix.map(([level, count]) => {
                    const verMeta = VERIFICATION_LEVEL_META[level] || {
                      label: level,
                    };
                    return (
                      <div
                        key={level}
                        className="border border-border bg-background p-3 flex items-center justify-between"
                      >
                        <div className="flex items-center gap-2">
                          <CheckCircle className="size-3.5 text-primary shrink-0" />
                          <span className="text-xs font-medium text-foreground">
                            {verMeta.label}
                          </span>
                        </div>
                        <Badge
                          variant="secondary"
                          className="rounded-none border border-foreground px-2 py-0.5 text-xs font-bold text-foreground"
                        >
                          {formatBnNumber(count)}
                        </Badge>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </>
        ) : (
          <div className="border border-dashed border-border bg-muted/20 p-5 text-center text-xs sm:text-sm text-muted-foreground">
            এই প্রতিষ্ঠানের জন্য এখনো কোনো প্রকাশিত রিপোর্ট পাওয়া যায়নি।
          </div>
        )}

        <div className="border-t border-border pt-3">
          <p className="text-[11px] leading-relaxed text-muted-foreground">
            * একই ঘটনার একাধিক রিপোর্টকে স্বতন্ত্র প্রমাণ হিসেবে গণ্য করা হয় না; তথ্যের
            সত্যতা নিশ্চিত করার জন্য প্রমাণপত্র ও স্বতন্ত্র যাচাই-স্তর আলাদা করে মূল্যায়ন করা হয়।
          </p>
        </div>
      </CardContent>
    </Card>
  );
}
