import { LineChart } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { VERIFICATION_LEVEL_META } from "@/lib/domain/enums";
import { formatBnDate, formatBnNumber, formatBnPercent } from "@/lib/format";
import type { Statistics } from "@/services/_shared/types";

import { EmptyPanel, SectionHeader } from "./statistics-primitives";
import { SectionCard } from "@/components/sections/shared/section-primitives";

const MAX_BUCKETS = 14;

function bucketLabel(period: string): string {
  const formatted = formatBnDate(period);
  return formatted === "—" ? period : formatted;
}

/**
 * Lightweight trend chart: pure server-rendered CSS bars (no chart library,
 * no client JS), so it stays fast on low-end phones. Every bucket keeps a
 * visible value; axis labels show first/middle/last to stay readable on
 * small screens, and a screen-reader list carries the full series.
 */
export function TrendChart({ statistics }: { statistics: Statistics }) {
  const allBuckets = statistics.trend ?? [];
  const buckets = allBuckets.slice(-MAX_BUCKETS);
  const max = Math.max(0, ...buckets.map((bucket) => bucket.count));
  const total = statistics.totals.reports;
  const verification = (statistics.byVerification ?? []).filter(
    (item) => item.count > 0,
  );

  return (
    <SectionCard flush>
      <SectionHeader
        description="নির্বাচিত সময়সীমায় প্রকাশিত রিপোর্টের ধারা। প্রতিটি স্তম্ভ একটি সময়খণ্ডের প্রকাশিত রিপোর্টের সংখ্যা।"
        eyebrow="Report trend"
        icon={LineChart}
        title="সময়ের সঙ্গে রিপোর্টের ধারা"
        action={
          buckets.length > 0 ? (
            <Badge variant="secondary">
              সর্বোচ্চ খণ্ডে {formatBnNumber(max)}টি
            </Badge>
          ) : undefined
        }
      />
      <div className="space-y-5 p-4 sm:p-6">
        {buckets.length === 0 ? (
          <EmptyPanel
            description="প্রকাশিত রিপোর্ট জমা হলে সময় অনুযায়ী ধারা এখানে স্তম্ভচিত্রে দেখা যাবে।"
            title="এই সময়সীমায় ধারার তথ্য নেই"
          />
        ) : (
          <>
            <div
              aria-hidden="true"
              className="flex h-44 items-end gap-1.5 border-b-2 border-foreground sm:h-52 sm:gap-2.5"
            >
              {buckets.map((bucket, index) => {
                const height =
                  max > 0 ? Math.max(4, Math.round((bucket.count / max) * 100)) : 4;
                const isPeak = bucket.count === max && max > 0;
                return (
                  <div
                    className="flex h-full min-w-0 flex-1 flex-col items-center justify-end gap-1.5"
                    key={`${bucket.period}-${index}`}
                    title={`${bucketLabel(bucket.period)}: ${formatBnNumber(bucket.count)}টি`}
                  >
                    <span
                      className={
                        isPeak
                          ? "text-[11px] font-black text-primary sm:text-xs"
                          : "text-[11px] font-bold text-muted-foreground sm:text-xs"
                      }
                    >
                      {formatBnNumber(bucket.count)}
                    </span>
                    <div
                      className={
                        isPeak
                          ? "w-full max-w-12 border-2 border-foreground bg-primary"
                          : "w-full max-w-12 border-2 border-foreground bg-secondary"
                      }
                      style={{ height: `${height}%` }}
                    />
                  </div>
                );
              })}
            </div>
            <div
              aria-hidden="true"
              className="flex items-start justify-between gap-3 text-[11px] font-bold text-muted-foreground sm:text-xs"
            >
              <span className="min-w-0 break-words">
                {bucketLabel(buckets[0].period)}
              </span>
              {buckets.length > 2 ? (
                <span className="min-w-0 text-center break-words">
                  {bucketLabel(buckets[Math.floor(buckets.length / 2)].period)}
                </span>
              ) : null}
              <span className="min-w-0 text-right break-words">
                {bucketLabel(buckets[buckets.length - 1].period)}
              </span>
            </div>
            {allBuckets.length > MAX_BUCKETS ? (
              <p className="text-xs text-muted-foreground">
                পাঠযোগ্যতার জন্য সর্বশেষ {formatBnNumber(MAX_BUCKETS)}টি
                সময়খণ্ড দেখানো হচ্ছে (মোট {formatBnNumber(allBuckets.length)}
                টি খণ্ডের মধ্যে)।
              </p>
            ) : null}
            <ul className="sr-only">
              {buckets.map((bucket, index) => (
                <li key={`sr-${bucket.period}-${index}`}>
                  {bucketLabel(bucket.period)}: {formatBnNumber(bucket.count)}
                  টি প্রকাশিত রিপোর্ট
                </li>
              ))}
            </ul>
          </>
        )}

        {verification.length > 0 ? (
          <div className="border-t-2 border-border pt-4">
            <p className="font-heading text-xs font-bold text-foreground">
              যাচাইয়ের স্তর অনুযায়ী বিভাজন
            </p>
            <ul className="mt-2.5 flex flex-wrap gap-2">
              {verification.map((item) => (
                <li key={item.level}>
                  <Badge variant="outline">
                    {VERIFICATION_LEVEL_META[item.level].label}:{" "}
                    {formatBnNumber(item.count)}টি
                    {total > 0
                      ? ` (${formatBnPercent(item.count / total)})`
                      : ""}
                  </Badge>
                </li>
              ))}
            </ul>
          </div>
        ) : null}
      </div>
    </SectionCard>
  );
}
