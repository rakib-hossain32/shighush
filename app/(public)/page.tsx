import { CategoryOverviewSection } from "@/components/sections/home/category-overview-section";
import { DataExplorerSection } from "@/components/sections/home/data-explorer-section";
import { FinalCtaSection } from "@/components/sections/home/final-cta-section";
import { InstitutionPreviewSection } from "@/components/sections/home/institution-preview-section";
import { FaqSection } from "@/components/sections/home/faq-section";
import { ProcessSection } from "@/components/sections/home/process-section";
import { RecentReportsSection } from "@/components/sections/home/recent-reports-section";
import { TrustBlockSection } from "@/components/sections/home/trust-block-section";
import { createPageMetadata } from "@/lib/seo";
import HeroSection from "@/components/sections/home/hero-section";
import { getPublicStatistics, getReports } from "@/services";
import type { PublicReport, Statistics } from "@/services/_shared/types";

export const metadata = createPageMetadata({
  title: "শিবচরের নাগরিক নথি",
  description:
    "শিবচরের জনসেবা, অনিয়ম ও জবাবদিহিতার নাগরিক-প্রতিবেদন এক জায়গায় দেখুন।",
  path: "/",
});

/**
 * Hero featured-record gate: the board is the site's proof-of-life slot, so
 * a test/gibberish title must never headline it. Prefer a meaningfully
 * titled report with evidence (or a higher verification level); fall back
 * to the latest meaningful title, then to the labelled sample board.
 */
function isMeaningfulTitle(report: PublicReport): boolean {
  const title = (report.title || report.summary || "").trim();
  return title.length >= 10 && /[\u0980-\u09FF]/.test(title);
}

function pickFeaturedReport(reports: PublicReport[]): PublicReport | null {
  const meaningful = reports.filter(isMeaningfulTitle);
  return (
    meaningful.find(
      (report) =>
        report.verificationLevel !== "unverified" ||
        (report.evidence?.length ?? 0) > 0,
    ) ??
    meaningful[0] ??
    null
  );
}

export default async function HomePage() {
  // One fetch feeds hero, recent reports and the published total, so the
  // sections can never contradict each other. A failed fetch becomes an
  // honest error/empty state — never invented numbers.
  const [reportsResult, statisticsResult] = await Promise.allSettled([
    getReports({ limit: 50 }),
    getPublicStatistics("30d"),
  ]);
  const reports: PublicReport[] =
    reportsResult.status === "fulfilled" ? reportsResult.value.data : [];
  const totalPublished: number | null =
    reportsResult.status === "fulfilled"
      ? (reportsResult.value.meta?.total ?? reports.length)
      : null;
  if (reportsResult.status === "rejected") {
    console.error("Failed to fetch reports for homepage:", reportsResult.reason);
  }
  const statistics: Statistics | null =
    statisticsResult.status === "fulfilled" ? statisticsResult.value.data : null;
  if (statisticsResult.status === "rejected") {
    console.error(
      "Failed to fetch statistics for homepage:",
      statisticsResult.reason,
    );
  }

  return (
    <div className="overflow-hidden">
      {/* ০১ Hero → ০২ Statistics → ০৩ Trust/Principles → ০৪ Recent →
          ০৫ Category → ০৬ Process → ০৭ Institutions+People → ০৮ FAQ → ০৯ CTA */}
      <HeroSection
        latestReport={pickFeaturedReport(reports)}
        reports={reports}
        totalPublished={totalPublished}
      />
      <DataExplorerSection statistics={statistics} />
      <TrustBlockSection />
      <RecentReportsSection
        reports={reports.slice(0, 3)}
        loadFailed={reportsResult.status === "rejected"}
      />
      <CategoryOverviewSection />
      <ProcessSection />
      <InstitutionPreviewSection />
      <FaqSection />
      <FinalCtaSection />
    </div>
  );
}
