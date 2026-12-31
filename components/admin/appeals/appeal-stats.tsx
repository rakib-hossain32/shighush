import { Clock, FileText, ScanSearch, ShieldAlert } from "lucide-react";

import { AdminStatCard } from "@/components/admin/admin-primitives";

export type AppealCounts = {
  total: number | null;
  received: number | null;
  inReview: number | null;
  urgentPrivacy: number | null;
};

/**
 * True totals from `limit:1` meta queries — never counts over the
 * current page. null renders "—" (unknown), not 0. Shared AdminStatCard
 * so appeals and reports speak one stat language.
 */
export function AppealStats({ counts }: { counts: AppealCounts }) {
  return (
    <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
      <AdminStatCard
        caption="বর্তমান ফিল্টার অনুযায়ী মোট আপিল"
        icon={FileText}
        label="মোট আপিল (ফিল্টারে)"
        value={counts.total}
      />
      <AdminStatCard
        caption="এখনো পর্যালোচনা শুরু হয়নি"
        icon={Clock}
        label="নতুন আবেদন"
        value={counts.received}
      />
      <AdminStatCard
        caption="সিদ্ধান্তের অপেক্ষায়"
        icon={ScanSearch}
        label="পর্যালোচনায়"
        value={counts.inReview}
      />
      <AdminStatCard
        caption="গোপনীয়তা ঝুঁকির অপেক্ষমাণ আপিল — ২৪–৪৮ ঘণ্টার লক্ষ্য"
        icon={ShieldAlert}
        label="জরুরি গোপনীয়তা"
        tone="danger"
        value={counts.urgentPrivacy}
      />
    </div>
  );
}
