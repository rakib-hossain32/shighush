import {
  BadgeCheck,
  Banknote,
  FileText,
  MessageSquare,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { CardContent } from "@/components/ui/card";
import {
  formatBnCurrency,
  formatBnNumber,
  formatBnPercent,
} from "@/lib/format";
import type { InstitutionMetrics as Metrics } from "@/services/_shared/types";
import { SectionCard } from "@/components/sections/shared/section-primitives";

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
      accent: "text-success dark:text-success",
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
      <div className="grid grid-cols-2 gap-2.5 sm:gap-3 lg:grid-cols-4">
        {tiles.map(({ icon: Icon, value, label, note, badgeText, accent }) => (
          <SectionCard
            key={label}
            flush
            interactive
          >
            <CardContent className="flex h-full flex-col justify-between p-3.5 sm:p-4">
              <div>
                <div className="flex items-center justify-between">
                  <div className="grid size-9 shrink-0 place-items-center border-2 border-foreground bg-background shadow-hard-sm">
                    <Icon className={`size-3.5 sm:size-4 ${accent}`} />
                  </div>
                  <Badge variant="secondary" className="text-[13px] leading-snug text-muted-foreground">
                    {badgeText}
                  </Badge>
                </div>

                <p className="mt-3 font-heading text-xl leading-none font-black tracking-tight break-words text-foreground sm:text-2xl lg:text-3xl">
                  {value}
                </p>

                <p className="mt-1.5 text-sm leading-snug font-bold text-foreground">
                  {label}
                </p>
              </div>

              <div className="mt-2 border-t border-border/70 pt-1.5">
                <p className="line-clamp-2 text-[13px] leading-snug text-muted-foreground">
                  {note}
                </p>
              </div>
            </CardContent>
          </SectionCard>
        ))}
      </div>
    </section>
  );
}
