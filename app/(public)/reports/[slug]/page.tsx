import { notFound } from "next/navigation";
import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, Plus } from "lucide-react";

import { ReportAppealCard } from "@/components/sections/reports/report-appeal-card";
import { ReportDetailContent } from "@/components/sections/reports/report-detail-content";
import { ReportDetailSidebar } from "@/components/sections/reports/report-detail-sidebar";
import { ReportDossierHeader } from "@/components/sections/reports/report-dossier-header";
import { ReportEvidenceGallery } from "@/components/sections/reports/report-evidence-gallery";
import { ReportFlagForm } from "@/components/sections/reports/report-flag-form";
import { ReportTimeline } from "@/components/sections/reports/report-timeline";
import { Button } from "@/components/ui/button";
import { formatCaseId } from "@/lib/format";
import { createPageMetadata } from "@/lib/seo";
import { getReportBySlug } from "@/services";
import { isApiError, userFacingError } from "@/services/_shared/api-error";

type PageProps = {
  params: Promise<{ slug: string }>;
};

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { slug } = await params;

  try {
    const response = await getReportBySlug(slug);
    const report = response?.data;

    if (!report) {
      return createPageMetadata({
        title: "নথি পাওয়া যায়নি",
        description: "অনুরোধ করা নাগরিক প্রতিবেদনটি পাওয়া যায়নি।",
        path: `/reports/${encodeURIComponent(slug)}`,
        index: false,
      });
    }

    const caseId = formatCaseId(report.publicId);
    return createPageMetadata({
      title: `${caseId}: ${report.title} — নাগরিক রেকর্ড`,
      description: report.summary || "শিবচরের প্রকাশিত নাগরিক প্রতিবেদন ও পর্যবেক্ষণ রেকর্ড।",
      path: `/reports/${encodeURIComponent(report.slug || slug)}`,
    });
  } catch {
    return createPageMetadata({
      title: "নথি পাওয়া যায়নি",
      description: "অনুরোধ করা নাগরিক প্রতিবেদনটি পাওয়া যায়নি।",
      path: `/reports/${encodeURIComponent(slug)}`,
      index: false,
    });
  }
}

export default async function ReportDetailPage({ params }: PageProps) {
  const { slug } = await params;

  let report = null;
  let loadError: string | undefined;
  try {
    const response = await getReportBySlug(slug);
    report = response?.data ?? null;
  } catch (error) {
    // A backend outage is not a missing report: say so honestly
    // instead of rendering a 404.
    if (!(isApiError(error) && error.status === 404)) {
      loadError = userFacingError(
        error,
        "নথিটি এখন লোড করা যাচ্ছে না। কিছুক্ষণ পরে আবার চেষ্টা করুন।",
      );
    }
  }

  if (!report && loadError) {
    return (
      <main className="mx-auto max-w-3xl px-4 py-16">
        <div
          className="border-2 border-destructive/60 bg-destructive/5 p-6 shadow-hard"
          role="alert"
        >
          <h1 className="font-heading text-xl font-black">নথি লোড হয়নি</h1>
          <p className="mt-2 text-sm leading-7 text-muted-foreground">{loadError}</p>
          <Link
            className="mt-4 inline-flex border-2 border-foreground bg-primary px-4 py-2 text-xs font-bold shadow-hard-sm"
            href={`/reports/${encodeURIComponent(slug)}`}
          >
            আবার চেষ্টা করুন
          </Link>
        </div>
      </main>
    );
  }

  if (!report) {
    notFound();
  }

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col justify-between">
      <div>
        {/* 1. Modular Dossier Header (Breadcrumb, Case Stamps, Quick Meta Chips) */}
        <ReportDossierHeader report={report} />

        {/* 2. Main Body Dossier Grid */}
        <main className="mx-auto max-w-7xl px-3.5 py-4 sm:px-6 sm:py-6 lg:px-8 space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 lg:gap-7 items-start">
            {/* Left Column: Narrative Story & Evidence (if any) */}
            <div className="lg:col-span-2 space-y-5">
              <ReportDetailContent report={report} />
              <ReportEvidenceGallery report={report} />
            </div>

            {/* Right Column: Dossier Ledger Facts */}
            <div className="lg:col-span-1">
              <ReportDetailSidebar report={report} />
            </div>
          </div>

          {/* 3. Timeline & Institutional Response (Above the Appeal section) */}
          <ReportTimeline report={report} />

          {/* 4. Public flag + official appeal */}
          <ReportFlagForm report={report} />
          <ReportAppealCard report={report} />
        </main>
      </div>

      {/* 4. Bottom Dossier Footer Strip */}
      <footer className="border-t-2 border-foreground bg-muted/20 py-3.5 px-3.5 sm:px-6 lg:px-8 mt-8">
        <div className="mx-auto max-w-7xl flex flex-wrap items-center justify-between gap-3 text-xs">
          <Link
            href="/reports"
            className="inline-flex items-center gap-1.5 font-bold text-muted-foreground hover:text-foreground transition-colors"
          >
            <ArrowLeft className="size-3.5" />
            <span>সব অভিযোগ নথিতে ফিরে যান</span>
          </Link>

          <div className="flex items-center gap-2">
            <span className="text-muted-foreground hidden sm:inline">
              আপনার কোনো অভিযোগ আছে?
            </span>
            <Button
              asChild
              className="h-8 border-2 border-foreground bg-primary px-3 text-xs font-bold text-primary-foreground shadow-hard-sm hover:translate-x-0.5 hover:translate-y-0.5 hover:shadow-none transition-all cursor-pointer gap-1"
            >
              <Link href="/report/new">
                <Plus className="size-3" />
                <span>নতুন অভিযোগ দাখিল করুন</span>
              </Link>
            </Button>
          </div>
        </div>
      </footer>
    </div>
  );
}
