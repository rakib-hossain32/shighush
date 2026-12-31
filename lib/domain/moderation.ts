import type { ReportStatus } from "@/lib/domain/enums";
import type { ModerationReport } from "@/services/_shared/types";

export const REVIEW_STATUSES: ReportStatus[] = ["submitted", "needs_info", "under_review"];
export const COMPLETED_STATUSES: ReportStatus[] = ["published", "resolved", "rejected", "removed", "archived"];

export function isReviewable(report: Pick<ModerationReport, "status" | "publishedAt">) {
  return REVIEW_STATUSES.includes(report.status) && !report.publishedAt;
}
