import { describe, expect, test } from "vitest";
import {
  defaultAppealReportAction,
  defaultFlagReportAction,
  reportActionLabel,
} from "../report-action";
import { moderationDecisionSchema } from "@/lib/domain/schemas";

describe("reportAction defaults mirror the backend", () => {
  test("upheld appeal removes, except institution_response", () => {
    expect(defaultAppealReportAction("privacy_risk")).toBe("remove");
    expect(defaultAppealReportAction("incorrect_info")).toBe("remove");
    expect(defaultAppealReportAction("institution_response")).toBe("none");
  });
  test("actioned flag: privacy leak removes, others redact-review", () => {
    expect(defaultFlagReportAction("privacy_leak")).toBe("remove");
    expect(defaultFlagReportAction("misinformation")).toBe("redact_review");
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
          institutionId,
        }).success,
      ).toBe(true);
    }
  });
});
