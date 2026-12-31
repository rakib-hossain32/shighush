import Link from "next/link";
import { CloudOff, FileQuestion, RotateCcw } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { SectionCard } from "@/components/sections/shared/section-primitives";

/**
 * Honest statistics states. When the backend is unreachable or has no
 * published data yet, the page says so in Bengali — it never substitutes
 * invented numbers.
 */
export function StatisticsErrorState({ retryHref }: { retryHref: string }) {
  return (
    <Card
      className="border-destructive/50 px-6 py-10 text-center shadow-hard sm:px-10"
      role="alert"
    >
      <span className="mx-auto grid size-12 place-items-center border-2 border-destructive/50 bg-destructive/10 text-destructive">
        <CloudOff aria-hidden="true" className="size-6" />
      </span>
      <h2 className="mt-4 font-heading text-lg font-extrabold text-foreground sm:text-xl">
        পরিসংখ্যান এখন লোড করা যাচ্ছে না
      </h2>
      <p className="mx-auto mt-2 max-w-md text-xs leading-relaxed text-muted-foreground sm:text-sm">
        সার্ভারের সঙ্গে সংযোগ করা যায়নি, তাই কোনো সংখ্যা দেখানো হচ্ছে না।
        অনুমানভিত্তিক সংখ্যা প্রকাশ করা হয় না — কিছুক্ষণ পরে আবার চেষ্টা করুন।
      </p>
      <Button asChild className="mt-5" size="sm">
        <Link href={retryHref}>
          <RotateCcw aria-hidden="true" />
          আবার চেষ্টা করুন
        </Link>
      </Button>
    </Card>
  );
}

export function StatisticsEmptyState() {
  return (
    <SectionCard className="border-dashed px-6 py-10 text-center sm:px-10">
      <span className="mx-auto grid size-12 place-items-center border-2 border-border bg-background text-primary">
        <FileQuestion aria-hidden="true" className="size-6" />
      </span>
      <h2 className="mt-4 font-heading text-lg font-extrabold text-foreground sm:text-xl">
        এই সময়সীমায় এখনো কোনো প্রকাশিত রিপোর্ট নেই
      </h2>
      <p className="mx-auto mt-2 max-w-md text-xs leading-relaxed text-muted-foreground sm:text-sm">
        পরিসংখ্যান শুধু মডারেশন শেষে প্রকাশিত রিপোর্ট থেকে হিসাব করা হয়।
        প্রকাশিত রিপোর্ট জমা হলেই এখানে সংখ্যা দেখা যাবে। অন্য সময়সীমা
        বেছে দেখতে পারেন।
      </p>
      <Button asChild className="mt-5" size="sm" variant="outline">
        <Link href="/report/new">অভিযোগ দাখিল করুন</Link>
      </Button>
    </SectionCard>
  );
}
