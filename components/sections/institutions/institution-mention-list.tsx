import Link from "next/link";
import { ArrowUpRight, CircleAlert } from "lucide-react";

import { formatBnNumber } from "@/lib/format";
import type { InstitutionMention } from "@/services/_shared/types";

export function InstitutionMentionList({ mentions }: { mentions: InstitutionMention[] }) {
  if (!mentions.length) return null;

  return (
    <section className="border-2 border-amber-600/60 bg-amber-500/5">
      <div className="flex items-start gap-3 border-b border-amber-600/30 p-4 sm:p-5">
        <CircleAlert className="mt-0.5 size-5 shrink-0 text-amber-700" />
        <div>
          <h2 className="font-heading text-lg font-bold">রিপোর্টে উল্লেখিত প্রতিষ্ঠান-নাম</h2>
          <p className="mt-1 text-xs leading-6 text-muted-foreground">
            এগুলো প্রকাশিত রিপোর্টে ব্যবহৃত নাম; এখনো canonical registry-তে যাচাই বা যুক্ত করা হয়নি। নামের পাশে থাকা লিংক থেকে সংশ্লিষ্ট রিপোর্টগুলো পড়ুন।
          </p>
        </div>
      </div>
      <div className="divide-y divide-border">
        {mentions.map((mention) => (
          <div className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between sm:px-5" key={`${mention.name}-${mention.area}`}>
            <div className="min-w-0">
              <p className="break-words text-sm font-bold">{mention.name}</p>
              <p className="mt-1 text-xs text-muted-foreground">
                {mention.area || "এলাকা উল্লেখ নেই"} · {formatBnNumber(mention.reportCount)}টি প্রকাশিত রিপোর্ট
              </p>
            </div>
            <Link className="inline-flex shrink-0 items-center gap-1 text-xs font-bold underline underline-offset-4" href={`/reports?search=${encodeURIComponent(mention.name)}`}>
              রিপোর্ট দেখুন <ArrowUpRight className="size-3.5" />
            </Link>
          </div>
        ))}
      </div>
    </section>
  );
}
