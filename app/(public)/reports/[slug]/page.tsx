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
import {
  DetailLoadError,
  DirectoryMain,
  PageShell,
} from "../../_shared/page-primitives";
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
      <DetailLoadError
        message={loadError}
        retryHref={`/reports/${encodeURIComponent(slug)}`}
        title="নথি লোড হয়নি"
      />
    );
  }

  if (!report) {
    notFound();
  }

  return (
    <PageShell className="flex flex-col justify-between">
      <div>
        {/* 1. Modular Dossier Header (Breadcrumb, Case Stamps, Quick Meta Chips) */}
        <ReportDossierHeader report={report} />

        {/* 2. Main Body Dossier Grid */}
        <DirectoryMain className="space-y-5">
          <div className="grid grid-cols-1 items-start gap-5 md:grid-cols-[minmax(0,1fr)_300px] lg:grid-cols-3 lg:gap-7">
            {/* Left Column: Narrative Story & Evidence (if any) */}
            <div className="min-w-0 space-y-5 lg:col-span-2">
              <ReportDetailContent report={report} />
              <ReportEvidenceGallery report={report} />
            </div>

            {/* Right Column: Dossier Ledger Facts */}
            <div className="min-w-0 lg:col-span-1">
              <ReportDetailSidebar report={report} />
            </div>
          </div>

          {/* 3. Timeline & Institutional Response (Above the Appeal section) */}
          <ReportTimeline report={report} />

          {/* 4. Public flag + official appeal */}
          <ReportFlagForm report={report} />
          <ReportAppealCard report={report} />
        </DirectoryMain>
      </div>

      {/* 4. Bottom Dossier Footer Strip */}
      <footer className="mt-8 border-t-2 border-foreground bg-muted/20 px-4 py-4 sm:px-6 lg:px-8">
        <div className="mx-auto flex max-w-7xl flex-col gap-3 text-sm min-[560px]:flex-row min-[560px]:flex-wrap min-[560px]:items-center min-[560px]:justify-between">
          <Link
            href="/reports"
            className="inline-flex min-h-11 items-center gap-1.5 font-bold text-muted-foreground transition-colors hover:text-foreground"
          >
            <ArrowLeft aria-hidden="true" className="size-4" />
            <span>সব অভিযোগ নথিতে ফিরে যান</span>
          </Link>

          <div className="flex flex-wrap items-center gap-2">
            <span className="hidden text-muted-foreground sm:inline">
              আপনার কোনো অভিযোগ আছে?
            </span>
            <Button asChild className="w-full min-[560px]:w-auto">
              <Link href="/report/new">
                <Plus aria-hidden="true" />
                <span>নতুন অভিযোগ দাখিল করুন</span>
              </Link>
            </Button>
          </div>
        </div>
      </footer>
    </PageShell>
  );
}
