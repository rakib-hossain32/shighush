import Link from "next/link";
import { ArrowUpRight, Scale, ShieldAlert, Users } from "lucide-react";

export function PeopleComparisonSection() {
  return (
    <div className="border-2 border-border bg-card shadow-hard">
      <div className="border-b-2 border-border p-5 sm:p-6 bg-card">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <span className="grid size-8 place-items-center border-2 border-border bg-background text-primary">
              <Users className="size-4" />
            </span>
            <div>
              <span className="font-mono text-xs font-bold uppercase tracking-wider text-primary">
                PERSONNEL & INTEGRITY BENCHMARKS
              </span>
              <h3 className="text-xl font-extrabold font-heading text-foreground">
                ব্যক্তি সংক্রান্ত রিপোর্ট ও দায়িত্বশীলতার মানদণ্ড
              </h3>
            </div>
          </div>
          <span className="border-2 border-warning/40 bg-warning/10 px-2.5 py-1  text-xs font-bold text-warning dark:text-warning">
            কঠোর নিরপেক্ষতা নীতি
          </span>
        </div>
      </div>

      <div className="p-5 sm:p-6 space-y-5">
        <div className="grid gap-6 lg:grid-cols-[1fr_auto]">
          <div className="space-y-3 max-w-3xl">
            <p className="text-sm text-foreground font-semibold leading-relaxed">
              শিঘুষ কোনো ব্যক্তিশত্রুতা বা চরিত্রহননের মাধ্যম নয়। এখানে কাউকে একতরফাভাবে দোষী সাব্যস্ত করা হয় না।
            </p>
            <p className="text-xs text-muted-foreground leading-relaxed">
              নাম প্রকাশের নীতিগত শর্ত পূরণ না হলে কোনো ব্যক্তির নাম এই প্ল্যাটফর্মে দেখানো হয় না। ভুল তথ্যের ক্ষেত্রে সংশোধনী ও আপিলের পথ খোলা আছে।
            </p>

            <div className="border-2 border-border bg-secondary/40 p-3.5 flex items-start gap-2.5 mt-4">
              <ShieldAlert className="size-4 text-primary shrink-0 mt-0.5" />
              <p className="text-xs text-muted-foreground leading-relaxed">
                ব্যক্তির নাম শুধু নীতিগত অনুমোদনের পরই প্রকাশ করা হয়; অনুমোদন না থাকলে নাম গোপন থাকে।
              </p>
            </div>
          </div>

          <div className="flex flex-col justify-center sm:items-end">
            <Link
              href="/methodology"
              className="inline-flex items-center gap-1.5 border-2 border-foreground bg-background px-4 py-2 text-xs font-bold text-foreground shadow-hard-sm transition-all hover:translate-x-0.5 hover:translate-y-0.5 hover:shadow-none cursor-pointer"
            >
              <Scale className="size-3.5 text-primary" />
              <span>পূর্ণ মেথডোলজি ও আপিল নীতি</span>
              <ArrowUpRight className="size-3.5" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

