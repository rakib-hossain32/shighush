import Link from "next/link";
import { ArrowRight } from "lucide-react";

import { PageFrame } from "@/components/page-frame";
import { EditorialToc } from "@/components/sections/editorial";
import { ReviewLedger } from "@/components/sections/methodology/review-ledger";
import { VerificationGuide } from "@/components/sections/methodology/verification-guide";
import { Button } from "@/components/ui/button";
import { CtaCard } from "../_shared/page-primitives";
import { createPageMetadata } from "@/lib/seo";

export const metadata = createPageMetadata({
  title: "নথি প্রকাশের পদ্ধতি ও যাচাইকরণ নীতি",
  description:
    "গোপনীয়তা, প্রমাণ, প্রকাশনীতি ও আপিল—শিঘুষ কীভাবে নাগরিক প্রতিবেদন পর্যালোচনা ও যাচাই করে তা বিস্তারিত জানুন।",
  path: "/methodology",
});

export default function MethodologyPage() {
  return (
    <PageFrame
      badgeText="স্বচ্ছ ও উন্মুক্ত পদ্ধতি"
      breadcrumbs={[{ label: "পদ্ধতি ও স্বচ্ছতা" }]}
      copy="শিঘুষ কোনো অভিযোগকে একতরফা বা চূড়ান্ত রায় হিসেবে উপস্থাপন করে না। গোপনীয়তা যাচাই, নিরপেক্ষ ভাষা ও জবাবের সুযোগের পর মডারেটরের সিদ্ধান্তে নথি প্রকাশ, অতিরিক্ত তথ্য চাওয়া বা বাতিল — যেকোনোটি হতে পারে।"
      eyebrow="পদ্ধতি / স্বচ্ছতা ও বিশ্বাসযোগ্যতা"
      title="নাগরিক নথি কীভাবে যাচাই ও প্রকাশ হয়"
      action={
        <Button asChild>
          <Link href="/reports">
            <span>প্রকাশিত নথি দেখুন</span>
            <ArrowRight aria-hidden="true" />
          </Link>
        </Button>
      }
    >
      <div className="space-y-10 sm:space-y-14">
        <EditorialToc
          items={[
            { href: "#review", label: "৪-স্তরের পর্যালোচনা" },
            { href: "#verification", label: "যাচাইকরণের স্তর" },
          ]}
        />

        <ReviewLedger />
        <VerificationGuide />

        <CtaCard
          description="নাম বা অ্যাকাউন্ট ছাড়াই রিপোর্ট করা যায়। জমা দেওয়ার আগে নিরাপত্তা নির্দেশিকাটি একবার পড়ে নিন।"
          title="নিজের অভিজ্ঞতা নথিভুক্ত করুন"
        >
          <Button asChild>
            <Link href="/report/new">
              <span>রিপোর্ট করুন</span>
              <ArrowRight aria-hidden="true" />
            </Link>
          </Button>
          <Button asChild variant="outline">
            <Link href="/safety">নিরাপত্তা নির্দেশিকা</Link>
          </Button>
        </CtaCard>
      </div>
    </PageFrame>
  );
}
