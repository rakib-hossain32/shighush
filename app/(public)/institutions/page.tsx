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
    "প্রকাশিত নাগরিক রিপোর্ট আছে—এমন সব সরকারি ও বেসরকারি প্রতিষ্ঠান এক জায়গায় দেখুন।",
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

  const visibleReports = institutions.reduce(
    (sum, institution) => sum + (institution.metrics?.totalReports ?? 0),
    0,
  );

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
              এখানে কেবল সেই প্রতিষ্ঠানগুলো আছে যাদের নামে অন্তত একটি প্রকাশিত নাগরিক রিপোর্ট রয়েছে।
              তালিকাভুক্ত রেজিস্ট্রি দপ্তর এবং রিপোর্টে নাগরিকদের উল্লিখিত নাম—উভয়ই স্বচ্ছভাবে সংরক্ষিত।
            </PageLead>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <StatTiles>
              <StatTile label="প্রতিষ্ঠান" value={formatBnNumber(meta.total)} />
              <StatTile label="রিপোর্ট" value={formatBnNumber(visibleReports)} />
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
            description="বানান বা এলাকা পরিবর্তন করে দেখুন। কোনো প্রতিষ্ঠান শুধুমাত্র রেজিস্ট্রি তালিকায় থাকলেই প্রদর্শিত হবে না; তার নামে অনুমোদিত ও প্রকাশিত নাগরিক রিপোর্ট থাকতে হবে।"
            icon={<FileQuestion aria-hidden="true" className="size-6" />}
            title="এই অনুসন্ধানে কোনো প্রকাশিত প্রতিষ্ঠান পাওয়া যায়নি"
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
            অভিযোগকারী “অন্যান্য প্রতিষ্ঠান” নির্বাচন করে নির্দিষ্ট কোনো অফিসের নাম লিখলে,
            রিপোর্টটি প্রকাশিত হওয়ার পর এলাকা অনুযায়ী আলাদা প্রোফাইল হিসেবে যুক্ত হয়।
            পরবর্তীতে মডারেটর উক্ত প্রতিষ্ঠানকে অফিসিয়াল রেজিস্ট্রির সঙ্গে ম্যাপিং করলে
            সব রিপোর্ট স্বয়ংক্রিয়ভাবে মূল প্রোফাইলে স্থানান্তরিত হয়।
          </AlertDescription>
        </Alert>
      </DirectoryMain>
    </PageShell>
  );
}
