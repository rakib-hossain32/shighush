import Link from "next/link";
import { ArrowRight } from "lucide-react";

import { PageFrame } from "@/components/page-frame";
import { AnalyticsFilterBar } from "@/components/sections/statistics/analytics-filter-bar";
import { ComparisonSummary } from "@/components/sections/statistics/comparison-summary";
import { DataNotice } from "@/components/sections/statistics/data-notice";
import { FactorAndMoneySection } from "@/components/sections/statistics/factor-and-money-section";
import { PeopleComparisonSection } from "@/components/sections/statistics/people-comparison-section";
import {
  StatisticsEmptyState,
  StatisticsErrorState,
} from "@/components/sections/statistics/statistics-state";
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
  const period: StatisticsPeriod = isStatisticsPeriod(rawPeriod)
    ? rawPeriod
    : "30d";

  let statistics: Statistics | null = null;
  try {
    statistics = (await getPublicStatistics(period)).data;
  } catch (error) {
    // Honest error state below — never invented numbers.
    console.error("Failed to load public statistics:", error);
  }

  const generatedAtLabel =
    statistics?.generatedAt && formatBnDate(statistics.generatedAt) !== "—"
      ? formatBnDate(statistics.generatedAt)
      : undefined;

  return (
    <PageFrame
      badgeText="নাগরিক ডেটা ড্যাশবোর্ড"
      breadcrumbs={[{ label: "তুলনামূলক বিশ্লেষণ" }]}
      copy="এলাকা, অভিযোগের ধরন ও রিপোর্টে উল্লিখিত অর্থের তুলনামূলক চিত্র। কোনো সংখ্যাই বাস্তব দুর্নীতি বা অপরাধের চূড়ান্ত প্রমাণ নয়—এটি প্রকাশিত নাগরিক প্রতিবেদন থেকে নেওয়া aggregate দৃশ্য।"
      eyebrow="পরিসংখ্যান / তুলনামূলক বিশ্লেষণ"
      title="কোথায়, কীভাবে, কত টাকার রিপোর্ট?"
      action={
        <Link
          href="/map"
          className="inline-flex cursor-pointer items-center gap-1.5 border-2 border-foreground bg-primary px-4 py-2 text-xs font-bold text-primary-foreground shadow-hard transition-all hover:translate-x-0.5 hover:translate-y-0.5 hover:shadow-none"
        >
          <span>এলাকা ম্যাপ দেখুন</span>
          <ArrowRight aria-hidden="true" className="ml-1 size-3.5" />
        </Link>
      }
    >
      <div className="grid gap-8">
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
            <UnionComparisonSection statistics={statistics} />
            <FactorAndMoneySection statistics={statistics} />
          </>
        )}
        <PeopleComparisonSection />
      </div>
    </PageFrame>
  );
}
