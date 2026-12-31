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

/**
 * Headline tiles. Every value is presence-aware: an aggregate the
 * backend did not send renders "—" with a "পাওয়া যায়নি" note, never a
 * fabricated ০ / ০% / "কোনো জবাব নেই".
 */
export function InstitutionMetrics({
  metrics,
  totalReports,
}: {
  metrics?: Metrics;
  /** Known total (metrics or the reports actually listed), if any. */
  totalReports?: number;
}) {
  const money = metrics?.money;
  const moneyTotal =
    money?.total ??
    (money?.requested !== undefined || money?.paid !== undefined
      ? (money.requested ?? 0) + (money.paid ?? 0) + (money.unknown ?? 0)
      : metrics?.reportedAmount);
  const moneyNote =
    money?.requested !== undefined || money?.paid !== undefined
      ? [
          money.requested !== undefined
            ? `চাওয়া ${formatBnCurrency(money.requested)}`
            : null,
          money.paid !== undefined
            ? `দেওয়া ${formatBnCurrency(money.paid)}`
            : null,
          money.median !== undefined
            ? `মধ্যমা ${formatBnCurrency(money.median)}`
            : null,
          money.excessOverOfficialFee !== undefined &&
          money.excessOverOfficialFee > 0
            ? `সরকারি ফির বেশি ${formatBnCurrency(money.excessOverOfficialFee)}`
            : null,
        ]
          .filter(Boolean)
          .join(" · ")
      : moneyTotal !== undefined
        ? "রিপোর্টে উল্লিখিত অঙ্ক, প্রমাণিত লেনদেন নয়"
        : "অর্থের তথ্য এখনো পাওয়া যায়নি";

  const tiles = [
    {
      icon: FileText,
      value:
        totalReports !== undefined ? formatBnNumber(totalReports) : "—",
      label: "প্রকাশিত রিপোর্ট",
      note:
        metrics?.recentReports !== undefined
          ? metrics.recentReports > 0
            ? `বিগত ৯০ দিনে ${formatBnNumber(metrics.recentReports)}টি`
            : "বিগত ৯০ দিনে নতুন রিপোর্ট নেই"
          : "গত ৯০ দিনের তথ্য পাওয়া যায়নি",
      badgeText: "মোট নথি",
      accent: "text-primary",
    },
    {
      icon: BadgeCheck,
      value: formatBnPercent(metrics?.evidenceRate),
      label: "প্রমাণ হার",
      note:
        metrics?.evidenceRate !== undefined
          ? metrics.evidenceCount !== undefined
            ? `${formatBnNumber(metrics.evidenceCount)}টি রিপোর্টে প্রমাণ সংযুক্ত`
            : "রিপোর্টে প্রমাণপত্র সংযুক্ত"
          : "প্রমাণের তথ্য এখনো পাওয়া যায়নি",
      badgeText: "প্রমাণ",
      accent: "text-success dark:text-success",
    },
    {
      icon: Banknote,
      value:
        moneyTotal !== undefined && moneyTotal > 0
          ? formatBnCurrency(moneyTotal)
          : moneyTotal === 0
            ? "অর্থ উল্লেখ নেই"
            : "—",
      label: "উল্লিখিত অর্থ",
      note: moneyNote,
      badgeText: "অর্থের অঙ্ক",
      accent: "text-destructive",
    },
    {
      icon: MessageSquare,
      value: formatBnPercent(metrics?.responseRate),
      label: "জবাবের হার",
      note:
        metrics?.responseRate !== undefined
          ? metrics.responseCount !== undefined
            ? `${formatBnNumber(metrics.responseCount)}টি জবাব নথিভুক্ত`
            : metrics.responseRate > 0
              ? "কর্তৃপক্ষের জবাব প্রাপ্ত"
              : "এখনো কোনো জবাব জমা নেই"
          : "জবাবের তথ্য এখনো পাওয়া যায়নি",
      badgeText: "জবাবদিহিতা",
      accent: "text-primary",
    },
  ];

  return (
    <section aria-label="প্রতিষ্ঠানের মূল পরিসংখ্যান">
      <div className="grid grid-cols-2 gap-2.5 sm:gap-3 lg:grid-cols-4">
        {tiles.map(({ icon: Icon, value, label, note, badgeText, accent }) => (
          <SectionCard key={label} flush interactive>
            <CardContent className="flex h-full flex-col justify-between p-3.5 sm:p-4">
              <div>
                <div className="flex items-center justify-between">
                  <div className="grid size-9 shrink-0 place-items-center border-2 border-foreground bg-background shadow-hard-sm">
                    <Icon className={`size-3.5 sm:size-4 ${accent}`} />
                  </div>
                  <Badge
                    variant="secondary"
                    className="text-[13px] leading-snug text-muted-foreground"
                  >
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
                <p className="text-[13px] leading-snug text-muted-foreground">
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
