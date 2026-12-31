/**
 * What deciding an appeal/flag does to the published report.
 * The backend applies this itself (`applyReportAction`): `remove`
 * unpublishes to `removed`, `redact_review` sends it back to
 * `under_review` (off the public surface), `none` leaves it published.
 *
 * Staff must choose explicitly. The backend *suggests* an effect
 * (appeals return `suggestedReportAction` in every payload) but never
 * applies it silently — an upheld appeal without an explicit
 * `reportAction` is rejected (`REPORT_ACTION_REQUIRED`). The helpers
 * below only preselect the radio, and they must mirror the backend
 * suggestion exactly, or the preselection becomes the silent default
 * this design exists to prevent:
 *   appeal — `suggestedReportAction()` in appeal.service.ts:
 *     privacy_risk → remove, institution_response → none,
 *     incorrect_info / other → redact_review.
 *   flag — `defaultReportAction()` in flag.service.ts:
 *     privacy_leak → remove, everything else → redact_review.
 * Prefer the server-sent `suggestedReportAction` when present; the
 * local mapping is the fallback for payloads that predate it.
 */
export type ReportAction = "remove" | "redact_review" | "none";

export const REPORT_ACTION_OPTIONS: Array<{
  value: ReportAction;
  label: string;
  consequence: string;
}> = [
  {
    value: "remove",
    label: "নথি সরিয়ে ফেলুন",
    consequence: "প্রকাশিত নথিটি পাবলিক পেজ থেকে সরিয়ে “সরানো হয়েছে” করা হবে।",
  },
  {
    value: "redact_review",
    label: "রিডাকশন পর্যালোচনায় ফেরত পাঠান",
    consequence:
      "নথিটি পাবলিক পেজ থেকে নামিয়ে আবার পর্যালোচনার কিউতে যাবে; সংশোধনের পর আবার প্রকাশ করা যাবে।",
  },
  {
    value: "none",
    label: "নথিতে কোনো পরিবর্তন নয়",
    consequence: "নথিটি যেমন প্রকাশিত আছে তেমনই থাকবে।",
  },
];

export function reportActionLabel(action?: ReportAction): string | undefined {
  return REPORT_ACTION_OPTIONS.find((option) => option.value === action)?.label;
}

export function reportActionConsequence(
  action?: ReportAction,
): string | undefined {
  return REPORT_ACTION_OPTIONS.find((option) => option.value === action)
    ?.consequence;
}

/**
 * Backend suggestion for an upheld appeal, used only to preselect the
 * radio when the payload carries no `suggestedReportAction`. A typo
 * correction (`incorrect_info`) must NOT preselect removal.
 */
export function defaultAppealReportAction(
  reason: string,
  canRemoveReport?: boolean,
): ReportAction {
  if (reason === "privacy_risk") return clampReportAction("remove", canRemoveReport);
  if (reason === "institution_response") return "none";
  return "redact_review";
}

/** Backend default for an actioned flag, used only to preselect the radio. */
export function defaultFlagReportAction(
  reason: string,
  canRemoveReport?: boolean,
): ReportAction {
  return clampReportAction(
    reason === "privacy_leak" ? "remove" : "redact_review",
    canRemoveReport,
  );
}

/**
 * `remove` needs the Admin-only `report:remove` capability. When the
 * backend says this actor cannot remove (`canRemoveReport:false` —
 * every Moderator), the option is hidden and never preselected: the
 * suggestion falls back to redact_review, which takes the report off
 * the public surface without erasing it.
 */
export function clampReportAction(
  action: ReportAction,
  canRemoveReport?: boolean,
): ReportAction {
  return action === "remove" && canRemoveReport === false
    ? "redact_review"
    : action;
}

export function allowedReportActionOptions(canRemoveReport?: boolean) {
  return canRemoveReport === false
    ? REPORT_ACTION_OPTIONS.filter((option) => option.value !== "remove")
    : REPORT_ACTION_OPTIONS;
}
