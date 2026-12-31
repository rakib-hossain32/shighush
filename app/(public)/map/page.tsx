import Link from "next/link";
import { ArrowRight, Plus } from "lucide-react";

import { PageFrame } from "@/components/page-frame";
import { AreaMapBoard } from "@/components/sections/map/area-map-board";
import { MapReadingNotes } from "@/components/sections/map/map-reading-notes";
import { Button } from "@/components/ui/button";
import { createPageMetadata } from "@/lib/seo";
import { getReports } from "@/services";
import { DataError } from "@/components/data-state";
import { userFacingError } from "@/services/_shared/api-error";
import type { PublicReport } from "@/services/_shared/types";

export const metadata = createPageMetadata({
  title: "নাগরিক টেরিটরি ও এলাকাভিত্তিক ম্যাপ ভিউ",
  description:
    "শিবচর উপজেলার ১৯টি ইউনিয়ন ও পৌরসভার নাগরিক অভিযোগের এলাকাভিত্তিক গোপনীয়তা-সুরক্ষিত ডিজিটাল রেকর্ড ও অডিট চিত্র।",
  path: "/map",
});

export default async function MapPage() {
  let reports: PublicReport[] = [];
  let loadError: string | null = null;
  try {
    const response = await getReports({ limit: 100 });
    reports = response?.data ?? [];
  } catch (error) {
    // An outage is not "zero reports in every area".
    loadError = userFacingError(
      error,
      "এলাকাভিত্তিক তথ্য এখন লোড করা যাচ্ছে না। কিছুক্ষণ পরে আবার চেষ্টা করুন।",
    );
  }

  return (
    <PageFrame
      badgeText="গোপনীয়তা-সুরক্ষিত টেরিটরি ভিউ"
      breadcrumbs={[{ label: "এলাকা পর্যবেক্ষণ ও ম্যাপ" }]}
      copy="শিবচর উপজেলার পৌরসভা ও ১৮টি ইউনিয়নের নাগরিক অভিযোগের aggregate ভৌগোলিক পর্যবেক্ষণ। এটি কোনো অভিযোগকারীর ব্যক্তিগত বা বাড়ির সুনির্দিষ্ট অবস্থান প্রকাশ করে না।"
      eyebrow="টেরিটরি ডসিয়ার / শিবচর উপজেলা"
      title="নাগরিক অভিযোগের এলাকাভিত্তিক ম্যাপ"
      action={
        <div className="flex flex-wrap items-center gap-2.5">
          <Button
            asChild
            variant="outline"
            className="border-2 border-foreground bg-background px-3.5 py-2 text-xs font-bold text-foreground shadow-hard-sm transition-all hover:translate-x-0.5 hover:translate-y-0.5 hover:shadow-none cursor-pointer"
          >
            <Link href="/statistics">
              <span>পরিসংখ্যান ড্যাশবোর্ড</span>
              <ArrowRight className="size-3.5 ml-1" />
            </Link>
          </Button>
          <Button
            asChild
            className="border-2 border-foreground bg-primary px-3.5 py-2 text-xs font-bold text-primary-foreground shadow-hard-sm transition-all hover:translate-x-0.5 hover:translate-y-0.5 hover:shadow-none cursor-pointer"
          >
            <Link href="/report/new">
              <Plus className="size-3.5 mr-1" />
              <span>অভিযোগ দাখিল করুন</span>
            </Link>
          </Button>
        </div>
      }
    >
      <div className="space-y-10">
        {loadError ? (
          <DataError message={loadError} title="ম্যাপের তথ্য লোড হয়নি" />
        ) : (
          <AreaMapBoard initialReports={reports} />
        )}
        <MapReadingNotes />
      </div>
    </PageFrame>
  );
}
