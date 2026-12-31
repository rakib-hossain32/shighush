import Link from "next/link";
import { ArrowUpRight, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { formatBnDate, toBnDigits } from "@/lib/format";
import type { Statistics } from "@/services/_shared/types";
import { HomeSection, SectionHeading } from "./home-shared";
import { StatisticsCounters } from "./statistics-section";
import { ComparisonContent } from "./comparison-preview-section";
import { LocationContent } from "./location-section";
import { SectionContainer } from "@/components/sections/shared/section-primitives";

/**
 * Section ০৬ — one data explorer: counters + comparison + area list,
 * previously the same 30-day payload rendered in sections ০২/০৬/১০.
 * Every number is labelled with its window (গত ৩০ দিন).
 */
export function DataExplorerSection({
  statistics,
}: {
  statistics: Statistics | null;
}) {
  const lowVolume =
    statistics !== null && statistics.totals.reports < 10;
  return (
    <HomeSection id="statistics" tone="card-strong" className="lg:py-24">
      <SectionContainer>
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <SectionHeading
              icon={Sparkles}
              eyebrow="০৬ — তথ্য অনুসন্ধান / গত ৩০ দিন"
              title="সংখ্যায় তুলে ধরা বাস্তব চিত্র।"
              description="নিচের সব সংখ্যা গত ৩০ দিনে প্রকাশিত রিপোর্ট থেকে হিসাব করা — সারা সময়ের মোট নয়। অপ্রকাশিত রিপোর্ট এই হিসাবে নেই।"
            />
            {statistics?.generatedAt ? (
              <p className="mt-2 text-xs text-muted-foreground">
                তথ্য হালনাগাদ: {formatBnDate(statistics.generatedAt)}
              </p>
            ) : null}
          </div>

          <div className="shrink-0">
            <Button asChild variant="outline">
              <Link href="/statistics">
                <span>পূর্ণাঙ্গ তুলনামূলক বিশ্লেষণ</span>
                <ArrowUpRight className="size-4" />
              </Link>
            </Button>
          </div>
        </div>

        {lowVolume ? (
          <p className="mt-8 border-2 border-dashed border-border bg-background p-4 text-xs leading-relaxed text-muted-foreground sm:text-sm">
            প্রকাশ শুরু হয়েছে — গত ৩০ দিনে{" "}
            {toBnDigits(statistics.totals.reports)}টি রিপোর্ট প্রকাশিত
            হয়েছে। সংখ্যা কম থাকায় হার বা র‍্যাংকিং দিয়ে বড় সিদ্ধান্ত
            টানা যাবে না; প্রতিটি নথি আলাদা করে পড়ুন।
          </p>
        ) : null}

        <StatisticsCounters statistics={statistics} />
        <ComparisonContent statistics={statistics} />
        <LocationContent statistics={statistics} />

        <div className="mt-10 flex flex-col items-start justify-between gap-4 border border-dashed border-border bg-muted/40 p-4 sm:flex-row sm:items-center sm:p-5">
          <p className="text-xs text-muted-foreground sm:text-sm">
            <strong className="text-foreground">তথ্যসূত্র ও যাচাই:</strong>{" "}
            প্রতিটি সংখ্যা নাগরিক প্রতিবেদনের ওপর ভিত্তি করে সংকলিত; এটি
            কোনো আদালতের চূড়ান্ত আইনি রায় নয়।
          </p>
          <Button
            asChild
            variant="link"
            size="xs"
            className="h-auto shrink-0 px-0 whitespace-nowrap"
          >
            <Link href="/methodology">যাচাই পদ্ধতি পড়ুন →</Link>
          </Button>
        </div>
      </SectionContainer>
    </HomeSection>
  );
}
