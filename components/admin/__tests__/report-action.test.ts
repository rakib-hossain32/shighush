import { describe, expect, test } from "vitest";
import {
  allowedReportActionOptions,
  clampReportAction,
  defaultAppealReportAction,
  defaultFlagReportAction,
  reportActionLabel,
} from "../report-action";
import { moderationDecisionSchema } from "@/lib/domain/schemas";

describe("reportAction defaults mirror the backend suggestion", () => {
  // Backend `suggestedReportAction()`: privacy → remove, institution →
  // none, incorrect/other → redact_review. Preselecting remove for a
  // typo correction was the silent-unpublishing bug.
  test("upheld appeal preselects the backend suggestion per reason", () => {
    expect(defaultAppealReportAction("privacy_risk")).toBe("remove");
    expect(defaultAppealReportAction("incorrect_info")).toBe("redact_review");
    expect(defaultAppealReportAction("other")).toBe("redact_review");
    expect(defaultAppealReportAction("institution_response")).toBe("none");
  });
  test("actioned flag: privacy leak removes, others redact-review", () => {
    expect(defaultFlagReportAction("privacy_leak")).toBe("remove");
    expect(defaultFlagReportAction("misinformation")).toBe("redact_review");
  });
  test("moderator (canRemoveReport:false) never preselects or sees remove", () => {
    expect(defaultAppealReportAction("privacy_risk", false)).toBe("redact_review");
    expect(defaultFlagReportAction("privacy_leak", false)).toBe("redact_review");
    expect(clampReportAction("remove", false)).toBe("redact_review");
    expect(clampReportAction("remove", true)).toBe("remove");
    expect(clampReportAction("remove", undefined)).toBe("remove");
    expect(
      allowedReportActionOptions(false).map((option) => option.value),
    ).toEqual(["redact_review", "none"]);
    expect(allowedReportActionOptions(true)).toHaveLength(3);
  });
  test("labels exist for every action", () => {
    expect(reportActionLabel("remove")).toBeTruthy();
    expect(reportActionLabel("redact_review")).toBeTruthy();
    expect(reportActionLabel("none")).toBeTruthy();
    expect(reportActionLabel(undefined)).toBeUndefined();
  });
});

describe("moderation decision schema", () => {
  test("resolve needs no note; archive requires a reason", () => {
    expect(
      moderationDecisionSchema.safeParse({ reportId: "r1", decision: "resolve" }).success,
    ).toBe(true);
    expect(
      moderationDecisionSchema.safeParse({ reportId: "r1", decision: "archive" }).success,
    ).toBe(false);
    expect(
      moderationDecisionSchema.safeParse({
        reportId: "r1",
        decision: "archive",
        moderatorNote: "কারণ",
      }).success,
    ).toBe(true);
  });
  test("institutionId accepts id, null (unlink) and omission (keep)", () => {
    for (const institutionId of ["abc123", null, undefined]) {
      expect(
        moderationDecisionSchema.safeParse({
          reportId: "r1",
          decision: "request_info",
          reporterMessage: "রসিদের ছবি পাঠান",
          institutionId,
        }).success,
      ).toBe(true);
    }
  });
  test("request_info/reject/remove require a reporter-facing message", () => {
    for (const decision of ["request_info", "reject", "remove"] as const) {
      const missing = moderationDecisionSchema.safeParse({
        reportId: "r1",
        decision,
        moderatorNote: "শুধু অভ্যন্তরীণ নোট",
      });
      expect(missing.success).toBe(false);
      if (!missing.success) {
        expect(
          missing.error.issues.some((issue) => issue.path[0] === "reporterMessage"),
        ).toBe(true);
      }
      expect(
        moderationDecisionSchema.safeParse({
          reportId: "r1",
          decision,
          moderatorNote: "অভ্যন্তরীণ কারণ",
          reporterMessage: "অভিযোগকারীকে জানানো কারণ",
        }).success,
      ).toBe(true);
      // Whitespace-only is not a message.
      expect(
        moderationDecisionSchema.safeParse({
          reportId: "r1",
          decision,
          moderatorNote: "অভ্যন্তরীণ কারণ",
          reporterMessage: "   ",
        }).success,
      ).toBe(false);
    }
  });
});
