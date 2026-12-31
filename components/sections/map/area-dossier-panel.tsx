import Link from "next/link";
import { ArrowRight, MapPin, Plus } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { formatBnCurrency, formatBnDate, formatBnPercent, toBnDigits } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { MapAreaStats } from "./area-stats";
import { mapEyebrowClass, mapMetricCellClass, mapPanelClass } from "./map-styles";

/**
 * The area dossier body, shared verbatim by the desktop side panel and the
 * mobile bottom sheet — one component, one style, no duplicated markup.
 */
export function AreaDossierContent({ area }: { area: MapAreaStats }) {
  const hasReports = area.reportCount > 0;

  // Only tiles the aggregate actually sent — a dead "—" tile teaches
  // nothing; an explicit zero is shown as the measured value it is.
  const metrics = [
    area.verifiedRate !== null && {
      label: "যাচাইকৃত হার",
      value: `${toBnDigits(area.verifiedRate)}%`,
    },
    area.verifiedCount !== null && {
      label: "প্রমাণ/যাচাইযুক্ত",
      value: `${toBnDigits(area.verifiedCount)}টি`,
    },
    area.moneyRequested !== null && {
      label: "চাওয়া অর্থ",
      value: formatBnCurrency(area.moneyRequested),
    },
    area.moneyPaid !== null && {
      label: "দেওয়া অর্থ",
      value: formatBnCurrency(area.moneyPaid),
    },
    area.moneyRequested === null &&
      area.moneyPaid === null &&
      area.totalMoney !== null && {
        label: "উল্লিখিত অর্থ",
        value:
          area.totalMoney > 0
            ? formatBnCurrency(area.totalMoney)
            : "অর্থ উল্লেখ নেই",
      },
    area.evidenceRate !== null && {
      label: "প্রমাণ হার",
      value: formatBnPercent(area.evidenceRate),
    },
    area.responseRate !== null && {
      label: "জবাবের হার",
      value: formatBnPercent(area.responseRate),
    },
    area.institutionCount !== null && {
      label: "প্রতিষ্ঠান",
      value: `${toBnDigits(area.institutionCount)}টি`,
    },
    area.latestPublishedAt && {
      label: "সর্বশেষ রিপোর্ট",
      value: formatBnDate(area.latestPublishedAt),
    },
  ].filter((metric): metric is { label: string; value: string } =>
    Boolean(metric),
  );

  return (
    <div className="space-y-5">
      {/* Identity + headline count */}
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0 space-y-1.5">
          <Badge variant={area.type === "পৌরসভা" ? "default" : "outline"}>
            {area.type}
          </Badge>
          <h2 className="truncate font-heading text-2xl font-black tracking-tight text-foreground">
            {area.nameBn}
          </h2>
        </div>
        <div className="shrink-0 text-right">
          <span className="block font-mono text-3xl leading-none font-black text-foreground">
            {toBnDigits(area.reportCount)}
          </span>
          <span className={cn(mapEyebrowClass, "mt-1 block")}>
            নথিভুক্ত অভিযোগ
          </span>
        </div>
      </div>

      <p className="border-l-2 border-primary pl-3 text-sm leading-relaxed text-muted-foreground">
        {area.summary}
      </p>

      {/* Metric ledger — rendered only with real aggregate values */}
      {metrics.length > 0 ? (
      <dl className="grid grid-cols-2 gap-2 min-[420px]:grid-cols-3">
        {metrics.map((metric) => (
          <div className={mapMetricCellClass} key={metric.label}>
            <dt className={mapEyebrowClass}>{metric.label}</dt>
            <dd className="mt-0.5 truncate text-sm font-black text-foreground">
              {metric.value}
            </dd>
          </div>
        ))}
      </dl>
      ) : (
        hasReports && (
          <p className="border border-dashed border-border bg-muted/30 p-3 text-center text-sm text-muted-foreground">
            এই এলাকার যাচাই ও অর্থের বিভাজন এখনো পাওয়া যায়নি।
          </p>
        )
      )}

      {hasReports && area.topCategories.length > 0 && (
        <section aria-label="শীর্ষ অভিযোগ খাত" className="space-y-2.5">
          <h3 className={mapEyebrowClass}>শীর্ষ অভিযোগ খাত</h3>
          <ul className="space-y-2.5">
            {area.topCategories.map((cat) => {
              const percent =
                cat.count !== null && area.reportCount > 0
                  ? Math.round((cat.count / area.reportCount) * 100)
                  : null;
              return (
                <li className="space-y-1" key={cat.category}>
                  <div className="flex items-baseline justify-between gap-2 text-sm">
                    <span className="min-w-0 truncate font-medium text-foreground">
                      {cat.nameBn}
                    </span>
                    <span className="shrink-0 font-mono text-xs font-bold text-muted-foreground">
                      {cat.count !== null
                        ? `${toBnDigits(cat.count)}টি · ${toBnDigits(percent ?? 0)}%`
                        : "শীর্ষ খাত"}
                    </span>
                  </div>
                  {percent !== null && (
                    <Progress
                      aria-label={`${cat.nameBn}: ${toBnDigits(percent)}%`}
                      value={percent}
                    />
                  )}
                </li>
              );
            })}
          </ul>
        </section>
      )}

      {hasReports && area.byStatus.length > 0 && (
        <section aria-label="অবস্থা অনুযায়ী অভিযোগ" className="space-y-2.5">
          <h3 className={mapEyebrowClass}>অবস্থা অনুযায়ী</h3>
          <ul className="flex flex-wrap gap-1.5">
            {area.byStatus.map((row) => (
              <li key={row.status}>
                <Badge variant="secondary">
                  {row.nameBn}
                  <span className="font-mono">{toBnDigits(row.count)}টি</span>
                </Badge>
              </li>
            ))}
          </ul>
        </section>
      )}

      {hasReports && area.byVerification.length > 0 && (
        <section aria-label="যাচাইয়ের স্তর অনুযায়ী অভিযোগ" className="space-y-2.5">
          <h3 className={mapEyebrowClass}>যাচাইয়ের স্তর অনুযায়ী</h3>
          <ul className="flex flex-wrap gap-1.5">
            {area.byVerification.map((row) => (
              <li key={row.level}>
                <Badge variant="outline">
                  {row.nameBn}
                  <span className="font-mono">{toBnDigits(row.count)}টি</span>
                </Badge>
              </li>
            ))}
          </ul>
        </section>
      )}

      {!hasReports && (
        <p className="border border-dashed border-border bg-muted/30 p-3 text-center text-sm text-muted-foreground">
          এই এলাকায় এখনও কোনো প্রকাশ্য অভিযোগ নথিভুক্ত হয়নি।
        </p>
      )}

      {/* Single clear next step */}
      {hasReports ? (
        <Button asChild className="w-full" size="lg">
          <Link href={`/reports?area=${area.slug}`}>
            <span>
              {area.nameBn}-র সব {toBnDigits(area.reportCount)}টি অভিযোগ দেখুন
            </span>
            <ArrowRight aria-hidden />
          </Link>
        </Button>
      ) : (
        <Button asChild className="w-full" size="lg">
          <Link href={`/report/new?area=${area.slug}`}>
            <Plus aria-hidden />
            <span>এই এলাকায় অভিযোগ দাখিল করুন</span>
          </Link>
        </Button>
      )}
    </div>
  );
}

/** Desktop / tablet side panel (the mobile sheet reuses the same body). */
export function AreaDossierPanel({ area }: { area: MapAreaStats | null }) {
  if (!area) {
    return (
      <div
        className={cn(
          mapPanelClass,
          "flex h-full flex-col items-center justify-center gap-3 p-6 text-center",
        )}
      >
        <span className="grid size-12 place-items-center border-2 border-foreground bg-primary/15 text-primary">
          <MapPin aria-hidden className="size-6" />
        </span>
        <p className="font-heading text-lg font-black text-foreground">
          একটি এলাকা নির্বাচন করুন
        </p>
        <p className="max-w-xs text-sm text-muted-foreground">
          ম্যাপের যেকোনো বিন্দুতে বা নিচের তালিকায় চাপ দিলে সেই এলাকার
          বিস্তারিত এখানে দেখা যাবে।
        </p>
      </div>
    );
  }

  return (
    <div className={cn(mapPanelClass, "h-full overflow-y-auto p-5")}>
      <AreaDossierContent area={area} />
    </div>
  );
}
