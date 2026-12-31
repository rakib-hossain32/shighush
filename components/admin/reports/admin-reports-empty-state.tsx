import Link from "next/link";
import { FileQuestion, FilterX, UserX } from "lucide-react";

import { Button } from "@/components/ui/button";

/**
 * Empty is three different facts — filtered-to-nothing, my queue empty,
 * queue truly empty — and the copy must not claim one when it is another.
 */
export function AdminReportsEmptyState({
  hasActiveFilters = false,
}: {
  hasActiveFilters?: boolean;
}) {
  return (
    <div className="border-2 border-dashed border-foreground bg-card p-8 text-center shadow-hard-sm sm:p-12">
      <div className="mx-auto flex size-14 items-center justify-center border-2 border-foreground bg-muted text-foreground">
        <FileQuestion className="size-7 text-primary" />
      </div>
      <h3 className="mt-4 font-heading text-base font-bold text-foreground">
        {hasActiveFilters ? "এই ফিল্টারে কোনো নথি পাওয়া যায়নি" : "কিউতে এখন কোনো নথি নেই"}
      </h3>
      <p className="mx-auto mt-2 max-w-md text-xs leading-relaxed text-muted-foreground">
        {hasActiveFilters
          ? "শর্ত হয়তো খুব সংকীর্ণ, অথবা আপনার দায়িত্বে এখন কিছু নেই। দায়িত্বহীন কিউতে কাজ থাকতে পারে — সেটি দেখে নিন, অথবা ফিল্টার রিসেট করুন।"
          : "নতুন অভিযোগ জমা হলে তা এখানে আসবে।"}
      </p>
      <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
        <Button asChild>
          <Link href="/admin/reports?assignment=unassigned">
            <UserX />
            দায়িত্বহীন কিউ দেখুন
          </Link>
        </Button>
        {hasActiveFilters && (
          <Button asChild variant="outline">
            <Link href="/admin/reports?assignment=all">
              <FilterX />
              ফিল্টার রিসেট করুন
            </Link>
          </Button>
        )}
      </div>
    </div>
  );
}
