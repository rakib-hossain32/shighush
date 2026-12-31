/**
 * What deciding an appeal/flag does to the published report.
 * The backend applies this itself (`applyReportAction`): `remove`
 * unpublishes to `removed`, `redact_review` sends it back to
 * `under_review` (off the public surface), `none` leaves it published.
 * Staff must choose explicitly — the backend default (appeal upheld →
 * remove, except institution_response → none; flag actioned →
 * privacy_leak ? remove : redact_review) is only a preselection here.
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
    consequence: "প্রকাশিত নথিটি পাবলিক পেজ থেকে সরিয়ে “removed” করা হবে।",
  },
  {
    value: "redact_review",
    label: "রিডাকশন পর্যালোচনায় ফেরত পাঠান",
    consequence:
      "নথিটি পাবলিক পেজ থেকে নামিয়ে আবার পর্যালোচনার কিউতে (under_review) যাবে; সংশোধনের পর আবার প্রকাশ করা যাবে।",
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

/** Backend default for an upheld appeal, used only to preselect the radio. */
export function defaultAppealReportAction(reason: string): ReportAction {
  return reason === "institution_response" ? "none" : "remove";
}

/** Backend default for an actioned flag, used only to preselect the radio. */
export function defaultFlagReportAction(reason: string): ReportAction {
  return reason === "privacy_leak" ? "remove" : "redact_review";
}
