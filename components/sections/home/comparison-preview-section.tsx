import {
  ArrowUpRight,
  BarChart3,
  Banknote,
  MapPinned,
  TrendingUp,
} from "lucide-react";

import { REPORT_CATEGORY_META } from "@/lib/domain/enums";
import { areaName } from "@/lib/domain/geo";
import { formatBnCurrency, formatBnNumber } from "@/lib/format";
import { DataError } from "@/components/data-state";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import type { Statistics } from "@/services/_shared/types";
import { CtaLink, HomeEmptyState, HomeSection, SectionHeading } from "./home-shared";
import { SectionCard, SectionContainer, StrongText } from "@/components/sections/shared/section-primitives";

const BAR_COLORS = ["bg-primary", "bg-warning", "bg-info", "bg-destructive"];

export function ComparisonPreviewSection({
  statistics,
}: {
  statistics: Statistics | null;
}) {
  const areas = statistics?.byArea.slice(0, 4) ?? [];
  const max = areas[0]?.count ?? 0;
  const topCategory = statistics?.byCategory[0];

  return (
    <HomeSection tone="card" spacing="large">
      <SectionContainer>
        <div className="grid gap-12 lg:grid-cols-[0.9fr_1.1fr] lg:items-center">
          <div>
            <SectionHeading
              icon={BarChart3}
              eyebrow="০৬ — ভৌগোলিক ও আর্থিক বিশ্লেষণ"
              title={
                <>
                  কোথায় কী ধরনের
                  <br className="hidden sm:inline" />
                  অভিযোগ সবচেয়ে বেশি?
                </>
              }
              description="শিবচরের বিভিন্ন ইউনিয়ন, অভিযোগের ধরন, প্রমাণ সংযুক্তির হার এবং নথিতে উল্লিখিত টাকার অঙ্ক—সব এক জায়গায় তুলনা করে অনিয়মের সামগ্রিক প্যাটার্ন অনুধাবন করুন। সংখ্যাগুলো শুধু প্রকাশিত রিপোর্ট থেকে হিসাব করা।"
            />

            {statistics === null ? (
              <div className="mt-8">
                <DataError
                  title="পরিসংখ্যান এখন লোড করা যাচ্ছে না"
                  message="সার্ভারের সঙ্গে সংযোগ করা যায়নি। অনুমানভিত্তিক সংখ্যা দেখানো হচ্ছে না।"
                />
              </div>
            ) : (
              <div className="mt-8 grid grid-cols-2 gap-4 border-y border-border py-6 sm:grid-cols-3">
                <div className="flex flex-col gap-1">
                  <span className="flex items-center gap-1.5 text-xs font-semibold text-muted-foreground">
                    <MapPinned aria-hidden="true" className="size-3.5 text-primary" />
                    রিপোর্ট আছে এমন এলাকা
                  </span>
                  <span className="text-xl font-extrabold text-foreground">
                    {formatBnNumber(statistics.byArea.length)}টি এলাকা
                  </span>
                </div>

                <div className="flex flex-col gap-1">
                  <span className="flex items-center gap-1.5 text-xs font-semibold text-muted-foreground">
                    <Banknote aria-hidden="true" className="size-3.5 text-primary" />
                    নথিতে উল্লিখিত অর্থ
                  </span>
                  <span className="text-xl font-extrabold text-foreground">
                    {formatBnCurrency(statistics.totals.reportedAmountBdt)}
                  </span>
                </div>

                <div className="col-span-2 flex flex-col gap-1 sm:col-span-1">
                  <span className="flex items-center gap-1.5 text-xs font-semibold text-muted-foreground">
                    <TrendingUp aria-hidden="true" className="size-3.5 text-primary" />
                    প্রধান অভিযোগের ধরন
                  </span>
                  <StrongText>
                    {topCategory
                      ? REPORT_CATEGORY_META[topCategory.category].label
                      : "এখনো তথ্য নেই"}
                  </StrongText>
                </div>
              </div>
            )}

            <div className="mt-8">
              <CtaLink href="/statistics" className="text-sm">
                <span>সম্পূর্ণ পরিসংখ্যান ড্যাশবোর্ড দেখুন</span>
                <ArrowUpRight aria-hidden="true" className="size-4" />
              </CtaLink>
            </div>
          </div>

          <SectionCard flush className="gap-0 bg-background p-6 sm:p-8">
            <div className="flex items-center justify-between border-b border-border pb-5">
              <div>
                <h3 className="text-base font-bold text-foreground">
                  এলাকাভিত্তিক প্রকাশিত রিপোর্ট
                </h3>
                <p className="mt-0.5 text-xs text-muted-foreground">
                  প্রকাশিত রিপোর্টের সংখ্যা অনুযায়ী শীর্ষ এলাকা
                </p>
              </div>
              <Badge
                variant="outline"
                className="border-primary/20 bg-primary/10 px-2.5 py-1 text-[13px] text-primary"
              >
                প্রকাশিত তথ্য
              </Badge>
            </div>

            {statistics === null ? (
              <HomeEmptyState
                className="mt-6 p-5"
                role="alert"
                message="তথ্য লোড করা যায়নি। কিছুক্ষণ পরে আবার দেখুন।"
              />
            ) : areas.length === 0 ? (
              <HomeEmptyState
                className="mt-6 p-5"
                message="এখনো কোনো প্রকাশিত রিপোর্ট নেই — রিপোর্ট প্রকাশিত হলেই এলাকাভিত্তিক চিত্র এখানে দেখা যাবে।"
              />
            ) : (
              <div className="mt-6 space-y-6">
                {areas.map((item, index) => (
                  <div className="space-y-2" key={item.area}>
                    <div className="flex items-center justify-between text-xs sm:text-sm">
                      <div>
                        <span className="font-bold text-foreground">
                          {areaName(item.area)}
                        </span>
                        {item.topCategory ? (
                          <span className="ml-2 text-xs text-muted-foreground">
                            ({REPORT_CATEGORY_META[item.topCategory].label})
                          </span>
                        ) : null}
                      </div>
                      <span className="text-sm font-extrabold text-primary">
                        {formatBnNumber(item.count)}টি
                      </span>
                    </div>
                    <Progress
                      aria-label={`${areaName(item.area)}: ${formatBnNumber(item.count)}টি প্রকাশিত রিপোর্ট`}
                      indicatorClassName={BAR_COLORS[index % BAR_COLORS.length]}
                      value={max > 0 ? Math.round((item.count / max) * 100) : 0}
                    />
                  </div>
                ))}
              </div>
            )}

            <p className="mt-8 border-t border-border/70 pt-4 text-xs leading-relaxed text-muted-foreground">
              * প্রকাশিত সংখ্যা কোনো এলাকার নৈতিক বা আইনি রায় নির্দেশ করে
              না; এটি শুধু নাগরিক সচেতনতা ও রিপোর্ট দাখিলের অনুপাত প্রদর্শন
              করে।
            </p>
          </SectionCard>
        </div>
      </SectionContainer>
    </HomeSection>
  );
}
