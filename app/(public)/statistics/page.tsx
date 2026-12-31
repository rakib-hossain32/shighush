import Link from "next/link";
import { ArrowRight } from "lucide-react";

import { PageFrame } from "@/components/page-frame";
import { Button } from "@/components/ui/button";
import { AnalyticsFilterBar } from "@/components/sections/statistics/analytics-filter-bar";
import { ComparisonSummary } from "@/components/sections/statistics/comparison-summary";
import { DataNotice } from "@/components/sections/statistics/data-notice";
import { FactorAndMoneySection } from "@/components/sections/statistics/factor-and-money-section";
import { PeopleComparisonSection } from "@/components/sections/statistics/people-comparison-section";
import {
  StatisticsEmptyState,
  StatisticsErrorState,
} from "@/components/sections/statistics/statistics-state";
import { TrendChart } from "@/components/sections/statistics/trend-chart";
import { UnionComparisonSection } from "@/components/sections/statistics/union-comparison-section";
import { formatBnDate } from "@/lib/format";
import { createPageMetadata } from "@/lib/seo";
import {
  getPublicStatistics,
  isStatisticsPeriod,
  type StatisticsPeriod,
} from "@/services";
import type { Statistics } from "@/services/_shared/types";

export const metadata = createPageMetadata({
  title: "তুলনামূলক বিশ্লেষণ ও পরিসংখ্যান",
  description:
    "শিবচরের এলাকা, অভিযোগের ধরন ও প্রতিবেদনে উল্লিখিত অর্থের তুলনামূলক চিত্র — শুধু প্রকাশিত রিপোর্ট থেকে।",
  path: "/statistics",
});

type StatisticsPageProps = {
  searchParams: Promise<{ period?: string }>;
};

export default async function StatisticsPage({
  searchParams,
}: StatisticsPageProps) {
  const { period: rawPeriod } = await searchParams;
  // Default to the widest window: at current volume a 30-day default
  // is usually just the empty state.
  const period: StatisticsPeriod = isStatisticsPeriod(rawPeriod)
    ? rawPeriod
    : "year";

  let statistics: Statistics | null = null;
  try {
    statistics = (await getPublicStatistics(period)).data;
  } catch (error) {
    // Honest error state below — never invented numbers.
    console.error("Failed to load public statistics:", error);
  }

  const generatedAtLabel = (() => {
    if (!statistics?.generatedAt) return undefined;
    const date = new Date(statistics.generatedAt);
    if (Number.isNaN(date.getTime())) return undefined;
    // Asia/Dhaka (UTC+6, no DST) regardless of server timezone.
    const dhaka = new Date(date.getTime() + 6 * 60 * 60 * 1000);
    const hours24 = dhaka.getUTCHours();
    const suffix = hours24 < 12 ? "সকাল/দুপুর" : "বিকাল/রাত";
    const hours12 = hours24 % 12 === 0 ? 12 : hours24 % 12;
    const minutes = String(dhaka.getUTCMinutes()).padStart(2, "0");
    const dateLabel = formatBnDate(
      new Date(
        Date.UTC(dhaka.getUTCFullYear(), dhaka.getUTCMonth(), dhaka.getUTCDate()),
      ).toISOString(),
    );
    return `${dateLabel}, ${suffix} ${hours12}:${minutes} (ঢাকা সময়)`.replace(
      /\d/g,
      (digit) => "০১২৩৪৫৬৭৮৯"[Number(digit)],
    );
  })();

  return (
    <PageFrame
      badgeText="নাগরিক ডেটা ড্যাশবোর্ড"
      breadcrumbs={[{ label: "তুলনামূলক বিশ্লেষণ" }]}
      copy="এলাকা, অভিযোগের ধরন ও রিপোর্টে উল্লিখিত অর্থের তুলনামূলক চিত্র। কোনো সংখ্যাই বাস্তব দুর্নীতি বা অপরাধের চূড়ান্ত প্রমাণ নয়—এটি প্রকাশিত নাগরিক প্রতিবেদন থেকে নেওয়া aggregate দৃশ্য।"
      eyebrow="পরিসংখ্যান / তুলনামূলক বিশ্লেষণ"
      title="কোথায়, কীভাবে, কত টাকার রিপোর্ট?"
      action={
        <Button asChild size="sm">
          <Link href="/map">
            <span>এলাকা ম্যাপ দেখুন</span>
            <ArrowRight aria-hidden="true" />
          </Link>
        </Button>
      }
    >
      <div className="grid min-w-0 gap-5 sm:gap-8">
        <AnalyticsFilterBar
          generatedAtLabel={generatedAtLabel}
          period={period}
        />
        <DataNotice />
        {statistics === null ? (
          <StatisticsErrorState retryHref={`/statistics?period=${period}`} />
        ) : statistics.totals.reports === 0 ? (
          <>
            <ComparisonSummary statistics={statistics} />
            <StatisticsEmptyState />
          </>
        ) : (
          <>
            <ComparisonSummary statistics={statistics} />
            <TrendChart statistics={statistics} />
            <UnionComparisonSection statistics={statistics} />
            <FactorAndMoneySection statistics={statistics} />
          </>
        )}
        <PeopleComparisonSection statistics={statistics ?? undefined} />
      </div>
    </PageFrame>
  );
}
