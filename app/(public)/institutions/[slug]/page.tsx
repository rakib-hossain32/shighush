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
import { getInstitutionBySlug } from "@/services";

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
      path: `/institutions/${slug}`,
      index: false,
    });
  }

  const institution = response.data;

  return createPageMetadata({
    title: `${institution.nameBn} — নাগরিক রিপোর্ট ও রেকর্ড`,
    description: `${INSTITUTION_CATEGORY_META[institution.category]?.label || "সেবা"} খাতের নাগরিক প্রতিবেদন, যাচাইয়ের অবস্থা ও জবাবদিহিতার রেকর্ড।`,
    path: `/institutions/${institution.slug}`,
  });
}

export default async function InstitutionDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  let response = null;
  try {
    response = await getInstitutionBySlug(slug);
  } catch {
    // Handled by notFound() below.
  }
  if (!response) notFound();

  const institution = response.data;
  const reports = response.data.recentReports ?? [];
  const isReportedName = institution.source === "reported_name";

  const reportedAmount = reports.reduce(
    (sum, report) => sum + (report.money?.amount ?? 0),
    0,
  );

  const responses = reports
    .flatMap((report) => report.responses ?? [])
    .sort(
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
              className="flex items-center gap-1 text-[11px] sm:text-xs"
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
              <span className="font-bold text-foreground bg-muted px-1.5 py-0.5 text-[10px] sm:text-xs truncate max-w-[120px] sm:max-w-none">
                {institution.nameBn}
              </span>
            </nav>

            <div className="flex items-center gap-2">
              {isReportedName ? (
                <Badge
                  variant="secondary"
                  className="rounded-none border border-amber-600 bg-amber-500/15 px-2 py-0.5 text-[10px] sm:text-[11px] font-bold text-amber-900 dark:text-amber-300"
                >
                  <ShieldAlert className="size-3 mr-1 text-amber-700" />
                  <span>রিপোর্টে দেওয়া নাম</span>
                </Badge>
              ) : (
                <Badge
                  variant="default"
                  className="rounded-none border border-foreground bg-accent px-2 py-0.5 text-[10px] sm:text-[11px] font-bold text-accent-foreground shadow-[1px_1px_0_var(--foreground)]"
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
                <span className="border border-primary/30 bg-primary/10 px-1.5 py-0.5 text-[10px]">
                  {categoryLabel}
                </span>
                <span>·</span>
                <span className="text-muted-foreground text-[11px]">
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
                {institution.serviceArea && (
                  <span className="hidden sm:inline"> (এখতিয়ার: {institution.serviceArea})</span>
                )}
              </div>
            </div>

            {/* Actions: Inline on mobile, easy to click */}
            <div className="flex items-center gap-2 shrink-0 pt-1 sm:pt-0">
              <Link
                href="/report/new"
                className="inline-flex items-center gap-1 border-2 border-foreground bg-primary px-3 py-1.5 sm:px-3.5 sm:py-2 text-[11px] sm:text-xs font-bold text-foreground shadow-[1.5px_1.5px_0_var(--foreground)] sm:shadow-[2px_2px_0_var(--foreground)] transition-all hover:translate-x-0.5 hover:translate-y-0.5 hover:shadow-none cursor-pointer whitespace-nowrap"
              >
                <Plus className="size-3.5" />
                <span>অভিযোগ লিখুন</span>
              </Link>

              <Link
                href={`/reports?institution=${encodeURIComponent(institution.slug)}`}
                className="inline-flex items-center gap-1 border-2 border-border bg-background px-2.5 py-1.5 sm:px-3 sm:py-2 text-[11px] sm:text-xs font-bold text-foreground shadow-[1.5px_1.5px_0_var(--foreground)] hover:border-foreground transition-all cursor-pointer whitespace-nowrap"
              >
                <Files className="size-3 text-primary" />
                <span>সব নথি ({formatBnNumber(institution.metrics?.totalReports ?? reports.length)})</span>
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
            metrics={institution.metrics}
            reportedAmount={reportedAmount}
          />
        )}

        {/* Main Dossier Content & Sidebar Grid */}
        <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_320px]">
          {/* Main Case Dossiers & Analytics */}
          <div className="space-y-5 min-w-0">
            <InstitutionReportList reports={reports} />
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
