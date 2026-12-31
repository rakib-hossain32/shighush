import type { Appeal } from "@/services";
import type { ReportAction } from "@/components/admin/report-action";
import { REPORT_CATEGORY_META, type ReportCategory } from "@/lib/domain/enums";

/** Whole days waiting; >2 days pending = past the 24–48h privacy target. */
export function appealAgeDays(appeal: Appeal): number | null {
  const t = Date.parse(appeal.receivedAt);
  if (Number.isNaN(t)) return null;
  return Math.max(0, Math.floor((Date.now() - t) / 86_400_000));
}

export function isAppealPending(appeal: Appeal) {
  return appeal.status === "received" || appeal.status === "in_review";
}

export function appealCategoryLabel(category?: string) {
  return category ? REPORT_CATEGORY_META[category as ReportCategory]?.label || category : "ধরন উল্লেখ নেই";
}

export function appealReportHref(appeal: Appeal) {
  const id = appeal.reportId || appeal.reportSlug;
  return id ? `/admin/reports/${encodeURIComponent(id)}` : null;
}

/**
 * Outcome of a decision attempt. Feedback rule for this surface:
 * success is reported once by toast (the sheet closes); failure stays
 * inline in the form (`error`), never both.
 */
export type AppealUpdateResult = { ok: boolean; error?: string };

export type AppealStatusUpdater = (
  id: string,
  status: "in_review" | "upheld" | "rejected",
  resolution?: string,
  reportAction?: ReportAction,
) => Promise<AppealUpdateResult>;
