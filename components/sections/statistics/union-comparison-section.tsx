import Link from "next/link";
import { ArrowUpRight, BarChart3, MapPin } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";

import { REPORT_CATEGORY_META } from "@/lib/domain/enums";
import { areaName } from "@/lib/domain/geo";
import { formatBnNumber, formatBnPercent } from "@/lib/format";
import type { Statistics } from "@/services/_shared/types";
import { Eyebrow, MutedText, RowTitle, SectionCard, StrongText } from "@/components/sections/shared/section-primitives";

export function UnionComparisonSection({
  statistics,
}: {
  statistics: Statistics;
}) {
  const areas = statistics.byArea.slice(0, 8);
  const total = statistics.totals.reports;
  const max = areas[0]?.count ?? 0;

  return (
    <SectionCard flush>
      <div className="border-b-2 border-border p-4 sm:p-6">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="flex items-center gap-1.5">
              <BarChart3 aria-hidden="true" className="size-4 text-primary" />
              <Eyebrow>
                Area breakdown
              </Eyebrow>
            </div>
            <h3 className="mt-1 font-heading text-lg font-extrabold break-words text-foreground sm:text-xl">
              এলাকাভিত্তিক প্রকাশিত রিপোর্ট
            </h3>
          </div>
          <Button
            asChild
            className="self-start sm:self-auto"
            size="sm"
            variant="outline"
          >
            <Link href="/map">
              <span>ম্যাপে দেখুন</span>
              <ArrowUpRight aria-hidden="true" />
            </Link>
          </Button>
        </div>
        <MutedText size="small" className="mt-1">
          কোন এলাকায় কতগুলো প্রকাশিত রিপোর্ট আছে। এটি এলাকার নৈতিক বা আইনি
          রায় নয় — রিপোর্ট দাখিলের চিত্র মাত্র।
        </MutedText>
      </div>

      <div className="space-y-3.5 p-4 sm:p-6">
        {areas.length === 0 ? (
          <div className="border-2 border-dashed border-border p-5 text-center">
            <StrongText as="p" size="xs">
              এই সময়সীমায় এলাকাভিত্তিক তথ্য নেই
            </StrongText>
            <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
              কোনো এলাকা থেকে প্রকাশিত রিপোর্ট এলে তার সংখ্যা ও প্রধান ক্ষেত্র
              এখানে দেখা যাবে। অন্য সময়সীমা বেছে দেখতে পারেন।
            </p>
          </div>
        ) : (
          areas.map((item) => {
            const share = total > 0 ? item.count / total : 0;
            const barWidth = max > 0 ? Math.round((item.count / max) * 100) : 0;
            return (
              <div
                className="border-2 border-border bg-background p-3.5 transition-colors hover:border-foreground hover:shadow-hard-sm sm:p-4"
                key={item.area}
              >
                <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
                  <div className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1">
                    <MapPin aria-hidden="true" className="size-3.5 text-primary" />
                    <RowTitle>
                      {areaName(item.area)}
                    </RowTitle>
                    {item.topCategory ? (
                      <span className="text-xs text-muted-foreground">
                        · প্রধান ক্ষেত্র:{" "}
                        <strong className="text-foreground">
                          {REPORT_CATEGORY_META[item.topCategory].label}
                        </strong>
                      </span>
                    ) : null}
                  </div>
                  <Badge variant="secondary">
                    {formatBnNumber(item.count)}টি · {formatBnPercent(share)}
                  </Badge>
                </div>
                <Progress
                  aria-label={`${areaName(item.area)}: ${formatBnNumber(item.count)}টি রিপোর্ট`}
                  className="[&_[data-slot=progress-track]]:h-2.5"
                  value={barWidth}
                />
              </div>
            );
          })
        )}
      </div>
    </SectionCard>
  );
}
