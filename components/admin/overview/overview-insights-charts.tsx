import { Building2, MapPin, UserSearch, Wrench } from "lucide-react";

import {
  AdminEmpty,
  AdminListRow,
  AdminPanel,
  AmountChip,
  CountChip,
  DistributionBar,
  MetaChip,
  PanelActionLink,
} from "@/components/admin/admin-primitives";
import { areaName } from "@/lib/domain/geo";
import { REPORT_CATEGORY_META } from "@/lib/domain/enums";
import { formatBnCurrency, formatBnNumber, toBnDigits } from "@/lib/format";
import type { Statistics } from "@/services/_shared/types";

type OverviewInsightsProps = {
  byArea: Statistics["byArea"];
  byInstitution: Statistics["byInstitution"];
  byAccused: Statistics["byAccused"];
  byService: Statistics["byService"];
  /** Population these distributions describe; null = unknown, no %. */
  totalReports: number | null;
  /** Accused-person aggregates are Admin-only; hide the panel otherwise. */
  showAccused?: boolean;
};

export function OverviewInsightsCharts({
  byArea,
  byInstitution,
  byAccused,
  byService,
  totalReports,
  showAccused = true,
}: OverviewInsightsProps) {
  const sortedAreas = [...(byArea || [])].sort((a, b) => b.count - a.count);
  const sortedInstitutions = [...(byInstitution || [])].sort((a, b) => b.count - a.count);
  const sortedAccused = [...(byAccused || [])].sort((a, b) => b.count - a.count);
  const sortedServices = [...(byService || [])].sort((a, b) => b.count - a.count);
  const pct = (count: number) =>
    totalReports !== null && totalReports > 0
      ? Math.min(100, Math.round((count / totalReports) * 100))
      : 0;

  return (
    <div className="space-y-6">
      {/* Row 1: Area + Institution */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <AdminPanel
          action={<PanelActionLink href="/admin/reports">সকল এলাকা</PanelActionLink>}
          footnote="* কোন এলাকায় সবচেয়ে বেশি দুর্নীতির অভিযোগ এসেছে তার ভৌগলিক বণ্টন।"
          icon={MapPin}
          iconTone="accent"
          title="এলাকা অনুযায়ী অভিযোগের মানচিত্র"
        >
          <div className="space-y-3">
            {sortedAreas.length === 0 ? (
              <AdminEmpty>কোনো এলাকাভিত্তিক ডাটা পাওয়া যায়নি।</AdminEmpty>
            ) : (
              sortedAreas.slice(0, 8).map((item) => {
                const catMeta = item.topCategory
                  ? REPORT_CATEGORY_META[item.topCategory]
                  : null;
                return (
                  <DistributionBar
                    chip={catMeta && <MetaChip>{catMeta.short}</MetaChip>}
                    count={item.count}
                    key={item.area}
                    label={areaName(item.area)}
                    percentage={pct(item.count)}
                    tone="accent"
                  />
                );
              })
            )}
          </div>
        </AdminPanel>

        <AdminPanel
          action={
            <PanelActionLink href="/admin/institutions">সকল প্রতিষ্ঠান</PanelActionLink>
          }
          footnote="* সবচেয়ে বেশি অভিযোগপ্রাপ্ত শীর্ষ প্রতিষ্ঠান ও সংশ্লিষ্ট অর্থের পরিমাণ।"
          icon={Building2}
          iconTone="primary"
          title="সর্বাধিক অভিযোগপ্রাপ্ত প্রতিষ্ঠান"
        >
          <div className="space-y-2.5">
            {sortedInstitutions.length === 0 ? (
              <AdminEmpty>কোনো প্রতিষ্ঠানভিত্তিক ডাটা পাওয়া যায়নি।</AdminEmpty>
            ) : (
              sortedInstitutions.slice(0, 6).map((item, idx) => (
                <AdminListRow
                  key={item.name}
                  marker={toBnDigits(idx + 1)}
                  title={item.name}
                >
                  <AmountChip amount={item.totalAmount} />
                  <CountChip>{formatBnNumber(item.count)}টি</CountChip>
                </AdminListRow>
              ))
            )}
          </div>
        </AdminPanel>
      </div>

      {/* Row 2: Accused + Service */}
      <div
        className={`grid grid-cols-1 gap-6 ${showAccused ? "lg:grid-cols-2" : ""}`}
      >
        {showAccused && (
        <AdminPanel
          footnote="* নাগরিকদের প্রদত্ত তথ্যের ভিত্তিতে — চূড়ান্ত যাচাই নয়।"
          icon={UserSearch}
          iconTone="destructive"
          title="অভিযুক্ত ব্যক্তি / পদবী"
        >
          <div className="space-y-2.5">
            {sortedAccused.length === 0 ? (
              <AdminEmpty>কোনো অভিযুক্ত ব্যক্তির তথ্য পাওয়া যায়নি।</AdminEmpty>
            ) : (
              sortedAccused.slice(0, 6).map((item, idx) => {
                const catMeta = item.category
                  ? REPORT_CATEGORY_META[
                      item.category as keyof typeof REPORT_CATEGORY_META
                    ]
                  : null;
                return (
                  <AdminListRow
                    align="start"
                    key={`${item.name}-${item.designation}-${idx}`}
                    meta={catMeta && <MetaChip>{catMeta.short}</MetaChip>}
                    subtitle={`${item.designation}${
                      item.institution ? ` — ${item.institution}` : ""
                    }`}
                    title={item.name}
                  >
                    {item.totalAmount && item.totalAmount > 0 ? (
                      <span className="text-xs text-muted-foreground">
                        {formatBnCurrency(item.totalAmount)}
                      </span>
                    ) : null}
                    <CountChip tone="danger">
                      {formatBnNumber(item.count)}টি
                    </CountChip>
                  </AdminListRow>
                );
              })
            )}
          </div>
        </AdminPanel>
        )}

        <AdminPanel
          footnote="* কোন ধরনের সেবা নিতে গিয়ে সবচেয়ে বেশি অনিয়মের শিকার হয়েছেন নাগরিকরা।"
          icon={Wrench}
          title="সেবা/কাজ অনুযায়ী অভিযোগ বিশ্লেষণ"
        >
          <div className="space-y-2.5">
            {sortedServices.length === 0 ? (
              <AdminEmpty>কোনো সেবাভিত্তিক ডাটা পাওয়া যায়নি।</AdminEmpty>
            ) : (
              sortedServices.slice(0, 6).map((item, idx) => (
                <AdminListRow
                  key={item.service}
                  marker={toBnDigits(idx + 1)}
                  title={item.service}
                >
                  <AmountChip amount={item.totalAmount} />
                  <CountChip tone="muted">
                    {formatBnNumber(item.count)}টি ({toBnDigits(pct(item.count))}%)
                  </CountChip>
                </AdminListRow>
              ))
            )}
          </div>
        </AdminPanel>
      </div>
    </div>
  );
}
