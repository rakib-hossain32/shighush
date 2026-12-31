import { CategoryOverviewSection } from "@/components/sections/home/category-overview-section";
import { ComparisonPreviewSection } from "@/components/sections/home/comparison-preview-section";
import { FinalCtaSection } from "@/components/sections/home/final-cta-section";
import { InstitutionPreviewSection } from "@/components/sections/home/institution-preview-section";
import { LocationSection } from "@/components/sections/home/location-section";
import { FaqSection } from "@/components/sections/home/faq-section";
import { PlatformIntroSection } from "@/components/sections/home/platform-intro-section";
import { ProcessSection } from "@/components/sections/home/process-section";
import { RecentReportsSection } from "@/components/sections/home/recent-reports-section";
import { VerificationSection } from "@/components/sections/home/verification-section";
import { createPageMetadata } from "@/lib/seo";
import { StatisticsSection } from "@/components/sections/home/statistics-section";
import HeroSection from "@/components/sections/home/hero-section";
import { getPublicStatistics, getReports } from "@/services";
import type { PublicReport, Statistics } from "@/services/_shared/types";

export const metadata = createPageMetadata({
  title: "শিবচরের নাগরিক নথি",
  description:
    "শিবচরের জনসেবা, অনিয়ম ও জবাবদিহিতার নাগরিক-প্রতিবেদন এক জায়গায় দেখুন।",
  path: "/",
});

export default async function HomePage() {
  // One statistics payload feeds every number on the home page, so the
  // sections can never contradict each other. A failed fetch becomes an
  // honest error state in each section — never invented numbers.
  const [reportsResult, statisticsResult] = await Promise.allSettled([
    getReports({ limit: 50 }),
    getPublicStatistics("30d"),
  ]);
  const reports: PublicReport[] =
    reportsResult.status === "fulfilled" ? reportsResult.value.data : [];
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

  const latestReport = reports.length > 0 ? reports[0] : null;

  return (
    <div className="overflow-hidden">
      <HeroSection latestReport={latestReport} reports={reports} />
      <StatisticsSection statistics={statistics} />
      <PlatformIntroSection />
      <RecentReportsSection />
      <CategoryOverviewSection />
      <ComparisonPreviewSection statistics={statistics} />
      <ProcessSection />
      <InstitutionPreviewSection />
      <VerificationSection />
      <LocationSection statistics={statistics} />
      <FaqSection />
      <FinalCtaSection />
    </div>
  );
}

