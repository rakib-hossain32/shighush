import Link from "next/link";
import {
  ArrowRight,
  ChevronRight,
  FileQuestion,
  FilterX,
  Home,
  Info,
  Plus,
  Shield,
} from "lucide-react";

import { Pagination } from "@/components/pagination";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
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
    <div className="min-h-screen bg-background text-foreground">
      {/* 1. Ultra-Compact & Responsive Editorial Header */}
      <section className="relative border-b-2 border-border bg-card overflow-hidden">
        {/* Subtle Paper-grid background texture */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-[0.04] bg-[size:32px_32px] [background-image:linear-gradient(var(--foreground)_1px,transparent_1px),linear-gradient(90deg,var(--foreground)_1px,transparent_1px)]"
        />

        <div className="relative mx-auto max-w-7xl px-3.5 py-2.5 sm:px-6 sm:py-4 lg:px-8">
          {/* Top Row: Breadcrumbs + Live Badge */}
          <div className="flex items-center justify-between gap-2 border-b border-border/70 pb-2">
            <nav
              aria-label="ব্রেডক্রাম্ব"
              className="flex items-center gap-1 text-[13px] sm:text-xs"
            >
              <Link
                href="/"
                className="inline-flex items-center gap-1 font-bold text-muted-foreground hover:text-primary transition-colors"
              >
                <Home className="size-3 sm:size-3.5" />
                <span className="hidden xs:inline">হোম</span>
              </Link>
              <ChevronRight className="size-3 text-muted-foreground/60" />
              <span className="font-bold text-foreground bg-muted px-1.5 py-0.5 text-xs sm:text-xs">
                প্রতিষ্ঠান সূচি
              </span>
            </nav>

            <div className="flex items-center gap-2">
              <span className="inline-flex items-center gap-1.5 border border-primary/40 bg-primary/10 px-2 py-0.5 text-xs sm:text-[13px] font-bold text-primary">
                <span className="size-1.5 bg-primary inline-block" />
                <span>{loadError ? "তালিকা লোড হয়নি" : `${formatBnNumber(meta.total)} প্রতিষ্ঠান নথিভুক্ত`}</span>
              </span>
              <div className="hidden sm:inline-flex items-center gap-1 text-xs font-bold text-muted-foreground border border-border bg-background px-2 py-0.5">
                <Shield className="size-3 text-primary" />
                <span>নাগরিক রেকর্ড</span>
              </div>
            </div>
          </div>

          {/* Main Title Row: Heading & Action in single line */}
          <div className="py-2 sm:py-3 flex items-center justify-between gap-2.5">
            <div className="min-w-0 flex-1">
              <div className="hidden sm:inline-flex items-center gap-1 border border-primary/30 bg-primary/10 px-2 py-0.5 text-xs font-bold text-primary mb-1">
                <span>নাগরিক অডিট ও জবাবদিহিতা রেকর্ড</span>
              </div>
              <h1 className="font-heading text-xl sm:text-2xl lg:text-3xl font-black tracking-tight text-foreground leading-[1.2] max-md:py-4">
                প্রতিষ্ঠানভিত্তিক নাগরিক নথি
              </h1>
              <p className="hidden md:block mt-1 text-xs text-muted-foreground max-w-2xl leading-relaxed">
                এখানে কেবল সেই প্রতিষ্ঠানগুলো আছে যাদের নামে অন্তত একটি প্রকাশিত নাগরিক রিপোর্ট রয়েছে।
                তালিকাভুক্ত রেজিস্ট্রি দপ্তর এবং রিপোর্টে নাগরিকদের উল্লিখিত নাম—উভয়ই স্বচ্ছভাবে সংরক্ষিত।
              </p>
            </div>

            {/* Desktop Stats + Mobile Compact Action */}
            <div className="flex items-center gap-2 shrink-0">
              <div className="hidden md:flex items-center gap-2">
                <div className="border-2 border-foreground bg-background px-2.5 py-1 text-center shadow-hard-sm">
                  <span className="block text-sm font-black text-foreground leading-none">
                    {formatBnNumber(meta.total)}
                  </span>
                  <span className="text-xs text-muted-foreground font-medium">প্রতিষ্ঠান</span>
                </div>
                <div className="border-2 border-foreground bg-background px-2.5 py-1 text-center shadow-hard-sm">
                  <span className="block text-sm font-black text-foreground leading-none">
                    {formatBnNumber(visibleReports)}
                  </span>
                  <span className="text-xs text-muted-foreground font-medium">রিপোর্ট</span>
                </div>
                <div className="border-2 border-foreground bg-background px-2.5 py-1 text-center shadow-hard-sm">
                  <span className="block text-sm font-black text-foreground leading-none">
                    {toBnDigits(meta.page)}/{toBnDigits(meta.totalPages || 1)}
                  </span>
                  <span className="text-xs text-muted-foreground font-medium">পাতা</span>
                </div>
              </div>

              <Link
                href="/report/new"
                className="inline-flex items-center gap-1 border-2 border-foreground bg-primary px-2.5 py-1.5 sm:px-3.5 sm:py-2 text-[13px] sm:text-xs font-bold text-primary-foreground shadow-hard-sm sm:shadow-hard-sm transition-all hover:translate-x-0.5 hover:translate-y-0.5 hover:shadow-none cursor-pointer whitespace-nowrap"
              >
                <Plus className="size-3 sm:size-3.5" />
                <span className="sm:hidden">অভিযোগ</span>
                <span className="hidden sm:inline">নতুন অভিযোগ</span>
              </Link>
            </div>
          </div>

          {/* Quick Presets Bar: Single Horizontal Scroll Line on Mobile */}
          <div className="pt-2 border-t border-border/60">
            <InstitutionDirectoryGroups
              selected={filters.group}
              search={filters.search}
              area={filters.area[0]}
            />
          </div>
        </div>
      </section>

      {/* 2. Main Content Body — Immediate Content Visibility */}
      <main className="mx-auto max-w-7xl px-3.5 py-3 sm:px-6 sm:py-5 lg:px-8 space-y-3 sm:space-y-4">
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

        {/* Results Metadata Strip */}
        <div className="flex items-center justify-between text-xs text-muted-foreground px-1 py-0.5">
          <div className="flex items-center gap-1.5">
            <span className="size-1.5 bg-primary inline-block" />
            <span className="font-bold text-foreground">{sectionTitle}</span>
            <span>·</span>
            <span>
              প্রদর্শিত <strong className="text-foreground">{formatBnNumber(institutions.length)}</strong>টি
            </span>
          </div>

          <span className="text-[13px] text-muted-foreground hidden xs:inline">
            রিপোর্টের সংখ্যা অনুযায়ী সাজানো
          </span>
        </div>

        {/* Institution Dossier Cards Grid — 2 Columns on Mobile, 3 on Desktop */}
        {loadError ? (
          <Card className="border-2 border-dashed border-foreground bg-card p-6 sm:p-10 text-center shadow-hard">
            <CardContent className="flex flex-col items-center p-0">
              <div className="mx-auto flex size-12 items-center justify-center border-2 border-foreground bg-muted text-foreground">
                <FileQuestion className="size-6" />
              </div>
              <h3 className="mt-3 font-heading text-base sm:text-lg font-black text-foreground">
                প্রতিষ্ঠানের তালিকা এখন পাওয়া যাচ্ছে না
              </h3>
              <p className="mt-1 max-w-md text-xs leading-relaxed text-muted-foreground">
                {loadError} এটি “কোনো প্রতিষ্ঠান নেই” নয় — সার্ভার থেকে তথ্য
                আসেনি বলে তালিকা দেখানো যাচ্ছে না।
              </p>
              <Button
                asChild
                size="sm"
                className="mt-4 border-2 border-foreground bg-primary px-3.5 text-xs font-bold text-primary-foreground shadow-hard-sm cursor-pointer"
              >
                <Link href="/institutions">আবার চেষ্টা করুন</Link>
              </Button>
            </CardContent>
          </Card>
        ) : institutions.length > 0 ? (
          <div className="grid grid-cols-2 gap-2 min-[480px]:gap-3 sm:gap-4 lg:grid-cols-3">
            {institutions.map((institution) => (
              <InstitutionCard institution={institution} key={institution.slug} />
            ))}
          </div>
        ) : (
          /* Elevated Neo-Brutalist Empty State */
          <Card className="border-2 border-dashed border-foreground bg-card p-6 sm:p-10 text-center shadow-hard">
            <CardContent className="flex flex-col items-center p-0">
              <div className="mx-auto flex size-12 items-center justify-center border-2 border-foreground bg-muted text-foreground">
                <FileQuestion className="size-6" />
              </div>
              <h3 className="mt-3 font-heading text-base sm:text-lg font-black text-foreground">
                এই অনুসন্ধানে কোনো প্রকাশিত প্রতিষ্ঠান পাওয়া যায়নি
              </h3>
              <p className="mt-1 max-w-md text-xs leading-relaxed text-muted-foreground">
                বানান বা এলাকা পরিবর্তন করে দেখুন। কোনো প্রতিষ্ঠান শুধুমাত্র রেজিস্ট্রি তালিকায়
                থাকলেই প্রদর্শিত হবে না; তার নামে অনুমোদিত ও প্রকাশিত নাগরিক রিপোর্ট থাকতে হবে।
              </p>

              <div className="mt-4 flex flex-wrap items-center justify-center gap-2.5">
                {hasActiveFilters && (
                  <Button
                    asChild
                    variant="outline"
                    size="sm"
                    className="border-2 border-border bg-background text-xs font-bold text-foreground shadow-hard-sm cursor-pointer"
                  >
                    <Link href="/institutions">
                      <FilterX className="size-3.5 mr-1" />
                      <span>ফিল্টার রিসেট</span>
                    </Link>
                  </Button>
                )}
                <Button
                  asChild
                  size="sm"
                  className="border-2 border-foreground bg-primary px-3.5 text-xs font-bold text-primary-foreground shadow-hard-sm cursor-pointer"
                >
                  <Link href="/report/new">
                    <span>নতুন অভিযোগ দাখিল করুন</span>
                    <ArrowRight className="size-3.5 ml-1" />
                  </Link>
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Pagination Strip */}
        {meta.totalPages > 1 && (
          <div className="pt-2">
            <Pagination basePath="/institutions" meta={meta} params={raw} />
          </div>
        )}

        {/* Explanatory Information Note */}
        <Alert
          variant="default"
          className="border border-border bg-card p-3 sm:p-4 text-foreground shadow-hard-sm mt-4"
        >
          <Info className="size-3.5 text-primary" />
          <AlertTitle className="font-heading font-bold text-xs sm:text-sm">
            রিপোর্টে নিজে লেখা প্রতিষ্ঠানের নাম কীভাবে আসে?
          </AlertTitle>
          <AlertDescription className="mt-1 text-xs leading-relaxed text-muted-foreground">
            অভিযোগকারী “অন্যান্য প্রতিষ্ঠান” নির্বাচন করে নির্দিষ্ট কোনো অফিসের নাম লিখলে,
            রিপোর্টটি প্রকাশিত হওয়ার পর এলাকা অনুযায়ী আলাদা প্রোফাইল হিসেবে যুক্ত হয়।
            পরবর্তীতে মডারেটর উক্ত প্রতিষ্ঠানকে অফিসিয়াল রেজিস্ট্রির সঙ্গে ম্যাপিং করলে
            সব রিপোর্ট স্বয়ংক্রিয়ভাবে মূল প্রোফাইলে স্থানান্তরিত হয়।
          </AlertDescription>
        </Alert>
      </main>
    </div>
  );
}
