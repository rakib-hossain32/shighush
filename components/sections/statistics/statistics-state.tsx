import Link from "next/link";
import { CloudOff, FileQuestion, RotateCcw } from "lucide-react";

/**
 * Honest statistics states. When the backend is unreachable or has no
 * published data yet, the page says so in Bengali — it never substitutes
 * invented numbers.
 */
export function StatisticsErrorState({ retryHref }: { retryHref: string }) {
  return (
    <div
      className="border-2 border-destructive/50 bg-card p-6 text-center shadow-hard sm:p-10"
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
      <Link
        className="mt-5 inline-flex items-center gap-1.5 border-2 border-foreground bg-primary px-4 py-2 text-xs font-bold text-primary-foreground shadow-hard-sm transition-all hover:translate-x-0.5 hover:translate-y-0.5 hover:shadow-none"
        href={retryHref}
      >
        <RotateCcw aria-hidden="true" className="size-3.5" />
        আবার চেষ্টা করুন
      </Link>
    </div>
  );
}

export function StatisticsEmptyState() {
  return (
    <div className="border-2 border-dashed border-foreground/60 bg-card p-6 text-center shadow-hard sm:p-10">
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
      <Link
        className="mt-5 inline-flex items-center gap-1.5 border-2 border-foreground bg-background px-4 py-2 text-xs font-bold text-foreground shadow-hard-sm transition-all hover:translate-x-0.5 hover:translate-y-0.5 hover:shadow-none"
        href="/report/new"
      >
        অভিযোগ দাখিল করুন
      </Link>
    </div>
  );
}
