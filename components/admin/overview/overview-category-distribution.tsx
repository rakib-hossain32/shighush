import { BarChart3, ShieldCheck } from "lucide-react";

import {
  AdminEmpty,
  AdminPanel,
  DistributionBar,
  PanelActionLink,
} from "@/components/admin/admin-primitives";
import { REPORT_CATEGORY_META, VERIFICATION_LEVEL_META } from "@/lib/domain/enums";
import { formatBnNumber, toBnDigits } from "@/lib/format";
import type { ReportCategory, VerificationLevel } from "@/services/_shared/types";

export function OverviewCategoryDistribution({
  byCategory,
  byVerification,
  totalReports,
}: {
  byCategory: Array<{ category: ReportCategory; count: number }>;
  byVerification: Array<{ level: VerificationLevel; count: number }>;
  /** Population these distributions describe; null = unknown, no %. */
  totalReports: number | null;
}) {
  const sortedCategories = [...byCategory].sort((a, b) => b.count - a.count);
  const pct = (count: number) =>
    totalReports !== null && totalReports > 0
      ? Math.min(100, Math.round((count / totalReports) * 100))
      : 0;
  const shownCategories = sortedCategories.slice(0, 6);
  const remainderCount = sortedCategories
    .slice(6)
    .reduce((sum, item) => sum + item.count, 0);

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
      {/* Category Breakdown */}
      <AdminPanel
        action={<PanelActionLink href="/admin/reports">সকল ক্যাটাগরি</PanelActionLink>}
        footnote="* নাগরিকদের জমা দেওয়া নথির মূল অভিযোগের ভিত্তিতে ক্যাটাগরিগুলো নির্ধারিত।"
        icon={BarChart3}
        iconTone="primary"
        title="অভিযোগের ক্যাটাগরি বণ্টন"
      >
        <div className="space-y-3.5">
          {sortedCategories.length === 0 ? (
            <AdminEmpty>কোনো ক্যাটাগরি ডাটা পাওয়া যায়নি।</AdminEmpty>
          ) : (
            <>
              {shownCategories.map((item) => (
                <DistributionBar
                  count={item.count}
                  key={item.category}
                  label={REPORT_CATEGORY_META[item.category]?.label || item.category}
                  percentage={pct(item.count)}
                />
              ))}
              {remainderCount > 0 && (
                <DistributionBar
                  count={remainderCount}
                  label="অন্যান্য ক্যাটাগরি"
                  percentage={pct(remainderCount)}
                />
              )}
            </>
          )}
        </div>
      </AdminPanel>

      {/* Verification Level Breakdown */}
      <AdminPanel
        action={
          <span className="text-xs font-medium text-muted-foreground">
            মডারেশন মানদণ্ড
          </span>
        }
        footnote="প্রমাণের গ্রহণযোগ্যতা এবং দালিলিক প্রমাণের ভিত্তিতে প্রকাশনা নিশ্চিত করা হয়।"
        icon={ShieldCheck}
        iconTone="accent"
        title="যাচাই স্তর ও বিশ্বাসযোগ্যতা"
      >
        {byVerification.length === 0 ? (
          <AdminEmpty>কোনো যাচাই স্তরের ডাটা পাওয়া যায়নি।</AdminEmpty>
        ) : (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {byVerification.map((item) => {
            const meta = VERIFICATION_LEVEL_META[item.level];
            return (
              <div
                className="border border-border bg-muted/20 p-3.5 transition-colors hover:border-foreground"
                key={item.level}
              >
                <div className="mb-2 flex items-center justify-between gap-1">
                  <span className="text-xs font-bold text-foreground">
                    {meta?.label || item.level}
                  </span>
                  <span className="text-xs font-bold text-primary">
                    {totalReports === null ? "—" : `${toBnDigits(pct(item.count))}%`}
                  </span>
                </div>
                <p className="font-heading text-2xl font-black text-foreground">
                  {formatBnNumber(item.count)}
                </p>
                <p className="mt-1 line-clamp-1 text-[13px] text-muted-foreground">
                  {meta?.short ? `শ্রেণি: ${meta.short}` : "যাচাইকৃত নথি"}
                </p>
              </div>
            );
          })}
        </div>
        )}
      </AdminPanel>
    </div>
  );
}
