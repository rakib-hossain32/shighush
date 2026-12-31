import { BarChart3, CheckCircle, Shield } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { CardContent } from "@/components/ui/card";
import {
  REPORT_CATEGORY_META,
  VERIFICATION_LEVEL_META,
} from "@/lib/domain/enums";
import { formatBnCount, formatBnNumber } from "@/lib/format";
import type {
  InstitutionMetrics,
  PublicReport,
} from "@/services/_shared/types";
import { MutedText, PanelHeader, PanelTitle, SectionCard } from "@/components/sections/shared/section-primitives";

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
        </div>

        <Badge
          variant="outline"
          
        >
          <span>পরিসংখ্যান চিত্র</span>
        </Badge>
      </PanelHeader>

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
                    <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
                      <span className="font-bold text-foreground">
                        {catMeta.label}
                      </span>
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

            {/* Verification level breakdown */}
            {verificationMix.length > 0 && (
              <div className="border-t-2 border-border pt-5">
                <div className="flex items-center gap-1.5 text-[13px] font-bold uppercase tracking-wider text-primary mb-3">
                  <Shield className="size-3.5" />
                  <span>যাচাইয়ের স্তরভিত্তিক বিন্যাস</span>
                </div>

                <div className="grid grid-cols-1 gap-2.5 min-[560px]:grid-cols-2">
                  {verificationMix.map(([level, count]) => {
                    const verMeta = VERIFICATION_LEVEL_META[level] || {
                      label: level,
                    };
                    return (
                      <div
                        key={level}
                        className="flex min-h-11 items-center justify-between gap-3 border border-border bg-background p-3"
                      >
                        <div className="flex items-center gap-2">
                          <CheckCircle className="size-3.5 text-primary shrink-0" />
                          <span className="text-sm leading-snug font-medium text-foreground">
                            {verMeta.label}
                          </span>
                        </div>
                        <Badge
                          variant="secondary"
                          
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
          <div className="border border-dashed border-border bg-muted/20 p-5 text-center text-sm leading-relaxed text-muted-foreground">
            এই প্রতিষ্ঠানের জন্য এখনো কোনো প্রকাশিত রিপোর্ট পাওয়া যায়নি।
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
