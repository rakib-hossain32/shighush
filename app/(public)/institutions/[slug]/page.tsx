import { notFound } from "next/navigation";
import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowLeft,
 
  CheckCircle2,
  Files,
  MapPin,
  Plus,
  ShieldAlert,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { InstitutionActivity } from "@/components/sections/institution-detail/institution-activity";
import { InstitutionInformationPanel } from "@/components/sections/institution-detail/institution-information-panel";
import { InstitutionMetrics } from "@/components/sections/institution-detail/institution-metrics";
import { InstitutionReportAnalysis } from "@/components/sections/institution-detail/institution-report-analysis";
import { InstitutionReportList } from "@/components/sections/institution-detail/institution-report-list";
import { INSTITUTION_CATEGORY_META } from "@/lib/domain/enums";
import { areaName, DISTRICT_BN } from "@/lib/domain/geo";
import { organizationKindLabel } from "@/lib/domain/institution-groups";
import { formatBnNumber } from "@/lib/format";
import { createPageMetadata } from "@/lib/seo";
import { getInstitutionBySlug, getReports } from "@/services";
import { isApiError, userFacingError } from "@/services/_shared/api-error";
import { DataError } from "@/components/data-state";
import {
  DetailLoadError,
  DirectoryMain,
  HeroTopRow,
  PageBreadcrumb,
  PageHero,
  PageShell,
  PageTitle,
} from "../../_shared/page-primitives";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  let response = null;
  try {
    response = await getInstitutionBySlug(slug);
  } catch {
    // Invalid or unpublished institution record is represented as not found.
  }

  if (!response) {
    return createPageMetadata({
      title: "প্রতিষ্ঠান পাওয়া যায়নি",
      description: "অনুরোধ করা প্রতিষ্ঠানটি পাওয়া যায়নি।",
      path: `/institutions/${encodeURIComponent(slug)}`,
      index: false,
    });
  }

  const institution = response.data;

  return createPageMetadata({
    title: `${institution.nameBn} — নাগরিক রিপোর্ট ও রেকর্ড`,
    description: `${INSTITUTION_CATEGORY_META[institution.category]?.label || "সেবা"} খাতের নাগরিক প্রতিবেদন, যাচাইয়ের অবস্থা ও জবাবদিহিতার রেকর্ড।`,
    path: `/institutions/${encodeURIComponent(institution.slug)}`,
  });
}

export default async function InstitutionDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ reportsPage?: string }>;
}) {
  const { slug } = await params;
  const reportsPageParam = Number.parseInt(
    (await searchParams).reportsPage ?? "1",
    10,
  );
  const reportsPage =
    Number.isFinite(reportsPageParam) && reportsPageParam > 0
      ? reportsPageParam
      : 1;
  let response = null;
  let loadError: string | undefined;
  try {
    response = await getInstitutionBySlug(slug);
  } catch (error) {
    if (!(isApiError(error) && error.status === 404)) {
      loadError = userFacingError(
        error,
        "প্রতিষ্ঠানের তথ্য এখন লোড করা যাচ্ছে না। কিছুক্ষণ পরে আবার চেষ্টা করুন।",
      );
    }
  }
  if (!response && loadError) {
    return (
      <DetailLoadError
        message={loadError}
        retryHref={`/institutions/${encodeURIComponent(slug)}`}
        title="প্রতিষ্ঠানের তথ্য লোড হয়নি"
      />
    );
  }
  if (!response) notFound();

  const institution = response.data;
  // `reports` is the recent set behind metrics/analysis/activity;
  // `listReports` is the paginated slice shown in the report list, so
  // paging beyond the first page never distorts the analysis sections.
  let reports = response.data.recentReports ?? [];
  let listReports: typeof reports | null = null;
  let reportsPagination:
    | { page: number; totalPages: number; total: number; basePath: string }
    | undefined;
  let reportsLoadError: string | null = null;
  try {
    const list = await getReports({
      institution: slug,
      page: reportsPage,
      limit: 10,
    });
    // Keep only true matches: the institution query can also surface
    // reported-name records that belong to a different profile.
    const matches = list.data.filter(
      (report) =>
        report.institution.slug === slug ||
        report.institution.id === institution.id ||
        (institution.nameBn !== "" &&
          report.institution.nameBn === institution.nameBn),
    );
    if (matches.length > 0) {
      listReports = matches;
      reportsPagination = {
        page: list.meta.page || reportsPage,
        totalPages: list.meta.totalPages,
        total: Math.max(list.meta.total, matches.length),
        basePath: `/institutions/${encodeURIComponent(slug)}`,
      };
      if (reports.length === 0) reports = matches;
    } else if (reportsPage > 1) {
      // A page beyond the matches: honest empty list with a way back,
      // never a silent repeat of page one.
      listReports = [];
      reportsPagination = {
        page: reportsPage,
        totalPages: reportsPage,
        total: institution.metrics?.totalReports ?? reports.length,
        basePath: `/institutions/${encodeURIComponent(slug)}`,
      };
    }
    // Page one with no query matches keeps the detail payload's recent
    // reports (reported-name profiles are not reachable by slug query).
  } catch (error) {
    if (reports.length === 0 || reportsPage > 1) {
      reportsLoadError = userFacingError(
        error,
        "এই প্রতিষ্ঠানের সাম্প্রতিক নথি এখন লোড করা যাচ্ছে না।",
      );
    }
  }
  if (listReports === null) listReports = reports;
  // Known total only: backend aggregate, else the listed reports as a
  // floor. Never a fabricated zero when neither is available.
  const totalReports =
    institution.metrics?.totalReports !== undefined
      ? Math.max(institution.metrics.totalReports, reports.length)
      : reports.length > 0
        ? reports.length
        : undefined;
  const isReportedName = institution.source === "reported_name";

  const responsesById = new Map(
    [...(response.data.responses ?? []), ...reports.flatMap((report) => report.responses ?? [])].map(
      (item) => [item.id || `${item.respondedAt}-${item.body}`, item] as const,
    ),
  );
  const responses = [...responsesById.values()].sort(
    (a, b) =>
      new Date(b.respondedAt).getTime() - new Date(a.respondedAt).getTime(),
  );

  const categoryLabel =
    INSTITUTION_CATEGORY_META[institution.category]?.label || "সেবা প্রতিষ্ঠান";

  return (
    <PageShell>
      <PageHero containerClassName="sm:py-5">
        <HeroTopRow>
          <PageBreadcrumb
            current={institution.nameBn}
            items={[{ href: "/institutions", label: "প্রতিষ্ঠান" }]}
          />
          <div className="flex items-center gap-2">
            {isReportedName ? (
              <Badge
                className="border-warning bg-warning/15 text-warning"
                variant="outline"
              >
                <ShieldAlert aria-hidden="true" />
                <span>রিপোর্টে দেওয়া নাম</span>
              </Badge>
            ) : (
              <Badge
                className="bg-accent text-accent-foreground"
                variant="outline"
              >
                <CheckCircle2 aria-hidden="true" />
                <span>যাচাইকৃত রেজিস্ট্রি</span>
              </Badge>
            )}
          </div>
        </HeroTopRow>

        <div className="flex flex-col gap-3 py-3 sm:py-4 lg:flex-row lg:items-center lg:justify-between lg:gap-4">
          <div className="min-w-0 flex-1">
            <div className="mb-1.5 flex flex-wrap items-center gap-2 text-sm font-bold text-primary">
              <span className="border border-primary/30 bg-primary/10 px-2.5 py-1 text-sm">
                {categoryLabel}
              </span>
              <span>·</span>
              <span className="text-sm text-muted-foreground">
                {organizationKindLabel(institution.organizationKind)}
              </span>
            </div>

            <PageTitle>{institution.nameBn}</PageTitle>
            {institution.nameEn && (
              <p className="mt-0.5 text-sm font-medium text-muted-foreground">
                {institution.nameEn}
              </p>
            )}

            <div className="mt-1.5 flex flex-wrap items-center gap-1.5 text-sm text-muted-foreground">
              <MapPin aria-hidden="true" className="size-4 shrink-0 text-primary" />
              <span className="font-medium text-foreground">{areaName(institution.location.area)}</span>
              <span>, {DISTRICT_BN}</span>
              {institution.serviceArea &&
              institution.serviceArea !== "upazila_wide" ? (
                <span>(এখতিয়ার: {areaName(institution.serviceArea)})</span>
              ) : null}
            </div>
          </div>

          <div className="flex shrink-0 flex-wrap items-center gap-2">
            <Button asChild className="flex-1 min-[480px]:flex-none">
              <Link
                href={`/report/new?institution=${encodeURIComponent(institution.slug)}${institution.location.area ? `&area=${encodeURIComponent(institution.location.area)}` : ""}`}
              >
                <Plus aria-hidden="true" />
                <span>অভিযোগ লিখুন</span>
              </Link>
            </Button>

            <Button asChild className="flex-1 min-[480px]:flex-none" variant="outline">
              <Link
                href={`/reports?institution=${encodeURIComponent(institution.slug)}`}
              >
                <Files aria-hidden="true" className="text-primary" />
                <span>
                  সব নথি
                  {totalReports !== undefined
                    ? ` (${formatBnNumber(totalReports)})`
                    : ""}
                </span>
              </Link>
            </Button>
          </div>
        </div>
      </PageHero>

      {/* 2. Main Content Body */}
      <DirectoryMain className="space-y-5">
        {/* 4 Neo-Brutalist Compact Metric Tiles (2-column on mobile) */}
        <InstitutionMetrics
          metrics={institution.metrics}
          totalReports={totalReports}
        />

        {/* Main Dossier Content & Sidebar Grid */}
        <div className="grid gap-5 md:grid-cols-[minmax(0,1fr)_300px] lg:grid-cols-[minmax(0,1fr)_340px]">
          {/* Main Case Dossiers & Analytics */}
          <div className="space-y-5 min-w-0">
            {reportsLoadError ? (
              <DataError message={reportsLoadError} title="সাম্প্রতিক নথি লোড হয়নি" />
            ) : (
              <InstitutionReportList
                pagination={reportsPagination}
                reports={listReports}
                totalReports={totalReports}
              />
            )}
            <InstitutionReportAnalysis
              institutionSlug={institution.slug}
              metrics={institution.metrics}
              reports={reports}
            />
            <InstitutionActivity reports={reports} responses={responses} />
          </div>

          {/* Right Information & Governance Sidebar */}
          <InstitutionInformationPanel
            institution={institution}
            responses={responses}
            responsesKnown={response.data.responsesKnown}
          />
        </div>

        {/* Bottom Back Navigation */}
        <div className="border-t-2 border-border pt-4">
          <Link
            href="/institutions"
            className="inline-flex min-h-11 items-center gap-2 text-sm font-bold text-muted-foreground transition-colors hover:text-foreground"
          >
            <ArrowLeft className="size-4 text-primary" />
            <span>সকল প্রতিষ্ঠান সূচিতে ফিরে যান</span>
          </Link>
        </div>
      </DirectoryMain>
    </PageShell>
  );
}
