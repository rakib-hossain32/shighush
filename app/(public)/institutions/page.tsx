import Link from "next/link";
import {
  ArrowRight,
  FileQuestion,
  FilterX,
  Info,
  Plus,
} from "lucide-react";

import { Pagination } from "@/components/pagination";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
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
import { InstitutionActiveChips } from "@/components/sections/institutions/institution-active-chips";
import { InstitutionCard } from "@/components/sections/institutions/institution-card";
import { InstitutionDirectoryGroups } from "@/components/sections/institutions/institution-directory-groups";
import { InstitutionToolbar } from "@/components/sections/institutions/institution-toolbar";
import type { InstitutionCategory } from "@/lib/domain/enums";
import { institutionFilterSchema, parseFilters } from "@/lib/domain/schemas";
import { formatBnNumber, toBnDigits } from "@/lib/format";
import { createPageMetadata } from "@/lib/seo";
import { getInstitutions } from "@/services";
import { userFacingError } from "@/services/_shared/api-error";

export const metadata = createPageMetadata({
  title: "প্রতিষ্ঠানভিত্তিক নাগরিক নথি",
  description:
    "শিবচরের রেজিস্ট্রিভুক্ত প্রতিষ্ঠান ও রিপোর্টে উল্লিখিত নামের নাগরিক রেকর্ড এক জায়গায় দেখুন।",
  path: "/institutions",
});

type InstitutionsPageProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

const GROUP_TITLES: Record<string, string> = {
  union_parishad: "ইউনিয়ন পরিষদসমূহ",
  government_office: "সরকারি দপ্তরসমূহ",
  healthcare: "স্বাস্থ্যসেবা প্রতিষ্ঠান",
  education: "শিক্ষা প্রতিষ্ঠানসমূহ",
  other: "অন্যান্য প্রতিষ্ঠান ও নাম",
};

export default async function InstitutionsPage({
  searchParams,
}: InstitutionsPageProps) {
  const raw = await searchParams;
  const filters = parseFilters(institutionFilterSchema, raw);

  let loadError: string | null = null;
  let response: Awaited<ReturnType<typeof getInstitutions>> | null = null;
  try {
    response = await getInstitutions({
      page: filters.page,
      limit: 12,
      search: filters.search,
      category: filters.category as InstitutionCategory[],
      area: filters.area,
      group: filters.group,
    });
  } catch (error) {
    console.error("Institutions list failed:", error);
    loadError = userFacingError(
      error,
      "প্রতিষ্ঠানের তালিকা এখন লোড করা যাচ্ছে না। কিছুক্ষণ পরে আবার চেষ্টা করুন।",
    );
  }

  const institutions = response?.data ?? [];
  const meta = response?.meta ?? {
    total: 0,
    page: 1,
    limit: 12,
    totalPages: 0,
  };

  // Sum of this page only, and only when every card actually sent a
  // count — a missing aggregate must not silently read as zero.
  const visibleReports = institutions.every(
    (institution) => institution.metrics?.totalReports !== undefined,
  )
    ? institutions.reduce(
        (sum, institution) => sum + (institution.metrics?.totalReports ?? 0),
        0,
      )
    : null;

  const sectionTitle = filters.group
    ? GROUP_TITLES[filters.group]
    : "সব প্রতিষ্ঠান ও দপ্তর";

  const hasActiveFilters = Boolean(
    filters.search || filters.group || (filters.area && filters.area.length > 0),
  );

  return (
    <PageShell>
      <PageHero>
        <HeroTopRow>
          <PageBreadcrumb current="প্রতিষ্ঠান সূচি" />
          <div className="flex items-center gap-2">
            <LiveBadge>
              {loadError
                ? "তালিকা লোড হয়নি"
                : `${formatBnNumber(meta.total)} প্রতিষ্ঠান নথিভুক্ত`}
            </LiveBadge>
            <RecordBadge>নাগরিক রেকর্ড</RecordBadge>
          </div>
        </HeroTopRow>

        <HeroTitleRow>
          <div className="min-w-0 flex-1">
            <div className="mb-1.5 hidden items-center gap-1 border border-primary/30 bg-primary/10 px-2.5 py-1 text-sm font-bold text-primary sm:inline-flex">
              <span>নাগরিক অডিট ও জবাবদিহিতা রেকর্ড</span>
            </div>
            <PageTitle>প্রতিষ্ঠানভিত্তিক নাগরিক নথি</PageTitle>
            <PageLead>
              রেজিস্ট্রিতে থাকা দপ্তর এবং প্রকাশিত রিপোর্টে নাগরিকদের উল্লিখিত নাম—দুই ধরনের
              রেকর্ডই এখানে আছে। যার নামে এখনো প্রকাশিত রিপোর্ট নেই, তার কার্ডে সংখ্যার
              জায়গায় “—” দেখা যাবে; শূন্য ধরে নেওয়া হয় না।
            </PageLead>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <StatTiles>
              <StatTile label="প্রতিষ্ঠান" value={formatBnNumber(meta.total)} />
              <StatTile label="এই পাতায় রিপোর্ট" value={visibleReports === null ? "—" : formatBnNumber(visibleReports)} />
              <StatTile
                label="পাতা"
                value={`${toBnDigits(meta.page)}/${toBnDigits(meta.totalPages || 1)}`}
              />
            </StatTiles>
            <Button asChild className="w-full min-[560px]:w-auto">
              <Link href="/report/new">
                <Plus aria-hidden="true" />
                <span>নতুন অভিযোগ</span>
              </Link>
            </Button>
          </div>
        </HeroTitleRow>

        <div className="border-t border-border/60 pt-3">
          <InstitutionDirectoryGroups
            selected={filters.group}
            search={filters.search}
            area={filters.area[0]}
          />
        </div>
      </PageHero>

      {/* 2. Main Content Body — Immediate Content Visibility */}
      <DirectoryMain>
        {/* Sleek Search & Area Toolbar */}
        <InstitutionToolbar
          search={filters.search}
          area={filters.area}
          group={filters.group}
        />

        {/* Active Dismissible Filter Chips (Only rendered when filtered) */}
        <InstitutionActiveChips
          search={filters.search}
          group={filters.group}
          area={filters.area}
        />

        <ResultsMetaRow>
          <div className="flex items-center gap-1.5">
            <span aria-hidden="true" className="inline-block size-1.5 bg-primary" />
            <span className="font-bold text-foreground">{sectionTitle}</span>
            <span>·</span>
            <span>
              প্রদর্শিত{" "}
              <strong className="text-foreground">
                {formatBnNumber(institutions.length)}
              </strong>
              টি
            </span>
          </div>
          <span className="hidden sm:inline">রিপোর্টের সংখ্যা অনুযায়ী সাজানো</span>
        </ResultsMetaRow>

        {/* Cards: 1 column on phones (readable), 2 on tablet, 3 on desktop */}
        {loadError ? (
          <EmptyStateCard
            description={`${loadError} এটি “কোনো প্রতিষ্ঠান নেই” নয় — সার্ভার থেকে তথ্য আসেনি বলে তালিকা দেখানো যাচ্ছে না।`}
            icon={<FileQuestion aria-hidden="true" className="size-6" />}
            title="প্রতিষ্ঠানের তালিকা এখন পাওয়া যাচ্ছে না"
          >
            <Button asChild>
              <Link href="/institutions">আবার চেষ্টা করুন</Link>
            </Button>
          </EmptyStateCard>
        ) : institutions.length > 0 ? (
          <div className="grid grid-cols-1 gap-4 min-[560px]:grid-cols-2 lg:grid-cols-3 lg:gap-5">
            {institutions.map((institution) => (
              <InstitutionCard institution={institution} key={institution.slug} />
            ))}
          </div>
        ) : (
          <EmptyStateCard
            description="বানান, এলাকা বা ধরন পরিবর্তন করে আবার দেখুন। খুঁজে না পাওয়া মানে প্রতিষ্ঠানটি নেই এমন নয় — রেজিস্ট্রিতে এখনো যুক্ত নাও থাকতে পারে।"
            icon={<FileQuestion aria-hidden="true" className="size-6" />}
            title="এই অনুসন্ধানে কোনো প্রতিষ্ঠান পাওয়া যায়নি"
          >
            {hasActiveFilters && (
              <Button asChild variant="outline">
                <Link href="/institutions">
                  <FilterX aria-hidden="true" />
                  <span>ফিল্টার রিসেট</span>
                </Link>
              </Button>
            )}
            <Button asChild size="sm">
              <Link href="/report/new">
                <span>নতুন অভিযোগ দাখিল করুন</span>
                <ArrowRight aria-hidden="true" />
              </Link>
            </Button>
          </EmptyStateCard>
        )}

        {/* Pagination Strip */}
        {meta.totalPages > 1 && (
          <div className="pt-2">
            <Pagination basePath="/institutions" meta={meta} params={raw} />
          </div>
        )}

        {/* Explanatory Information Note */}
        <Alert className="mt-4">
          <Info aria-hidden="true" />
          <AlertTitle>
            রিপোর্টে নিজে লেখা প্রতিষ্ঠানের নাম কীভাবে আসে?
          </AlertTitle>
          <AlertDescription>
            অভিযোগকারী রেজিস্ট্রির বাইরের কোনো অফিসের নাম লিখলে, রিপোর্ট প্রকাশের পর
            সেই নামটি “রিপোর্টে নাম” ব্যাজসহ আলাদা রেকর্ড হিসেবে দেখা যেতে পারে।
            মডারেটর নামটিকে অফিসিয়াল রেজিস্ট্রির সঙ্গে মিলিয়ে দিলে রিপোর্টগুলো
            মূল প্রতিষ্ঠানের প্রোফাইলে যুক্ত হয়।
          </AlertDescription>
        </Alert>
      </DirectoryMain>
    </PageShell>
  );
}
