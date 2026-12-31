import Link from "next/link";
import {
  ArrowRight,
  FileQuestion,
  FilterX,
  Plus,
} from "lucide-react";

import { Pagination } from "@/components/pagination";
import {
  DirectoryMain,
  EmptyStateCard,
  HeroTitleRow,
  HeroTopRow,
  LiveBadge,
  PageBreadcrumb,
  PageHero,
  PageLead,
  PageShell,
  PageTitle,
  RecordBadge,
  ResultsMetaRow,
  StatTile,
  StatTiles,
} from "../_shared/page-primitives";
import { Button } from "@/components/ui/button";
import { ReportListCard } from "@/components/sections/reports/report-list-card";
import { ReportsActiveChips } from "@/components/sections/reports/reports-active-chips";
import { ReportsFilterBar } from "@/components/sections/reports/reports-filter-bar";
import { ReportsQuickPills } from "@/components/sections/reports/reports-quick-pills";
import type { ReportCategory, VerificationLevel } from "@/lib/domain/enums";
import { parseFilters, reportFilterSchema } from "@/lib/domain/schemas";
import { formatBnNumber, toBnDigits } from "@/lib/format";
import { createPageMetadata } from "@/lib/seo";
import { getReports } from "@/services";
import { DataError } from "@/components/data-state";
import { userFacingError } from "@/services/_shared/api-error";
import type { PublicReport } from "@/services/_shared/types";

export const metadata = createPageMetadata({
  title: "অভিযোগের রেকর্ড",
  description:
    "শিবচরের প্রকাশিত নাগরিক প্রতিবেদন, যাচাইয়ের স্তর ও প্রাসঙ্গিক তথ্য দেখুন।",
  path: "/reports",
});

type ReportsPageProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export default async function ReportsPage({ searchParams }: ReportsPageProps) {
  const raw = await searchParams;
  const filters = parseFilters(reportFilterSchema, raw);

  let reports: PublicReport[] = [];
  let meta = { total: 0, page: 1, limit: 20, totalPages: 0 };
  let loadError: string | null = null;
  try {
    const response = await getReports({
      page: filters.page,
      limit: filters.limit,
      search: filters.search,
      category: filters.category as ReportCategory | ReportCategory[] | undefined,
      verificationLevel: filters.verificationLevel as
        | VerificationLevel
        | VerificationLevel[]
        | undefined,
      area: filters.area,
      institution: filters.institution,
      sort: filters.sort,
    });
    reports = response?.data ?? [];
    meta = response?.meta ?? meta;
  } catch (error) {
    loadError = userFacingError(
      error,
      "নথির তালিকা এখন লোড করা যাচ্ছে না। কিছুক্ষণ পরে আবার চেষ্টা করুন।",
    );
  }

  const hasActiveFilters =
    Boolean(filters.search) ||
    Boolean(filters.institution) ||
    (filters.category && filters.category.length > 0) ||
    (filters.verificationLevel && filters.verificationLevel.length > 0) ||
    (filters.area && filters.area.length > 0);

  return (
    <PageShell>
      <PageHero>
        <HeroTopRow>
          <PageBreadcrumb current="অভিযোগের রেকর্ড" />
          <div className="flex items-center gap-2">
            <LiveBadge pulse>
              {formatBnNumber(meta.total)} নথি প্রকাশিত
            </LiveBadge>
            <RecordBadge>নাগরিক সংরক্ষিত রেকর্ড</RecordBadge>
          </div>
        </HeroTopRow>

        <HeroTitleRow>
          <div className="min-w-0 flex-1">
            <PageTitle>অভিযোগের আর্কাইভ ও রেকর্ড</PageTitle>
            <PageLead>
              প্রতিটি নথির শিরোনাম অভিযোগকারী নিজে লিখেছেন। প্রতিষ্ঠান, শাখা/অফিস ও
              যাচাইয়ের স্তর আলাদা করে দেখানো হয়; কোনো নথিই অপরাধের চূড়ান্ত প্রমাণ নয়।
            </PageLead>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <StatTiles>
              <StatTile label="মোট নথি" value={formatBnNumber(meta.total)} />
              <StatTile
                label="পাতা"
                value={`${toBnDigits(meta.page)}/${toBnDigits(meta.totalPages || 1)}`}
              />
            </StatTiles>
            <Button asChild className="w-full min-[560px]:w-auto">
              <Link href="/report/new">
                <Plus aria-hidden="true" />
                <span>অভিযোগ লিখুন</span>
              </Link>
            </Button>
          </div>
        </HeroTitleRow>

        <div className="border-t border-border/60 pt-3">
          <ReportsQuickPills filters={filters} />
        </div>
      </PageHero>

      {/* 2. Main Body — NO SIDEBAR, 2-Column Responsive Dossier Grid */}
      <DirectoryMain>
        {/* Horizontal Command Center Hub (Search + Popover Filters + Sort) */}
        <ReportsFilterBar filters={filters} />

        {/* Active Filters Dismissible Chips */}
        <ReportsActiveChips filters={filters} />

        <ResultsMetaRow>
          <span>
            প্রদর্শিত হচ্ছে{" "}
            <strong className="font-bold text-foreground">
              {formatBnNumber(reports.length)}
            </strong>
            টি রেকর্ড (মোট{" "}
            <strong className="font-bold text-foreground">
              {formatBnNumber(meta.total)}
            </strong>
            টি থেকে)
          </span>
        </ResultsMetaRow>

        {loadError ? (
          <DataError message={loadError} title="নথির তালিকা লোড হয়নি" />
        ) : reports.length > 0 ? (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:gap-5">
            {reports.map((report) => (
              <ReportListCard key={report.id} report={report} />
            ))}
          </div>
        ) : (
          <EmptyStateCard
            description="অন্য কোনো এলাকা, সেবার ধরন বা অনুসন্ধান শব্দ পরিবর্তন করে দেখতে পারেন। অথবা ফিল্টার রিসেট করুন।"
            icon={<FileQuestion aria-hidden="true" className="size-6" />}
            title="এই ফিল্টারে কোনো নাগরিক নথি পাওয়া যায়নি"
          >
            {hasActiveFilters && (
              <Button asChild variant="outline">
                <Link href="/reports">
                  <FilterX aria-hidden="true" />
                  <span>সব ফিল্টার মুছে দিন</span>
                </Link>
              </Button>
            )}
            <Button asChild className="w-full min-[560px]:w-auto">
              <Link href="/report/new">
                <span>নতুন অভিযোগ নথিভুক্ত করুন</span>
                <ArrowRight aria-hidden="true" />
              </Link>
            </Button>
          </EmptyStateCard>
        )}

        {/* Pagination Controls */}
        {meta.totalPages > 1 && (
          <div className="pt-3">
            <Pagination basePath="/reports" meta={meta} params={raw} />
          </div>
        )}
      </DirectoryMain>
    </PageShell>
  );
}
