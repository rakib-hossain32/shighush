import {
  BadgeCheck,
  Banknote,
  FileText,
  MessageSquare,
} from "lucide-react";

import { Card, CardContent } from "@/components/ui/card";
import {
  formatBnCurrency,
  formatBnNumber,
  formatBnPercent,
} from "@/lib/format";
import type { InstitutionMetrics as Metrics } from "@/services/_shared/types";

export function InstitutionMetrics({
  metrics,
  reportedAmount,
}: {
  metrics: Metrics;
  reportedAmount: number;
}) {
  const tiles = [
    {
      icon: FileText,
      value: formatBnNumber(metrics.totalReports),
      label: "প্রকাশিত রিপোর্ট",
      note:
        metrics.recentReports > 0
          ? `বিগত ৯০ দিনে ${formatBnNumber(metrics.recentReports)}টি`
          : "বিগত ৯০ দিনে নতুন নেই",
      badgeText: "মোট নথি",
      accent: "text-primary",
    },
    {
      icon: BadgeCheck,
      value: formatBnPercent(metrics.evidenceRate),
      label: "প্রমাণ হার",
      note: "রিপোর্টে প্রমাণপত্র সংযুক্ত",
      badgeText: "যাচাইকৃত",
      accent: "text-emerald-700 dark:text-emerald-400",
    },
    {
      icon: Banknote,
      value: reportedAmount > 0 ? formatBnCurrency(reportedAmount) : "—",
      label: "উল্লিখিত অর্থ",
      note: "দাবিকৃত/পরিশোধিত অর্থ",
      badgeText: "অর্থের অঙ্ক",
      accent: "text-destructive",
    },
    {
      icon: MessageSquare,
      value: formatBnPercent(metrics.responseRate),
      label: "জবাবের হার",
      note:
        metrics.responseRate > 0
          ? "কর্তৃপক্ষের আনুষ্ঠানিক জবাব প্রাপ্ত"
          : "কোনো জবাব জমা নেই",
      badgeText: "জবাবদিহিতা",
      accent: "text-primary",
    },
  ];

  return (
    <section aria-label="প্রতিষ্ঠানের মূল পরিসংখ্যান">
      <div className="grid grid-cols-2 gap-2 sm:gap-3 lg:grid-cols-4">
        {tiles.map(({ icon: Icon, value, label, note, badgeText, accent }) => (
          <Card
            key={label}
            className="rounded-none border-2 border-foreground bg-card p-0 shadow-[2px_2px_0_var(--foreground)] sm:shadow-[3px_3px_0_var(--foreground)] ring-0 transition-all hover:-translate-y-0.5"
          >
            <CardContent className="flex flex-col justify-between h-full p-3 sm:p-4">
              <div>
                <div className="flex items-center justify-between">
                  <div className="grid size-7 sm:size-8 place-items-center border border-foreground bg-background shadow-[1px_1px_0_var(--foreground)]">
                    <Icon className={`size-3.5 sm:size-4 ${accent}`} />
                  </div>
                  <span className="border border-border bg-muted px-1.5 py-0.5 text-[9px] sm:text-[10px] font-bold text-muted-foreground">
                    {badgeText}
                  </span>
                </div>

                <p className="mt-2.5 sm:mt-3 font-heading text-lg sm:text-2xl lg:text-3xl font-black tracking-tight text-foreground leading-none">
                  {value}
                </p>

                <p className="mt-1 text-xs sm:text-sm font-bold text-foreground truncate">
                  {label}
                </p>
              </div>

              <div className="mt-2 border-t border-border/70 pt-1.5">
                <p className="text-[10px] sm:text-[11px] leading-tight text-muted-foreground line-clamp-1">
                  {note}
                </p>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </section>
  );
}
