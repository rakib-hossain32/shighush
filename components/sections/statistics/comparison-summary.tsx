import { Banknote, Building2, FileText, ShieldCheck } from "lucide-react";

import { formatBnCurrency, formatBnNumber, formatBnPercent } from "@/lib/format";
import type { Statistics } from "@/services/_shared/types";

/**
 * Summary cards derived from one statistics payload, so the numbers are
 * consistent with each other and with every chart below them.
 */
export function ComparisonSummary({ statistics }: { statistics: Statistics }) {
  const { totals, byArea } = statistics;
  const evidenceRate =
    totals.reports > 0 ? totals.evidenceAttachedReports / totals.reports : null;
  const averageAmount =
    totals.reportedAmountBdt !== undefined && totals.reports > 0
      ? totals.reportedAmountBdt / totals.reports
      : undefined;

  const cards = [
    {
      icon: FileText,
      value: formatBnNumber(totals.reports),
      label: "প্রকাশিত নাগরিক রিপোর্ট",
      badge: "প্রকাশিত মাত্র",
      subtext: "মডারেশন শেষে প্রকাশিত রিপোর্টের সংখ্যা",
    },
    {
      icon: Building2,
      value: formatBnNumber(totals.institutions),
      label: "রিপোর্টে উল্লিখিত প্রতিষ্ঠান",
      badge: `${formatBnNumber(byArea.length)}টি এলাকায় রিপোর্ট`,
      subtext: "প্রকাশিত রিপোর্ট আছে এমন প্রতিষ্ঠান",
    },
    {
      icon: Banknote,
      value: formatBnCurrency(totals.reportedAmountBdt),
      label: "রিপোর্টে উল্লিখিত অর্থ",
      badge:
        averageAmount !== undefined
          ? `গড় ${formatBnCurrency(Math.round(averageAmount))}`
          : "অঙ্ক পাওয়া যায়নি",
      subtext: "নাগরিকের বক্তব্যে উল্লিখিত পরিমাণ, প্রমাণিত লেনদেন নয়",
    },
    {
      icon: ShieldCheck,
      value: evidenceRate === null ? "—" : formatBnPercent(evidenceRate),
      label: "প্রমাণ সংযুক্তির হার",
      badge: `${formatBnNumber(totals.evidenceAttachedReports)}টি রিপোর্টে প্রমাণ`,
      subtext: "প্রকাশিত রিপোর্টের মধ্যে প্রমাণ সংযুক্ত আছে যেগুলোতে",
    },
  ];

  return (
    <section className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
      {cards.map((item) => {
        const Icon = item.icon;
        return (
          <div
            className="flex flex-col justify-between border-2 border-border bg-card p-4 transition-all hover:-translate-y-0.5 hover:border-foreground hover:shadow-hard sm:p-5"
            key={item.label}
          >
            <div>
              <div className="flex items-center justify-between gap-2 border-b-2 border-border pb-3">
                <span className="grid size-9 place-items-center border-2 border-border bg-background text-primary">
                  <Icon aria-hidden="true" className="size-4.5" />
                </span>
                <span className="border border-border bg-background px-2 py-0.5 text-xs font-bold text-muted-foreground">
                  {item.badge}
                </span>
              </div>
              <div className="mt-4">
                <p className="text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl">
                  {item.value}
                </p>
                <p className="mt-1 font-heading text-xs font-bold text-foreground">
                  {item.label}
                </p>
              </div>
            </div>
            <p className="mt-4 border-t border-border/80 pt-3 text-[13px] text-muted-foreground">
              {item.subtext}
            </p>
          </div>
        );
      })}
    </section>
  );
}
