import Link from "next/link";
import { ArrowUpRight, BarChart3, MapPin } from "lucide-react";

import { REPORT_CATEGORY_META } from "@/lib/domain/enums";
import { areaName } from "@/lib/domain/geo";
import { formatBnNumber, formatBnPercent } from "@/lib/format";
import type { Statistics } from "@/services/_shared/types";

export function UnionComparisonSection({
  statistics,
}: {
  statistics: Statistics;
}) {
  const areas = statistics.byArea.slice(0, 8);
  const total = statistics.totals.reports;
  const max = areas[0]?.count ?? 0;

  return (
    <div className="border-2 border-border bg-card shadow-hard">
      <div className="border-b-2 border-border p-5 sm:p-6">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="flex items-center gap-1.5">
              <BarChart3 aria-hidden="true" className="size-4 text-primary" />
              <span className="font-mono text-xs font-bold tracking-wider text-primary uppercase">
                Area breakdown
              </span>
            </div>
            <h3 className="mt-1 font-heading text-xl font-extrabold text-foreground">
              এলাকাভিত্তিক প্রকাশিত রিপোর্ট
            </h3>
          </div>
          <Link
            className="inline-flex items-center gap-1 self-start border-2 border-foreground bg-background px-3.5 py-1.5 text-xs font-bold text-foreground shadow-hard-sm transition-all hover:translate-x-0.5 hover:translate-y-0.5 hover:shadow-none sm:self-auto"
            href="/map"
          >
            <span>ম্যাপে দেখুন</span>
            <ArrowUpRight aria-hidden="true" className="size-3.5" />
          </Link>
        </div>
        <p className="mt-1 text-xs text-muted-foreground">
          কোন এলাকায় কতগুলো প্রকাশিত রিপোর্ট আছে। এটি এলাকার নৈতিক বা আইনি
          রায় নয় — রিপোর্ট দাখিলের চিত্র মাত্র।
        </p>
      </div>

      <div className="space-y-3.5 p-5 sm:p-6">
        {areas.length === 0 ? (
          <p className="border border-dashed border-border p-5 text-center text-xs text-muted-foreground">
            এই সময়সীমায় এলাকাভিত্তিক তথ্য নেই।
          </p>
        ) : (
          areas.map((item) => {
            const share = total > 0 ? item.count / total : 0;
            const barWidth = max > 0 ? Math.round((item.count / max) * 100) : 0;
            return (
              <div
                className="border-2 border-border bg-background p-3.5 transition-all hover:border-foreground hover:shadow-hard-sm sm:p-4"
                key={item.area}
              >
                <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <MapPin aria-hidden="true" className="size-3.5 text-primary" />
                    <span className="font-heading text-sm font-bold text-foreground">
                      {areaName(item.area)}
                    </span>
                    {item.topCategory ? (
                      <span className="hidden text-xs text-muted-foreground sm:inline">
                        · প্রধান ক্ষেত্র:{" "}
                        <strong className="text-foreground">
                          {REPORT_CATEGORY_META[item.topCategory].label}
                        </strong>
                      </span>
                    ) : null}
                  </div>
                  <span className="border border-primary/30 bg-primary/10 px-2 py-0.5 text-xs font-bold text-primary">
                    {formatBnNumber(item.count)}টি · {formatBnPercent(share)}
                  </span>
                </div>
                <div
                  aria-label={`${areaName(item.area)}: ${formatBnNumber(item.count)}টি রিপোর্ট`}
                  className="relative h-2.5 w-full overflow-hidden border border-border bg-muted"
                  role="img"
                >
                  <div
                    className="h-full bg-primary transition-all duration-500 ease-out"
                    style={{ width: `${barWidth}%` }}
                  />
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
