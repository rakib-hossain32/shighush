import Link from "next/link";
import {
  ArrowUpRight,
  Banknote,
  CheckCircle2,
  Clock,
  FileText,
  ShieldAlert,
  Zap,
} from "lucide-react";

import { PII_HREF, QUEUE_HREF } from "@/components/admin/nav";
import { StatusBadge } from "@/components/ui/status-badge";
import type { Tone } from "@/lib/domain/enums";
import {
  formatBnCurrency,
  formatBnNumber,
  formatBnRelative,
  toBnDigits,
} from "@/lib/format";

export type DashboardStatsData = {
  /** null = stats fetch failed; render "—", never a fabricated 0. */
  totalReports: number | null;
  awaitingReview: number | null;
  publishedReports: number | null;
  resolvedReports?: number | null;
  todayReports: number | null;
  /** Exact PII total from backend `counts.piiCount` — never a sample. */
  piiAlertsCount: number | null;
  oldestQueueAt?: string | null;
  reportedAmountBdt?: number;
  /** Population the money total sums: all reports (Admin) or published only. */
  moneyScope?: "all" | "published";
  /** Backend `moneyScope.label` — preferred over any local wording. */
  moneyScopeLabel?: string;
  /** Real per-period counts from admin statistics; delta shown only with 2+ points. */
  trend?: Array<{ period: string; count: number }>;
};

export function OverviewStatCards({ stats }: { stats: DashboardStatsData }) {
  const trend = stats.trend ?? [];
  // The newest bucket is the current, still-incomplete period; compare
  // the last two complete buckets instead of announcing a partial
  // month as a drop.
  const latestTrend = trend[trend.length - 2];
  const previousTrend = trend[trend.length - 3];
  const trendDelta =
    latestTrend && previousTrend
      ? latestTrend.count - previousTrend.count
      : undefined;
  const trendSubtext =
    trendDelta !== undefined && latestTrend && previousTrend
      ? `${toBnDigits(latestTrend.period)}: আগের সময়কালের (${toBnDigits(previousTrend.period)}) তুলনায় ${
          trendDelta > 0
            ? `${formatBnNumber(trendDelta)}টি বেশি`
            : trendDelta < 0
              ? `${formatBnNumber(-trendDelta)}টি কম`
              : "একই সংখ্যক"
        } অভিযোগ`
      : "প্ল্যাটফর্মের সর্বমোট অভিযোগ";
  const cards = [
    {
      key: "total",
      label: "মোট নথিভুক্ত অভিযোগ",
      value: stats.totalReports === null ? "—" : formatBnNumber(stats.totalReports),
      subtext: stats.totalReports === null ? "পরিসংখ্যান লোড হয়নি — সংখ্যাটি অজানা" : trendSubtext,
      icon: FileText,
      href: "/admin/reports?assignment=all",
      badge: null,
      accentBorder: "border-foreground",
    },
    {
      key: "queue",
      label: "রিভিউ অপেক্ষমাণ কিউ",
      value: stats.awaitingReview === null ? "—" : formatBnNumber(stats.awaitingReview),
      subtext: stats.oldestQueueAt
        ? `যাচাই ও সিদ্ধান্তের প্রতীক্ষায় — সবচেয়ে পুরোনোটি ${formatBnRelative(stats.oldestQueueAt)} থেকে অপেক্ষমাণ`
        : "যাচাই ও সিদ্ধান্তের প্রতীক্ষায় (আপনার দায়িত্বের পরিধিতে)",
      icon: Clock,
      href: QUEUE_HREF,
      badge: stats.awaitingReview === null ? "লোড হয়নি" : stats.awaitingReview > 0 ? `${formatBnNumber(stats.awaitingReview)}টি বাকি` : "কিউ খালি",
      badgeTone: stats.awaitingReview === null ? "danger" : stats.awaitingReview > 0 ? "warning" : "neutral",
      accentBorder: stats.awaitingReview !== null && stats.awaitingReview > 0 ? "border-primary" : "border-foreground",
    },
    {
      key: "published",
      label: "প্রকাশিত নথি",
      value: stats.publishedReports === null ? "—" : formatBnNumber(stats.publishedReports),
      subtext:
        stats.resolvedReports !== null &&
        stats.resolvedReports !== undefined &&
        stats.resolvedReports > 0
          ? `নাগরিক স্বার্থে উন্মুক্ত; আলাদা করে ${formatBnNumber(stats.resolvedReports)}টি নিষ্পত্তি`
          : "নাগরিক স্বার্থে সর্বসাধারণের জন্য উন্মুক্ত",
      icon: CheckCircle2,
      href: "/admin/reports?status=published&assignment=all",
      badge: "জনস্বার্থে প্রকাশিত",
      badgeTone: "success",
      accentBorder: "border-foreground",
    },
    {
      key: "today",
      label: "আজকের নতুন অভিযোগ",
      value: stats.todayReports === null ? "—" : formatBnNumber(stats.todayReports),
      subtext: "আজ (ঢাকা সময়) মধ্যরাত থেকে এখন পর্যন্ত জমা",
      icon: Zap,
      // No date filter exists on the list, so this card is not a link —
      // landing on all reports would not be "today's" list.
      href: null,
      badge: stats.todayReports !== null && stats.todayReports > 0 ? "আজকে সক্রিয়" : null,
      badgeTone: "neutral",
      accentBorder: "border-foreground",
    },
    {
      key: "bribe_amount",
      label: "নথিতে উল্লেখিত মোট অর্থ",
      value: stats.reportedAmountBdt && stats.reportedAmountBdt > 0
        ? formatBnCurrency(stats.reportedAmountBdt)
        : "তথ্য নেই",
      subtext:
        stats.moneyScopeLabel ??
        (stats.moneyScope === "published"
          ? "প্রকাশিত/নিষ্পত্তি নথিতে উল্লিখিত অর্থ — যাচাইকৃত নয়"
          : "সব অবস্থার নথিতে উল্লিখিত অর্থ (অপ্রকাশিত, প্রত্যাখ্যাত ও সরানোসহ) — যাচাইকৃত নয়"),
      icon: Banknote,
      href:
        stats.moneyScope === "published"
          ? "/admin/reports?status=published,resolved&assignment=all"
          : "/admin/reports?assignment=all",
      badge: "আর্থিক সংশ্লিষ্টতা",
      badgeTone: "info",
      accentBorder: "border-foreground",
    },
    {
      key: "pii_alerts",
      label: "গোপনীয়তা ঝুঁকি (PII)",
      value:
        stats.piiAlertsCount === null
          ? "—"
          : formatBnNumber(stats.piiAlertsCount),
      subtext:
        stats.piiAlertsCount === null
          ? "PII সংখ্যা লোড হয়নি — ঝুঁকি আছে কিনা অজানা"
          : "কিউয়ের নথিতে মোবাইল/NID ইত্যাদি তথ্য চিহ্নিত",
      icon: ShieldAlert,
      href: PII_HREF,
      badge: stats.piiAlertsCount === null ? "লোড হয়নি" : stats.piiAlertsCount > 0 ? "রিডাকশন প্রয়োজন" : "সুরক্ষিত",
      badgeTone: stats.piiAlertsCount === null ? "danger" : stats.piiAlertsCount > 0 ? "danger" : "success",
      accentBorder: stats.piiAlertsCount !== null && stats.piiAlertsCount > 0 ? "border-destructive" : "border-foreground",
    },
  ];

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {cards.map((card) => {
        const Icon = card.icon;
        const className = `group relative flex flex-col justify-between border-2 ${card.accentBorder} bg-card p-5 shadow-hard transition-all hover:translate-x-0.5 hover:translate-y-0.5 hover:shadow-none`;
        const content = (
          <>
            <div>
              <div className="flex items-start justify-between gap-2">
                <span className="min-h-11 min-w-11 grid size-9 shrink-0 place-items-center border border-foreground bg-muted/60 text-foreground transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
                  <Icon className="size-4" />
                </span>

                <div className="flex items-center gap-1.5">
                  {card.badge && (
                    <StatusBadge
                      size="sm"
                      tone={(card.badgeTone ?? "neutral") as Tone}
                    >
                      {card.badge}
                    </StatusBadge>
                  )}
                  {card.href && (
                    <ArrowUpRight className="size-4 text-muted-foreground opacity-60 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-foreground group-hover:opacity-100" />
                  )}
                </div>
              </div>

              <div className="mt-4">
                <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  {card.label}
                </p>
                <p className="font-heading text-3xl font-black text-foreground sm:text-4xl">
                  {card.value}
                </p>
              </div>
            </div>

            <p className="mt-3 border-t border-border/80 pt-2.5 text-xs text-muted-foreground">
              {card.subtext}
            </p>
          </>
        );
        return card.href ? (
          <Link className={className} href={card.href} key={card.key}>
            {content}
          </Link>
        ) : (
          <div className={className} key={card.key}>
            {content}
          </div>
        );
      })}
    </div>
  );
}
