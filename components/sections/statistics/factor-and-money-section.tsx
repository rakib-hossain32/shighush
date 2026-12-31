import { AlertCircle, Banknote, PieChart } from "lucide-react";

import { Alert, AlertDescription } from "@/components/ui/alert";
import { Progress } from "@/components/ui/progress";

import { RankRow } from "./statistics-primitives";

import { REPORT_CATEGORY_META } from "@/lib/domain/enums";
import { formatBnCurrency, formatBnNumber, formatBnPercent } from "@/lib/format";
import type { Statistics } from "@/services/_shared/types";
import { DashedEmpty, Eyebrow, MutedText, PanelHeader, PanelHeading, RowTitle, SectionCard, StrongText } from "@/components/sections/shared/section-primitives";

export function FactorAndMoneySection({
  statistics,
}: {
  statistics: Statistics;
}) {
  const total = statistics.totals.reports;
  const categories = statistics.byCategory;
  const services = (statistics.byService ?? []).slice(0, 5);
  const institutions = (statistics.byInstitution ?? []).slice(0, 5);

  return (
    <section className="grid min-w-0 gap-5 sm:gap-6 lg:grid-cols-2">
      <SectionCard flush className="justify-between">
        <div>
          <PanelHeader tone="card" density="stat">
            <div className="flex items-center gap-1.5">
              <PieChart aria-hidden="true" className="size-4 text-primary" />
              <Eyebrow>
                Nature of issues
              </Eyebrow>
            </div>
            <PanelHeading size="lg" className="mt-1 break-words">
              কোন বিষয়ে বেশি অভিযোগ প্রকাশিত হয়েছে?
            </PanelHeading>
            <MutedText size="small" className="mt-1">
              প্রকাশিত রিপোর্টের ধরন অনুযায়ী বিভাজন।
            </MutedText>
          </PanelHeader>

          <div className="space-y-3 p-4 sm:p-6">
            {categories.length === 0 ? (
              <DashedEmpty>
                <StrongText as="p" size="xs">
                  এই সময়সীমায় ধরনভিত্তিক তথ্য নেই
                </StrongText>
                <MutedText size="small" className="mt-1">
                  প্রকাশিত রিপোর্ট জমা হলেই কোন ধরনের অভিযোগ বেশি, তা এখানে
                  দেখা যাবে। অন্য সময়সীমা বেছে দেখতে পারেন।
                </MutedText>
              </DashedEmpty>
            ) : (
              categories.map((item) => (
                <RankRow
                  className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between"
                  key={item.category}
                >
                  <div className="space-y-0.5">
                    <RowTitle size="xs">
                      {REPORT_CATEGORY_META[item.category].label}
                    </RowTitle>
                    <div className="flex items-center gap-2 text-[13px] text-muted-foreground">
                      <span>{formatBnNumber(item.count)}টি রিপোর্ট</span>
                      <span>·</span>
                      <span>
                        মোটের {total > 0 ? formatBnPercent(item.count / total) : "—"}
                      </span>
                    </div>
                  </div>
                  <Progress
                    aria-label={`${REPORT_CATEGORY_META[item.category].label}: মোটের ${total > 0 ? formatBnPercent(item.count / total) : "—"}`}
                    className="w-full shrink-0 sm:w-32 [&_[data-slot=progress-track]]:h-2.5"
                    value={
                      total > 0 ? Math.round((item.count / total) * 100) : 0
                    }
                  />
                </RankRow>
              ))
            )}
          </div>
        </div>
      </SectionCard>

      <SectionCard flush className="justify-between">
        <div>
          <PanelHeader tone="card" density="stat">
            <div className="flex items-center gap-1.5">
              <Banknote aria-hidden="true" className="size-4 text-primary" />
              <Eyebrow>
                Claim summaries
              </Eyebrow>
            </div>
            <PanelHeading size="lg" className="mt-1 break-words">
              রিপোর্টে বর্ণিত অর্থের পরিমাণ
            </PanelHeading>
            <MutedText size="small" className="mt-1">
              অভিযোগকারীর বক্তব্যে উল্লিখিত দাবিকৃত বা অতিরিক্ত খরচের হিসাব।
            </MutedText>
          </PanelHeader>

          <div className="space-y-4 p-4 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-2 border-2 border-foreground bg-background p-3.5 shadow-hard-sm">
              <div>
                <RowTitle size="xs">
                  মোট উল্লিখিত অর্থ
                </RowTitle>
                <MutedText size="meta" className="mt-0.5">
                  {formatBnNumber(total)}টি প্রকাশিত রিপোর্টের সমষ্টি
                </MutedText>
              </div>
              <span className="text-xl font-black break-words text-foreground">
                {formatBnCurrency(statistics.totals.reportedAmountBdt)}
              </span>
            </div>

            {services.length > 0 ? (
              <div className="grid gap-3">
                {services.map((item) => (
                  <RankRow
                    className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between"
                    key={item.service}
                  >
                    <div>
                      <RowTitle size="xs">
                        {item.service}
                      </RowTitle>
                      <MutedText size="meta" className="mt-0.5">
                        {formatBnNumber(item.count)}টি রিপোর্ট
                      </MutedText>
                    </div>
                    <span className="text-sm font-black break-words text-foreground">
                      {formatBnCurrency(item.totalAmount)}
                    </span>
                  </RankRow>
                ))}
              </div>
            ) : institutions.length > 0 ? (
              <div className="grid gap-3">
                {institutions.map((item) => (
                  <RankRow
                    className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between"
                    key={item.name}
                  >
                    <div>
                      <RowTitle size="xs">
                        {item.name}
                      </RowTitle>
                      <MutedText size="meta" className="mt-0.5">
                        {formatBnNumber(item.count)}টি প্রকাশিত রিপোর্ট
                      </MutedText>
                    </div>
                    <span className="text-sm font-black break-words text-foreground">
                      {formatBnCurrency(item.totalAmount)}
                    </span>
                  </RankRow>
                ))}
              </div>
            ) : (
              <DashedEmpty className="p-4">
                <StrongText as="p" size="xs">
                  সেবা বা প্রতিষ্ঠানভিত্তিক অর্থের বিভাজন এখনো পাওয়া যায়নি
                </StrongText>
                <MutedText size="small" className="mt-1">
                  উপরের মোট অঙ্কটাই এই সময়সীমার জন্য পাওয়া তথ্য; বিভাজন
                  পাওয়া গেলে এখানে যোগ হবে।
                </MutedText>
              </DashedEmpty>
            )}

            <Alert variant="warning">
              <AlertCircle aria-hidden="true" />
              <AlertDescription className="text-xs text-foreground">
                <strong className="font-bold">গুরুত্বপূর্ণ:</strong> এটি
                নাগরিকের বক্তব্যে উল্লিখিত অঙ্ক। এটি কোনো আদালতের প্রমাণিত
                লেনদেন বা জরিমানা নয়।
              </AlertDescription>
            </Alert>
          </div>
        </div>
      </SectionCard>
    </section>
  );
}
