import { notFound } from "next/navigation";
import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowLeft,
 
  CheckCircle2,
  ChevronRight,
  Files,
  Home,
  MapPin,
  Plus,
  ShieldAlert,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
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
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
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
      <main className="mx-auto max-w-3xl px-4 py-16">
        <div
          className="border-2 border-destructive/60 bg-destructive/5 p-6 shadow-hard"
          role="alert"
        >
          <h1 className="font-heading text-xl font-black">প্রতিষ্ঠানের তথ্য লোড হয়নি</h1>
          <p className="mt-2 text-sm leading-7 text-muted-foreground">{loadError}</p>
          <Link
            className="mt-4 inline-flex border-2 border-foreground bg-primary px-4 py-2 text-xs font-bold shadow-hard-sm"
            href={`/institutions/${encodeURIComponent(slug)}`}
          >
            আবার চেষ্টা করুন
          </Link>
        </div>
      </main>
    );
  }
  if (!response) notFound();

  const institution = response.data;
  let reports = response.data.recentReports ?? [];
  let reportsLoadError: string | null = null;
  // Real recent reports even when the detail payload omits them:
  // query published reports for this institution and keep only matches.
  if (reports.length === 0) {
    try {
      const list = await getReports({ institution: slug, limit: 20 });
      reports = list.data.filter(
        (report) =>
          report.institution.slug === slug ||
          report.institution.id === institution.id ||
          (institution.nameBn !== "" &&
            report.institution.nameBn === institution.nameBn),
      );
    } catch (error) {
      reportsLoadError = userFacingError(
        error,
        "এই প্রতিষ্ঠানের সাম্প্রতিক নথি এখন লোড করা যাচ্ছে না।",
      );
      reports = [];
    }
  }
  const totalReports = Math.max(
    institution.metrics?.totalReports ?? 0,
    reports.length,
  );
  const isReportedName = institution.source === "reported_name";

  const reportedAmount = reports.reduce(
    (sum, report) => sum + (report.money?.amount ?? 0),
    0,
  );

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
    <div className="min-h-screen bg-background text-foreground">
      {/* 1. Compact Editorial Header — Deduplicated & Mobile Optimized */}
      <section className="relative border-b-2 border-border bg-card overflow-hidden">
        {/* Paper-grid background texture */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-[0.04] bg-[size:32px_32px] [background-image:linear-gradient(var(--foreground)_1px,transparent_1px),linear-gradient(90deg,var(--foreground)_1px,transparent_1px)]"
        />

        <div className="relative mx-auto max-w-7xl px-3.5 py-2.5 sm:px-6 sm:py-4 lg:px-8">
          {/* Top Row: Breadcrumbs + Status Stamp */}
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
              <Link
                href="/institutions"
                className="font-bold text-muted-foreground hover:text-primary transition-colors"
              >
                প্রতিষ্ঠান
              </Link>
              <ChevronRight className="size-3 text-muted-foreground/60" />
              <span className="font-bold text-foreground bg-muted px-1.5 py-0.5 text-xs sm:text-xs truncate max-w-[120px] sm:max-w-none">
                {institution.nameBn}
              </span>
            </nav>

            <div className="flex items-center gap-2">
              {isReportedName ? (
                <Badge
                  variant="secondary"
                  className="border border-warning bg-warning/15 px-2 py-0.5 text-xs sm:text-[13px] font-bold text-warning dark:text-warning"
                >
                  <ShieldAlert className="size-3 mr-1 text-warning" />
                  <span>রিপোর্টে দেওয়া নাম</span>
                </Badge>
              ) : (
                <Badge
                  variant="default"
                  className="border border-foreground bg-accent px-2 py-0.5 text-xs sm:text-[13px] font-bold text-accent-foreground shadow-hard-sm"
                >
                  <CheckCircle2 className="size-3 mr-1" />
                  <span>যাচাইকৃত রেজিস্ট্রি</span>
                </Badge>
              )}
            </div>
          </div>

          {/* Main Title Row: Compact & One-Line on Mobile */}
          <div className="py-2.5 sm:py-3.5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2.5 sm:gap-4">
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2 flex-wrap text-xs text-primary font-bold mb-1">
                <span className="border border-primary/30 bg-primary/10 px-1.5 py-0.5 text-xs">
                  {categoryLabel}
                </span>
                <span>·</span>
                <span className="text-muted-foreground text-[13px]">
                  {organizationKindLabel(institution.organizationKind)}
                </span>
              </div>

              <h1 className="font-heading text-xl sm:text-2xl lg:text-3xl font-black tracking-tight text-foreground leading-snug">
                {institution.nameBn}
              </h1>

              <div className="mt-1 flex items-center gap-1.5 text-xs text-muted-foreground">
                <MapPin className="size-3 text-primary shrink-0" />
                <span className="font-medium text-foreground">{areaName(institution.location.area)}</span>
                <span>, {DISTRICT_BN}</span>
                {institution.serviceArea &&
                institution.serviceArea !== "upazila_wide" ? (
                  <span className="hidden sm:inline">
                    {" "}
                    (এখতিয়ার: {areaName(institution.serviceArea)})
                  </span>
                ) : null}
              </div>
            </div>

            {/* Actions: Inline on mobile, easy to click */}
            <div className="flex items-center gap-2 shrink-0 pt-1 sm:pt-0">
              <Link
                href="/report/new"
                className="inline-flex items-center gap-1 border-2 border-foreground bg-primary px-3 py-1.5 sm:px-3.5 sm:py-2 text-[13px] sm:text-xs font-bold text-primary-foreground shadow-hard-sm sm:shadow-hard-sm transition-all hover:translate-x-0.5 hover:translate-y-0.5 hover:shadow-none cursor-pointer whitespace-nowrap"
              >
                <Plus className="size-3.5" />
                <span>অভিযোগ লিখুন</span>
              </Link>

              <Link
                href={`/reports?institution=${encodeURIComponent(institution.slug)}`}
                className="inline-flex items-center gap-1 border-2 border-border bg-background px-2.5 py-1.5 sm:px-3 sm:py-2 text-[13px] sm:text-xs font-bold text-foreground shadow-hard-sm hover:border-foreground transition-all cursor-pointer whitespace-nowrap"
              >
                <Files className="size-3 text-primary" />
                <span>সব নথি ({formatBnNumber(totalReports)})</span>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Main Content Body */}
      <main className="mx-auto max-w-7xl px-3.5 py-3 sm:px-6 sm:py-5 lg:px-8 space-y-4 sm:space-y-6">
        {/* 4 Neo-Brutalist Compact Metric Tiles (2-column on mobile) */}
        {institution.metrics && (
          <InstitutionMetrics
            metrics={{ ...institution.metrics, totalReports }}
            reportedAmount={
              institution.metrics.reportedAmount ?? reportedAmount
            }
          />
        )}

        {/* Main Dossier Content & Sidebar Grid */}
        <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_320px]">
          {/* Main Case Dossiers & Analytics */}
          <div className="space-y-5 min-w-0">
            {reportsLoadError ? (
              <DataError message={reportsLoadError} title="সাম্প্রতিক নথি লোড হয়নি" />
            ) : (
              <InstitutionReportList reports={reports} />
            )}
            <InstitutionReportAnalysis
              metrics={institution.metrics}
              reports={reports}
            />
            <InstitutionActivity reports={reports} />
          </div>

          {/* Right Information & Governance Sidebar */}
          <InstitutionInformationPanel
            institution={institution}
            responses={responses}
          />
        </div>

        {/* Bottom Back Navigation */}
        <div className="border-t-2 border-border pt-4">
          <Link
            href="/institutions"
            className="inline-flex items-center gap-2 text-xs sm:text-sm font-bold text-muted-foreground hover:text-foreground transition-colors"
          >
            <ArrowLeft className="size-4 text-primary" />
            <span>সকল প্রতিষ্ঠান সূচিতে ফিরে যান</span>
          </Link>
        </div>
      </main>
    </div>
  );
}
