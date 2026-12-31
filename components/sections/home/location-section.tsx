import Link from "next/link";
import { ArrowUpRight, MapPin, MapPinned, ShieldAlert, Sparkles } from "lucide-react";

import { AREAS, areaName } from "@/lib/domain/geo";
import { formatBnNumber } from "@/lib/format";
import type { Statistics } from "@/services/_shared/types";

export function LocationSection({
  statistics,
}: {
  statistics: Statistics | null;
}) {
  const areasWithReports = statistics?.byArea.slice(0, 8) ?? [];

  return (
    <section className="relative border-b-2 border-border bg-card/40 py-18 sm:py-24 lg:py-28">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid gap-12 lg:grid-cols-[0.9fr_1.1fr] lg:items-center">
          <div>
            <div className="inline-flex items-center gap-2 border border-primary/30 bg-primary/10 px-3 py-1 text-xs font-bold tracking-wider text-primary">
              <MapPinned aria-hidden="true" className="size-3.5" />
              <span>১০ — ভৌগোলিক ম্যাপিং / এলাকাভিত্তিক চিত্র</span>
            </div>

            <h2 className="mt-4 text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl lg:text-5xl">
              সমস্যার সঠিক অবস্থান
              <br className="hidden sm:inline" />
              বোঝা সহজ করুন।
            </h2>

            <p className="mt-4 text-sm leading-relaxed text-muted-foreground sm:text-base">
              শিবচরের বিভিন্ন ইউনিয়ন, পৌরসভা ও ঘাট এলাকায় কোন ধরনের ভোগান্তি
              বা অনিয়মের প্রবণতা বেশি, তা ইউনিয়নভিত্তিক সমষ্টিগত তথ্যে
              উপস্থাপন করা হয়েছে।
            </p>

            <div className="mt-6 flex items-start gap-3 border border-border bg-background p-4 text-xs leading-relaxed text-muted-foreground">
              <ShieldAlert
                aria-hidden="true"
                className="mt-0.5 size-4 shrink-0 text-primary"
              />
              <p>
                <strong className="text-foreground">এলাকার সীমা:</strong>{" "}
                মানচিত্রে শুধু ইউনিয়নভিত্তিক সমষ্টিগত তথ্য দেখানো হয়;
                অভিযোগকারীর সঠিক অবস্থান বা ঠিকানা প্রকাশ করা হয় না।
              </p>
            </div>

            <div className="mt-8">
              <Link
                className="group inline-flex cursor-pointer items-center gap-2 border-2 border-foreground bg-primary px-6 py-3.5 text-sm font-bold text-primary-foreground shadow-hard transition-all hover:translate-x-0.5 hover:translate-y-0.5 hover:shadow-none"
                href="/map"
              >
                <span>এলাকা মানচিত্র খুলুন</span>
                <ArrowUpRight
                  aria-hidden="true"
                  className="size-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                />
              </Link>
            </div>
          </div>

          <div className="border-2 border-border bg-background p-6 shadow-hard sm:p-8">
            <div className="flex items-center justify-between border-b border-border pb-4">
              <div>
                <h3 className="text-base font-bold text-foreground">
                  শিবচরের অন্তর্ভুক্ত এলাকাসমূহ
                </h3>
                <p className="mt-0.5 text-xs text-muted-foreground">
                  {statistics === null
                    ? "রিপোর্টের সংখ্যা এখন লোড করা যাচ্ছে না"
                    : areasWithReports.length > 0
                      ? "প্রকাশিত রিপোর্ট আছে এমন শীর্ষ এলাকা"
                      : "এখনো কোনো এলাকা থেকে প্রকাশিত রিপোর্ট নেই"}
                </p>
              </div>
              <span className="flex items-center gap-1.5 text-xs font-semibold text-primary">
                <Sparkles aria-hidden="true" className="size-3.5" />
                <span>{formatBnNumber(AREAS.length)}টি এলাকা</span>
              </span>
            </div>

            <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2">
              {areasWithReports.length > 0
                ? areasWithReports.map((item) => (
                    <Link
                      className="group flex items-center justify-between border border-border bg-muted/30 p-3.5 transition-all hover:border-foreground hover:bg-muted/70 hover:shadow-hard-sm"
                      href="/map"
                      key={item.area}
                    >
                      <div className="flex items-center gap-2.5">
                        <div className="grid size-7 place-items-center border border-border bg-background text-primary group-hover:border-primary">
                          <MapPin aria-hidden="true" className="size-3.5" />
                        </div>
                        <div>
                          <p className="text-xs font-bold text-foreground group-hover:text-primary">
                            {areaName(item.area)}
                          </p>
                          <span className="text-xs text-muted-foreground">
                            প্রকাশিত রিপোর্ট
                          </span>
                        </div>
                      </div>
                      <span className="border border-border/80 bg-background px-2 py-0.5 text-[13px] font-semibold text-foreground">
                        {formatBnNumber(item.count)}টি নথি
                      </span>
                    </Link>
                  ))
                : AREAS.slice(0, 8).map((area) => (
                    <Link
                      className="group flex items-center justify-between border border-border bg-muted/30 p-3.5 transition-all hover:border-foreground hover:bg-muted/70 hover:shadow-hard-sm"
                      href="/map"
                      key={area.slug}
                    >
                      <div className="flex items-center gap-2.5">
                        <div className="grid size-7 place-items-center border border-border bg-background text-primary group-hover:border-primary">
                          <MapPin aria-hidden="true" className="size-3.5" />
                        </div>
                        <p className="text-xs font-bold text-foreground group-hover:text-primary">
                          {area.nameBn}
                        </p>
                      </div>
                      <span className="border border-border/80 bg-background px-2 py-0.5 text-[13px] font-semibold text-muted-foreground">
                        {statistics === null ? "সংখ্যা অজানা" : "রিপোর্ট নেই"}
                      </span>
                    </Link>
                  ))}
            </div>

            <div className="mt-6 border-t border-border/70 pt-4 text-center">
              <Link
                className="text-xs font-semibold text-primary underline-offset-4 hover:underline"
                href="/map"
              >
                মানচিত্রে শিবচরের সব এলাকা দেখুন →
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
