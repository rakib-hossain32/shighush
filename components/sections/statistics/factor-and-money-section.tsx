import { AlertCircle, Banknote, PieChart } from "lucide-react";

import { REPORT_CATEGORY_META } from "@/lib/domain/enums";
import { formatBnCurrency, formatBnNumber, formatBnPercent } from "@/lib/format";
import type { Statistics } from "@/services/_shared/types";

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
    <section className="grid gap-6 lg:grid-cols-2">
      <div className="flex flex-col justify-between border-2 border-border bg-card shadow-hard">
        <div>
          <div className="border-b-2 border-border bg-card p-5 sm:p-6">
            <div className="flex items-center gap-1.5">
              <PieChart aria-hidden="true" className="size-4 text-primary" />
              <span className="font-mono text-xs font-bold tracking-wider text-primary uppercase">
                Nature of issues
              </span>
            </div>
            <h3 className="mt-1 font-heading text-xl font-extrabold text-foreground">
              কোন বিষয়ে বেশি অভিযোগ প্রকাশিত হয়েছে?
            </h3>
            <p className="mt-1 text-xs text-muted-foreground">
              প্রকাশিত রিপোর্টের ধরন অনুযায়ী বিভাজন।
            </p>
          </div>

          <div className="space-y-3 p-5 sm:p-6">
            {categories.length === 0 ? (
              <p className="border border-dashed border-border p-5 text-center text-xs text-muted-foreground">
                এই সময়সীমায় ধরনভিত্তিক তথ্য নেই।
              </p>
            ) : (
              categories.map((item) => (
                <div
                  className="flex items-center justify-between border-2 border-border bg-background p-3.5 transition-all hover:border-foreground hover:shadow-hard-sm"
                  key={item.category}
                >
                  <div className="space-y-0.5">
                    <span className="font-heading text-xs font-bold text-foreground">
                      {REPORT_CATEGORY_META[item.category].label}
                    </span>
                    <div className="flex items-center gap-2 text-[13px] text-muted-foreground">
                      <span>{formatBnNumber(item.count)}টি রিপোর্ট</span>
                      <span>·</span>
                      <span>
                        মোটের {total > 0 ? formatBnPercent(item.count / total) : "—"}
                      </span>
                    </div>
                  </div>
                  <div
                    aria-hidden="true"
                    className="relative h-2 w-24 overflow-hidden border border-border bg-muted sm:w-32"
                  >
                    <div
                      className="h-full bg-primary"
                      style={{
                        width: `${total > 0 ? Math.round((item.count / total) * 100) : 0}%`,
                      }}
                    />
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      <div className="flex flex-col justify-between border-2 border-border bg-card shadow-hard">
        <div>
          <div className="border-b-2 border-border bg-card p-5 sm:p-6">
            <div className="flex items-center gap-1.5">
              <Banknote aria-hidden="true" className="size-4 text-primary" />
              <span className="font-mono text-xs font-bold tracking-wider text-primary uppercase">
                Claim summaries
              </span>
            </div>
            <h3 className="mt-1 font-heading text-xl font-extrabold text-foreground">
              রিপোর্টে বর্ণিত অর্থের পরিমাণ
            </h3>
            <p className="mt-1 text-xs text-muted-foreground">
              অভিযোগকারীর বক্তব্যে উল্লিখিত দাবিকৃত বা অতিরিক্ত খরচের হিসাব।
            </p>
          </div>

          <div className="space-y-4 p-5 sm:p-6">
            <div className="flex items-center justify-between border-2 border-foreground bg-background p-3.5 shadow-hard-sm">
              <div>
                <span className="font-heading text-xs font-bold text-foreground">
                  মোট উল্লিখিত অর্থ
                </span>
                <p className="mt-0.5 text-[13px] text-muted-foreground">
                  {formatBnNumber(total)}টি প্রকাশিত রিপোর্টের সমষ্টি
                </p>
              </div>
              <span className="text-xl font-black text-foreground">
                {formatBnCurrency(statistics.totals.reportedAmountBdt)}
              </span>
            </div>

            {services.length > 0 ? (
              <div className="grid gap-3">
                {services.map((item) => (
                  <div
                    className="flex items-center justify-between border-2 border-border bg-background p-3.5 transition-all hover:border-foreground hover:shadow-hard-sm"
                    key={item.service}
                  >
                    <div>
                      <span className="font-heading text-xs font-bold text-foreground">
                        {item.service}
                      </span>
                      <p className="mt-0.5 text-[13px] text-muted-foreground">
                        {formatBnNumber(item.count)}টি রিপোর্ট
                      </p>
                    </div>
                    <span className="text-sm font-black text-foreground">
                      {formatBnCurrency(item.totalAmount)}
                    </span>
                  </div>
                ))}
              </div>
            ) : institutions.length > 0 ? (
              <div className="grid gap-3">
                {institutions.map((item) => (
                  <div
                    className="flex items-center justify-between border-2 border-border bg-background p-3.5 transition-all hover:border-foreground hover:shadow-hard-sm"
                    key={item.name}
                  >
                    <div>
                      <span className="font-heading text-xs font-bold text-foreground">
                        {item.name}
                      </span>
                      <p className="mt-0.5 text-[13px] text-muted-foreground">
                        {formatBnNumber(item.count)}টি প্রকাশিত রিপোর্ট
                      </p>
                    </div>
                    <span className="text-sm font-black text-foreground">
                      {formatBnCurrency(item.totalAmount)}
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="border border-dashed border-border p-4 text-center text-xs text-muted-foreground">
                সেবা বা প্রতিষ্ঠানভিত্তিক অর্থের বিভাজন এখনো পাওয়া যায়নি।
              </p>
            )}

            <div className="flex items-start gap-2.5 border-2 border-warning/40 bg-warning/10 p-3.5 text-xs text-foreground">
              <AlertCircle
                aria-hidden="true"
                className="mt-0.5 size-4 shrink-0 text-warning dark:text-warning"
              />
              <p className="leading-relaxed">
                <strong className="font-bold">গুরুত্বপূর্ণ:</strong> এটি
                নাগরিকের বক্তব্যে উল্লিখিত অঙ্ক। এটি কোনো আদালতের প্রমাণিত
                লেনদেন বা জরিমানা নয়।
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
