import Link from "next/link";
import {
  ArrowRight,
  Building2,
  FileQuestion,
  FileText,
  FilterX,
  Info,
  Scale,
  Search,
  ShieldCheck,
  UserRound,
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
  ResultsMetaRow,
  StatTile,
  StatTiles,
} from "../_shared/page-primitives";
import { FilterChip } from "@/components/sections/reports/filter-chip";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  formatBnCurrency,
  formatBnDate,
  formatBnNumber,
  formatBnPercent,
  toBnDigits,
} from "@/lib/format";
import { REPORT_CATEGORY_META } from "@/lib/domain/enums";
import { createPageMetadata } from "@/lib/seo";
import { getPeople } from "@/services";
import { userFacingError } from "@/services/_shared/api-error";
import type { PublicPerson } from "@/services/_shared/types";

// Same sensitivity rule as the person detail pages: names here are
// moderator-approved, but the directory itself stays out of search indexes.
export const metadata = createPageMetadata({
  title: "রিপোর্টে উল্লিখিত ব্যক্তি",
  description:
    "মডারেটর-অনুমোদনের পর প্রকাশিত সীমিত ব্যক্তি-রেকর্ডের তালিকা। নাম প্রকাশ মানেই দোষ প্রমাণ নয়।",
  path: "/people",
  index: false,
});

type PeoplePageProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

function firstValue(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

function PersonCard({ person }: { person: PublicPerson }) {
  const nameVisible = person.nameVisibility !== "hidden" && Boolean(person.fullName);
  const detailHref =
    nameVisible && person.slug
      ? `/people/${encodeURIComponent(person.slug)}`
      : undefined;

  return (
    <Card className="justify-between py-0 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-hard">
      <CardContent className="space-y-3 p-4 sm:p-5">
        <div className="flex items-start justify-between gap-2">
          <span className="grid size-11 shrink-0 place-items-center border-2 border-foreground bg-primary/10 text-primary shadow-hard-sm">
            <UserRound aria-hidden="true" className="size-5" />
          </span>
          {nameVisible ? (
            <Badge variant="secondary">
              <ShieldCheck aria-hidden="true" />
              {person.nameVisibility === "official_record"
                ? "সরকারি নথিভিত্তিক প্রকাশ"
                : "অনুমোদিত প্রকাশ"}
            </Badge>
          ) : (
            <Badge variant="outline">নাম গোপন</Badge>
          )}
        </div>

        <div className="min-w-0">
          <h2 className="font-heading text-base font-black leading-snug text-foreground sm:text-lg">
            {detailHref ? (
              <Link className="transition-colors hover:text-primary" href={detailHref}>
                {person.fullName}
              </Link>
            ) : (
              "নাম প্রকাশ করা হয়নি"
            )}
          </h2>
          {nameVisible && person.designation && (
            <p className="mt-0.5 truncate text-xs text-muted-foreground">
              {person.designation}
            </p>
          )}
          {person.institution?.nameBn && (
            <p className="mt-1.5 flex items-center gap-1.5 text-xs text-muted-foreground">
              <Building2 aria-hidden="true" className="size-3.5 shrink-0 text-primary" />
              {person.institution.slug ? (
                <Link
                  className="truncate font-bold text-foreground transition-colors hover:text-primary"
                  href={`/institutions/${encodeURIComponent(person.institution.slug)}`}
                >
                  {person.institution.nameBn}
                </Link>
              ) : (
                <span className="truncate font-bold text-foreground">
                  {person.institution.nameBn}
                </span>
              )}
            </p>
          )}
          {nameVisible && person.publicNote && (
            <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-muted-foreground">
              {person.publicNote}
            </p>
          )}
        </div>

        {person.metrics &&
          (person.metrics.recentReports !== undefined ||
            person.metrics.evidenceRate !== undefined ||
            person.metrics.money?.requested !== undefined ||
            person.metrics.money?.paid !== undefined ||
            person.metrics.byCategory?.[0] ||
            person.metrics.lastPublishedAt) && (
            <dl className="space-y-1 border-t border-border pt-3 text-[13px] leading-relaxed text-muted-foreground">
              {person.metrics.byCategory?.[0] && (
                <div className="flex justify-between gap-2">
                  <dt>প্রধান অভিযোগ</dt>
                  <dd className="font-bold text-foreground">
                    {
                      REPORT_CATEGORY_META[person.metrics.byCategory[0].category]
                        .label
                    }{" "}
                    ({formatBnNumber(person.metrics.byCategory[0].count)}টি)
                  </dd>
                </div>
              )}
              {person.metrics.recentReports !== undefined && (
                <div className="flex justify-between gap-2">
                  <dt>গত ৯০ দিনে</dt>
                  <dd className="font-bold text-foreground">
                    {formatBnNumber(person.metrics.recentReports)}টি রিপোর্ট
                  </dd>
                </div>
              )}
              {person.metrics.evidenceRate !== undefined && (
                <div className="flex justify-between gap-2">
                  <dt>প্রমাণ হার</dt>
                  <dd className="font-bold text-foreground">
                    {formatBnPercent(person.metrics.evidenceRate)}
                  </dd>
                </div>
              )}
              {(person.metrics.money?.requested !== undefined ||
                person.metrics.money?.paid !== undefined) && (
                <div className="flex justify-between gap-2">
                  <dt>উল্লিখিত অর্থ</dt>
                  <dd className="font-bold text-foreground">
                    {[
                      person.metrics.money.requested !== undefined
                        ? `চাওয়া ${formatBnCurrency(person.metrics.money.requested)}`
                        : null,
                      person.metrics.money.paid !== undefined
                        ? `দেওয়া ${formatBnCurrency(person.metrics.money.paid)}`
                        : null,
                    ]
                      .filter(Boolean)
                      .join(" · ")}
                  </dd>
                </div>
              )}
              {person.metrics.lastPublishedAt && (
                <div className="flex justify-between gap-2">
                  <dt>সর্বশেষ রিপোর্ট</dt>
                  <dd className="font-bold text-foreground">
                    {formatBnDate(person.metrics.lastPublishedAt)}
                  </dd>
                </div>
              )}
            </dl>
          )}

        <div className="flex items-center justify-between gap-2 border-t border-border pt-3">
          <span className="flex items-center gap-1.5 text-xs font-bold text-foreground">
            <FileText aria-hidden="true" className="size-3.5 text-primary" />
            {formatBnNumber(person.reportCount)}টি প্রকাশিত রিপোর্ট
          </span>
          {detailHref && (
            <Button asChild size="xs" variant="outline">
              <Link href={detailHref}>
                রেকর্ড দেখুন
                <ArrowRight aria-hidden="true" />
              </Link>
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  );
}

export default async function PeoplePage({ searchParams }: PeoplePageProps) {
  const raw = await searchParams;
  const search = firstValue(raw.search)?.trim() || undefined;
  const pageParam = Number.parseInt(firstValue(raw.page) ?? "1", 10);
  const page = Number.isFinite(pageParam) && pageParam > 0 ? pageParam : 1;

  let loadError: string | null = null;
  let response: Awaited<ReturnType<typeof getPeople>> | null = null;
  try {
    response = await getPeople({ page, limit: 12, search });
  } catch (error) {
    console.error("People list failed:", error);
    loadError = userFacingError(
      error,
      "ব্যক্তি-রেকর্ডের তালিকা এখন লোড করা যাচ্ছে না। কিছুক্ষণ পরে আবার চেষ্টা করুন।",
    );
  }

  const people = response?.data ?? [];
  const meta = response?.meta ?? { total: 0, page: 1, limit: 12, totalPages: 0 };
  const visibleReports = people.reduce(
    (sum, person) => sum + person.reportCount,
    0,
  );

  return (
    <PageShell>
      <PageHero>
        <HeroTopRow>
          <PageBreadcrumb current="উল্লিখিত ব্যক্তি" />
          <LiveBadge>
            {loadError
              ? "তালিকা লোড হয়নি"
              : `${formatBnNumber(meta.total)}টি অনুমোদিত রেকর্ড`}
          </LiveBadge>
        </HeroTopRow>

        <HeroTitleRow>
          <div className="min-w-0 flex-1">
            <PageTitle>রিপোর্টে উল্লিখিত ব্যক্তি</PageTitle>
            <PageLead>
              এখানে কেবল সেই ব্যক্তি-রেকর্ডগুলো আছে যেগুলো মডারেটর-অনুমোদনের
              পর প্রকাশযোগ্য হয়েছে। নাম দেখানো মানেই দোষ প্রমাণ নয় —
              প্রতিটি রিপোর্ট আলাদা নাগরিক নথি।
            </PageLead>
          </div>

          <StatTiles>
            <StatTile label="রেকর্ড" value={formatBnNumber(meta.total)} />
            <StatTile
              label="এই পাতায় রিপোর্ট"
              value={formatBnNumber(visibleReports)}
            />
            <StatTile
              label="পাতা"
              value={`${toBnDigits(meta.page)}/${toBnDigits(meta.totalPages || 1)}`}
            />
          </StatTiles>
        </HeroTitleRow>
      </PageHero>

      <DirectoryMain>
        <form
          action="/people"
          aria-label="ব্যক্তি-রেকর্ড অনুসন্ধান"
          className="flex items-center gap-2"
          method="GET"
          role="search"
        >
          <div className="relative min-w-0 flex-1">
            <Search
              aria-hidden="true"
              className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
            />
            <Input
              aria-label="নাম, পদবি বা প্রতিষ্ঠান দিয়ে খুঁজুন"
              className="pl-9"
              defaultValue={search ?? ""}
              name="search"
              placeholder="নাম, পদবি বা প্রতিষ্ঠান দিয়ে খুঁজুন..."
              type="search"
            />
          </div>
          <Button type="submit">খুঁজুন</Button>
        </form>

        {search && (
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="mr-1 text-[13px] font-bold text-muted-foreground">
              সক্রিয় ফিল্টার:
            </span>
            <FilterChip
              href="/people"
              icon={<Search aria-hidden="true" className="text-primary" />}
              label={`“${search}”`}
              removeLabel="অনুসন্ধান ফিল্টার মুছুন"
            />
          </div>
        )}

        <ResultsMetaRow>
          <div className="flex items-center gap-1.5">
            <span className="inline-block size-1.5 bg-primary" />
            <span className="font-bold text-foreground">
              অনুমোদিত ব্যক্তি-রেকর্ড
            </span>
            <span>·</span>
            <span>
              প্রদর্শিত{" "}
              <strong className="text-foreground">
                {formatBnNumber(people.length)}
              </strong>
              টি
            </span>
          </div>
          <span className="hidden min-[420px]:inline">
            শুধু প্রকাশযোগ্য রেকর্ডই এখানে আসে
          </span>
        </ResultsMetaRow>

        {loadError ? (
          <EmptyStateCard
            description={`${loadError} এটি “কোনো রেকর্ড নেই” নয় — সার্ভার থেকে তথ্য আসেনি বলে তালিকা দেখানো যাচ্ছে না।`}
            headingAs="h2"
            icon={<FileQuestion aria-hidden="true" className="size-6" />}
            title="ব্যক্তি-রেকর্ডের তালিকা এখন পাওয়া যাচ্ছে না"
          >
            <Button asChild size="sm">
              <Link href="/people">আবার চেষ্টা করুন</Link>
            </Button>
          </EmptyStateCard>
        ) : people.length > 0 ? (
          <div className="grid grid-cols-1 gap-3 min-[560px]:grid-cols-2 sm:gap-4 lg:grid-cols-3">
            {people.map((person) => (
              <PersonCard key={person.id || person.slug} person={person} />
            ))}
          </div>
        ) : (
          <EmptyStateCard
            description={
              search
                ? "বানান বদলে আবার খুঁজে দেখুন। কোনো ব্যক্তির নাম রিপোর্টে থাকলেই তা এখানে আসে না — মডারেটর-অনুমোদনের পরই রেকর্ড প্রকাশিত হয়।"
                : "কোনো ব্যক্তির নাম রিপোর্টে থাকলেই তা এখানে আসে না। মডারেটর-অনুমোদনের পরই রেকর্ড প্রকাশিত হয়; তেমন রেকর্ড জমা হলেই এই তালিকায় দেখা যাবে।"
            }
            headingAs="h2"
            icon={<FileQuestion aria-hidden="true" className="size-6" />}
            title={
              search
                ? "এই অনুসন্ধানে কোনো অনুমোদিত রেকর্ড পাওয়া যায়নি"
                : "এখনো কোনো অনুমোদিত ব্যক্তি-রেকর্ড প্রকাশিত হয়নি"
            }
          >
            {search && (
              <Button asChild size="sm" variant="outline">
                <Link href="/people">
                  <FilterX aria-hidden="true" />
                  <span>অনুসন্ধান মুছুন</span>
                </Link>
              </Button>
            )}
            <Button asChild size="sm">
              <Link href="/reports">
                <span>প্রকাশিত রিপোর্ট দেখুন</span>
                <ArrowRight aria-hidden="true" />
              </Link>
            </Button>
          </EmptyStateCard>
        )}

        {meta.totalPages > 1 && (
          <div className="pt-2">
            <Pagination basePath="/people" meta={meta} params={raw} />
          </div>
        )}

        <Alert className="mt-4">
          <Info aria-hidden="true" />
          <AlertTitle>নাম প্রকাশের নীতি ও আপিলের অধিকার</AlertTitle>
          <AlertDescription>
            এই তালিকার প্রতিটি রেকর্ড সীমিত ও অনুমোদিত তথ্য মাত্র; এটি কোনো
            আদালতের সিদ্ধান্ত বা অপরাধের চূড়ান্ত প্রমাণ নয়। তথ্যে ভুল থাকলে
            সংশোধনী বা আপিল চাওয়া যাবে —{" "}
            <Link
              className="inline-flex items-center gap-1 font-bold text-primary hover:underline"
              href="/appeal"
            >
              <Scale aria-hidden="true" className="size-3.5" />
              আপিল ও সংশোধন
            </Link>
            ।
          </AlertDescription>
        </Alert>
      </DirectoryMain>
    </PageShell>
  );
}
