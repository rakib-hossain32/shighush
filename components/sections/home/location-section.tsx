import Link from "next/link";
import { ArrowUpRight, MapPin, MapPinned, ShieldAlert, Sparkles } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { CtaLink, HomeSubHeading } from "./home-shared";

import { AREAS, areaName } from "@/lib/domain/geo";
import { formatBnNumber } from "@/lib/format";
import type { Statistics } from "@/services/_shared/types";
import { SectionCard } from "@/components/sections/shared/section-primitives";

export function LocationContent({
  statistics,
}: {
  statistics: Statistics | null;
}) {
  const areasWithReports = statistics?.byArea.slice(0, 8) ?? [];

  // One row shape for both states: real counts when statistics loaded,
  // honest "unknown / none" labels (never invented numbers) otherwise.
  const areaRows =
    areasWithReports.length > 0
      ? areasWithReports.map((item) => ({
          key: item.area,
          name: areaName(item.area),
          sub: "প্রকাশিত রিপোর্ট",
          badge: `${formatBnNumber(item.count)}টি নথি`,
          badgeMuted: false,
        }))
      : AREAS.slice(0, 8).map((area) => ({
          key: area.slug,
          name: area.nameBn,
          sub: null,
          badge: statistics === null ? "সংখ্যা অজানা" : "রিপোর্ট নেই",
          badgeMuted: true,
        }));

  return (
        <div className="mt-12 grid gap-12 lg:grid-cols-[0.9fr_1.1fr] lg:items-center">
          <div>
            <HomeSubHeading
              icon={MapPinned}
              title="এলাকা ধরে চিত্র দেখুন"
              description="গত ৩০ দিনে কোন ইউনিয়ন বা পৌর এলাকা থেকে প্রকাশিত রিপোর্ট এসেছে, তা সমষ্টিগত সংখ্যায় দেখুন। এলাকায় ক্লিক করলে মানচিত্রে ওই এলাকা খুলবে।"
            />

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
              <CtaLink href="/map" className="text-sm">
                <span>এলাকা মানচিত্র খুলুন</span>
                <ArrowUpRight
                  aria-hidden="true"
                  className="size-4 transition-transform group-hover/button:translate-x-0.5 group-hover/button:-translate-y-0.5"
                />
              </CtaLink>
            </div>
          </div>

          <SectionCard flush className="gap-0 bg-background p-6 sm:p-8">
            <div className="flex items-center justify-between border-b border-border pb-4">
              <div>
                <h3 className="text-base font-bold text-foreground">
                  শিবচরের অন্তর্ভুক্ত এলাকাসমূহ
                </h3>
                <p className="mt-0.5 text-xs text-muted-foreground">
                  {statistics === null
                    ? "রিপোর্টের সংখ্যা এখন লোড করা যাচ্ছে না"
                    : areasWithReports.length > 0
                      ? "গত ৩০ দিনে প্রকাশিত রিপোর্ট আছে এমন শীর্ষ এলাকা"
                      : "এখনো কোনো এলাকা থেকে প্রকাশিত রিপোর্ট নেই"}
                </p>
              </div>
              <span className="flex items-center gap-1.5 text-xs font-semibold text-primary">
                <Sparkles aria-hidden="true" className="size-3.5" />
                <span>{formatBnNumber(AREAS.length)}টি এলাকা</span>
              </span>
            </div>

            <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2">
              {areaRows.map((row) => (
                <Link
                  className="group flex items-center justify-between border border-border bg-muted/30 p-3.5 transition-all hover:border-foreground hover:bg-muted/70 hover:shadow-hard-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                  href={`/map?area=${encodeURIComponent(row.key)}`}
                  key={row.key}
                >
                  <div className="flex items-center gap-2.5">
                    <div className="grid size-7 place-items-center border border-border bg-background text-primary group-hover:border-primary">
                      <MapPin aria-hidden="true" className="size-3.5" />
                    </div>
                    <div>
                      <p className="text-xs font-bold text-foreground group-hover:text-primary">
                        {row.name}
                      </p>
                      {row.sub && (
                        <span className="text-xs text-muted-foreground">
                          {row.sub}
                        </span>
                      )}
                    </div>
                  </div>
                  <Badge
                    variant="outline"
                    className={cn(
                      "border-border/80 px-2 py-0.5 text-[13px]",
                      row.badgeMuted && "text-muted-foreground",
                    )}
                  >
                    {row.badge}
                  </Badge>
                </Link>
              ))}
            </div>

            <div className="mt-6 border-t border-border/70 pt-4 text-center">
              <Button asChild variant="link" size="xs" className="h-auto px-0">
                <Link href="/map">মানচিত্রে শিবচরের সব এলাকা দেখুন →</Link>
              </Button>
            </div>
          </SectionCard>
        </div>
  );
}
