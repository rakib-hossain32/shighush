import Link from "next/link";
import { FileQuestion, FilterX, RotateCcw } from "lucide-react";

import { Button } from "@/components/ui/button";

type AdminReportsEmptyStateProps = {
  hasActiveFilters?: boolean;
};

export function AdminReportsEmptyState({ hasActiveFilters = false }: AdminReportsEmptyStateProps) {
  return (
    <div className="border-2 border-dashed border-foreground bg-card p-8 text-center shadow-hard sm:p-12">
      <div className="mx-auto flex size-14 items-center justify-center border-2 border-foreground bg-muted text-foreground">
        <FileQuestion className="size-7 text-primary" />
      </div>

      <h3 className="mt-4 font-heading text-base font-bold text-foreground">
        এই ফিল্টারে কোনো নথি পাওয়া যায়নি
      </h3>

      <p className="mx-auto mt-2 max-w-md text-xs leading-relaxed text-muted-foreground">
        অন্য কোনো ভিউ, দায়িত্বপ্রাপ্ত ব্যক্তি বা অবস্থা নির্বাচন করে দেখতে পারেন। অথবা সব ফিল্টার
        মুছে মূল তালিকায় ফিরে যান। কিউ সম্পূর্ণ খালি থাকাও সুসংবাদ!
      </p>

      <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
        {hasActiveFilters && (
          <Button asChild variant="outline">
            <Link href="/admin/reports">
              <FilterX />
              ফিল্টার রিসেট করুন
            </Link>
          </Button>
        )}

        <Button asChild>
          <Link href="/admin/reports?view=active">
            <RotateCcw />
            চলমান মডারেশন কিউ দেখুন
          </Link>
        </Button>
      </div>
    </div>
  );
}
