import {
  Banknote,
  Building2,
  FileText,
  Minus,
  ShieldCheck,
  TrendingDown,
  TrendingUp,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";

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
  const money = totals.money;
  const smallSample = totals.reports > 0 && totals.reports < 10;

  // Period delta from the returned trend buckets only: the latest bucket
  // against the one before it. No bucket pair, no indicator — the page
  // never invents a comparison the payload does not contain.
  const trend = statistics.trend ?? [];
  const latestBucket = trend[trend.length - 1];
  const previousBucket = trend[trend.length - 2];
  const bucketDelta =
    latestBucket && previousBucket
      ? latestBucket.count - previousBucket.count
      : null;
  const DeltaIcon =
    bucketDelta === null || bucketDelta === 0
      ? Minus
      : bucketDelta > 0
        ? TrendingUp
        : TrendingDown;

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
      value: formatBnNumber(
        totals.institutionsWithReports ?? totals.institutions,
      ),
      label: "রিপোর্টে উল্লিখিত প্রতিষ্ঠান",
      badge: `${formatBnNumber(byArea.length)}টি এলাকায় রিপোর্ট`,
      subtext:
        totals.registryInstitutions !== undefined
          ? `রেজিস্ট্রিতে মোট ${formatBnNumber(totals.registryInstitutions)}টি প্রতিষ্ঠান আছে`
          : "এই সময়সীমায় প্রকাশিত রিপোর্ট আছে এমন প্রতিষ্ঠান",
    },
    {
      icon: Banknote,
      value: formatBnCurrency(totals.reportedAmountBdt ?? money?.total),
      label: "রিপোর্টে উল্লিখিত অর্থ",
      badge:
        money?.median !== undefined
          ? `মধ্যমা ${formatBnCurrency(money.median)}${money.average !== undefined ? ` · গড় ${formatBnCurrency(Math.round(money.average))}` : ""}`
          : money?.moneyReports !== undefined
            ? `${formatBnNumber(money.moneyReports)}টি রিপোর্টে অঙ্ক উল্লেখ`
            : totals.reportedAmountBdt !== undefined
              ? "চাওয়া/দেওয়া বিভাজন পাওয়া যায়নি"
              : "অঙ্ক পাওয়া যায়নি",
      subtext: [
        money?.requested !== undefined || money?.paid !== undefined
          ? [
              money.requested !== undefined
                ? `চাওয়া ${formatBnCurrency(money.requested)}`
                : null,
              money.paid !== undefined
                ? `দেওয়া ${formatBnCurrency(money.paid)}`
                : null,
            ]
              .filter(Boolean)
              .join(" · ")
          : null,
        statistics.moneyScope?.label ??
          "নাগরিকের বক্তব্যে উল্লিখিত পরিমাণ, প্রমাণিত লেনদেন নয়",
      ]
        .filter(Boolean)
        .join(" — "),
    },
    {
      icon: ShieldCheck,
      value: evidenceRate === null ? "—" : formatBnPercent(evidenceRate),
      label: "প্রমাণ সংযুক্তির হার",
      badge: `${formatBnNumber(totals.evidenceAttachedReports)}টি রিপোর্টে প্রমাণ`,
      subtext: smallSample
        ? "নমুনা ছোট — শতাংশের বদলে সংখ্যাটাই বেশি নির্ভরযোগ্য"
        : "প্রকাশিত রিপোর্টের মধ্যে প্রমাণ সংযুক্ত আছে যেগুলোতে",
    },
  ];

  return (
    <div className="space-y-3 sm:space-y-4">
    <section className="grid grid-cols-1 gap-3 min-[420px]:grid-cols-2 sm:gap-4 lg:grid-cols-4">
      {cards.map((item) => {
        const Icon = item.icon;
        return (
          <Card
            className="min-w-0 justify-between px-4 transition-transform hover:-translate-y-0.5 sm:px-5 sm:py-5"
            key={item.label}
          >
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2 border-b-2 border-border pb-3">
                <span className="grid size-9 place-items-center border-2 border-border bg-background text-primary">
                  <Icon aria-hidden="true" className="size-4.5" />
                </span>
                <Badge variant="outline">{item.badge}</Badge>
              </div>
              <div className="mt-4">
                <p className="text-2xl font-extrabold tracking-tight break-words text-foreground sm:text-3xl">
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
          </Card>
        );
      })}
    </section>

    {bucketDelta !== null && latestBucket && previousBucket && (
      <Card className="flex-row flex-wrap items-center gap-x-3 gap-y-2 px-4 py-3 sm:px-5">
        <span className="grid size-9 shrink-0 place-items-center border-2 border-border bg-background text-primary">
          <DeltaIcon aria-hidden="true" className="size-4.5" />
        </span>
        <p className="min-w-0 flex-1 text-xs leading-relaxed text-muted-foreground">
          <strong className="font-bold text-foreground">
            সময়ের ধারা:
          </strong>{" "}
          সর্বশেষ সময়খণ্ডে {formatBnNumber(latestBucket.count)}টি প্রকাশিত
          রিপোর্ট, তার আগের খণ্ডে {formatBnNumber(previousBucket.count)}টি।
          {previousBucket.count < 10
            ? " সংখ্যা ছোট বলে শতাংশে পরিবর্তন দেখানো হয়নি।"
            : ""}
        </p>
        <Badge variant={bucketDelta === 0 ? "outline" : "secondary"}>
          {bucketDelta === 0
            ? "পরিবর্তন নেই"
            : `${formatBnNumber(Math.abs(bucketDelta))}টি ${
                bucketDelta > 0 ? "বেশি" : "কম"
              }${
                previousBucket.count >= 10
                  ? ` (${formatBnPercent(
                      Math.abs(bucketDelta) / previousBucket.count,
                    )})`
                  : ""
              }`}
        </Badge>
      </Card>
    )}
    </div>
  );
}
