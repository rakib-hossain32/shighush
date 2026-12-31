import Link from "next/link";
import { ShieldCheck } from "lucide-react";

import { PageFrame } from "@/components/page-frame";
import { Button } from "@/components/ui/button";
import { ProcessGuide } from "@/components/sections/report-form/process-guide";
import { ReportSubmissionForm } from "@/components/sections/report-form/report-submission-form";
import { SafetyRail, SafetyStrip, TrackingCard } from "@/components/sections/report-form/safety-rail";
import { createPageMetadata } from "@/lib/seo";

export const metadata = createPageMetadata({
  title: "নিরাপদে অভিযোগ জমা দিন",
  description:
    "পরিচয় সুরক্ষিত রেখে শিবচরের জনসেবা-সংক্রান্ত অভিজ্ঞতা নথিভুক্ত করুন।",
  path: "/report/new",
  index: false,
});

export default function NewReportPage() {
  return (
    <PageFrame
      badgeText="নাম ছাড়াই অভিযোগ"
      breadcrumbs={[{ label: "অভিযোগ জমা দিন" }]}
      copy="নাম বা অ্যাকাউন্ট ছাড়াই ঘটনার বস্তুনিষ্ঠ তথ্য দিন। নিজের বা অন্য কারও ব্যক্তিগত ফোন নম্বর বা NID লিখবেন না।"
      eyebrow="নিরাপদ অভিযোগ ফরম"
      title="নাগরিক অভিযোগ জমা দিন"
      action={
        <Button asChild size="sm">
          <Link href="/safety">
            <ShieldCheck aria-hidden="true" />
            <span>সুরক্ষা নীতি</span>
          </Link>
        </Button>
      }
    >
      <div className="flex flex-col gap-6 sm:gap-8">
        {/* On desktop (lg+), the full process overview is shown above the columns */}
        <div className="hidden lg:block">
          <ProcessGuide />
        </div>

        {/* Below lg the rail is hidden, so the compact safety strip carries the
            anonymity guarantee above the form instead of after it. */}
        <SafetyStrip />

        <div className="grid items-start gap-6 sm:gap-8 lg:grid-cols-[minmax(0,1fr)_340px]">
          <div className="flex min-w-0 flex-col gap-6 sm:gap-8">
            <ReportSubmissionForm />
            <TrackingCard className="lg:hidden" />
          </div>

          <SafetyRail />
        </div>
      </div>
    </PageFrame>
  );
}
