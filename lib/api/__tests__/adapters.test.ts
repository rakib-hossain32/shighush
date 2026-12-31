import { describe, expect, test } from "vitest";
import {
  adaptAppeal,
  adaptEvidenceRecord,
  adaptFlag,
  adaptModerationReport,
  adaptPublicReport,
  adaptStaffUser,
  adaptTimeline,
} from "../adapters";

describe("adaptPublicReport fail-closed", () => {
  test("missing status is archived, never published", () => {
    expect(adaptPublicReport({ id: "1" }).status).toBe("archived");
    expect(adaptPublicReport({ id: "1", status: "bogus" }).status).toBe("archived");
    expect(adaptPublicReport(null).status).toBe("archived");
  });

  test("Bengali-digit caseId parses to its numeric publicId", () => {
    expect(adaptPublicReport({ caseId: "শি-০০০১" }).publicId).toBe(1);
    expect(adaptPublicReport({ caseId: "শি-০০৪২" }).publicId).toBe(42);
    expect(adaptPublicReport({ publicId: "SHI-0042" }).publicId).toBe(42);
  });

  test("legacy status aliases normalize", () => {
    expect(adaptPublicReport({ status: "received" }).status).toBe("submitted");
    expect(adaptPublicReport({ status: "pending" }).status).toBe("submitted");
    expect(adaptPublicReport({ status: "published" }).status).toBe("published");
  });

  test("title/summary are never sliced from raw narrative", () => {
    const report = adaptPublicReport({
      status: "published",
      narrative: "গোপন ফোন নম্বরসহ অপরিশোধিত বিবরণ যা শিরোনামে আসা উচিত নয়",
      rawNarrative: "আরও গোপন",
    });
    expect(report.title).toBe("নাগরিক রিপোর্ট");
    expect(report.summary).toBe("");
    expect(JSON.stringify(report)).not.toContain("আরও গোপন");
  });

  test("narrative of a non-public report is withheld", () => {
    const report = adaptPublicReport({
      status: "under_review",
      narrative: "পর্যালোচনাধীন বিবরণ",
    });
    expect(report.narrative).toBeUndefined();
  });

  test("only redacted_public evidence survives, without staff fields", () => {
    const report = adaptPublicReport({
      status: "published",
      evidence: [
        { id: "a", visibility: "private", originalName: "secret.jpg", sha256: "x", reviewPath: "/staff/a" },
        { id: "b", visibility: "redacted_public", publicPath: "javascript:alert(1)" },
        { id: "c", visibility: "redacted_public", publicPath: "/files/c.pdf" },
        { visibility: "redacted_public" },
        "garbage",
      ],
    });
    expect(report.evidence.map((e) => e.id)).toEqual(["b", "c"]);
    expect(report.evidence[0].publicPath).toBeUndefined();
    expect(report.evidence[1].publicPath).toBe("/files/c.pdf");
    expect(JSON.stringify(report.evidence)).not.toContain("secret.jpg");
  });

  test("reported person name needs explicit visible marking", () => {
    const hidden = adaptPublicReport({
      status: "published",
      reportedPerson: { name: "করিম", nameVisibility: "hidden" },
    });
    expect(hidden.reportedPerson).toBeUndefined();
    const shown = adaptPublicReport({
      status: "published",
      reportedPerson: { name: "করিম", nameVisibility: "approved" },
    });
    expect(shown.reportedPerson?.name).toBe("করিম");
  });

  test("invalid dates stay empty instead of being invented", () => {
    const report = adaptPublicReport({ status: "published", publishedAt: "not-a-date" });
    expect(report.publishedAt).toBe("");
  });

  test("unknown category/verification fall back safely", () => {
    const report = adaptPublicReport({ category: "nope", verificationLevel: "gold" });
    expect(report.category).toBe("other");
    expect(report.verificationLevel).toBe("unverified");
  });
});

describe("enum normalization (appeal/flag/user)", () => {
  test("appeal aliases", () => {
    expect(adaptAppeal({ reason: "privacy_violation", status: "resolved" })).toMatchObject({
      reason: "privacy_risk",
      status: "upheld",
    });
    expect(adaptAppeal({ reason: "???", status: "???" })).toMatchObject({
      reason: "other",
      status: "received",
    });
  });

  test("appeal keeps backend suggestedReportAction and reportStatus", () => {
    // Dropping these made the decision form invent a more destructive
    // preselection than the backend suggested.
    expect(
      adaptAppeal({
        reason: "incorrect_info",
        status: "received",
        suggestedReportAction: "redact_review",
        reportStatus: "published",
      }),
    ).toMatchObject({
      suggestedReportAction: "redact_review",
      reportStatus: "published",
    });
    expect(
      adaptAppeal({ suggestedReportAction: "delete_everything" })
        .suggestedReportAction,
    ).toBeUndefined();
  });

  test("flag aliases", () => {
    expect(adaptFlag({ reason: "pii_present", status: "pending" })).toMatchObject({
      reason: "privacy_leak",
      status: "open",
    });
    expect(adaptFlag({ reason: "spam", status: "resolved" })).toMatchObject({
      reason: "other",
      status: "actioned",
    });
  });

  test("staff role defaults to the lesser privilege", () => {
    expect(adaptStaffUser({ role: "SuperAdmin" }).role).toBe("Moderator");
    expect(adaptStaffUser({ role: "Admin" }).role).toBe("Admin");
    expect(adaptStaffUser(null).role).toBe("Moderator");
  });
});

describe("adaptTimeline", () => {
  test("drops unknown kinds, dedupes, sorts", () => {
    const timeline = adaptTimeline([
      { status: "published", at: "2026-01-02T00:00:00Z" },
      { status: "submitted", at: "2026-01-01T00:00:00Z" },
      { status: "submitted", at: "2026-01-01T00:00:00Z" },
      { status: "internal_note", at: "2026-01-03T00:00:00Z" },
      null,
    ]);
    expect(timeline.map((t) => t.status)).toEqual(["submitted", "published"]);
  });
});

describe("adaptModerationReport reporter thread / redaction / evidence", () => {
  test("reporter thread and inbox flag survive; public adapter drops them", () => {
    const payload = {
      id: "r1",
      status: "needs_info",
      enableAnonymousInbox: true,
      reporterMessages: [
        { id: "m2", from: "reporter", body: "উত্তর", kind: "reporter_reply", at: "2026-01-02T00:00:00Z" },
        { id: "m1", from: "moderator", body: "প্রশ্ন", kind: "needs_info", at: "2026-01-01T00:00:00Z" },
        { id: "m3", from: "moderator", body: "  ", kind: "moderator_message", at: "2026-01-03T00:00:00Z" },
      ],
    };
    const staff = adaptModerationReport(payload);
    expect(staff.enableAnonymousInbox).toBe(true);
    expect(staff.reporterMessages.map((m) => m.id)).toEqual(["m1", "m2"]);
    expect(staff.reporterMessages[1].from).toBe("reporter");
    const pub = adaptPublicReport(payload) as unknown as Record<string, unknown>;
    expect(pub.reporterMessages).toBeUndefined();
    expect(pub.enableAnonymousInbox).toBeUndefined();
  });

  test("absent inbox flag fails closed (opted out)", () => {
    expect(adaptModerationReport({ id: "r1" }).enableAnonymousInbox).toBe(false);
    expect(adaptModerationReport({ id: "r1" }).reporterMessages).toEqual([]);
  });

  test("redacted narrative only when it differs from raw; raw never prefills", () => {
    const unredacted = adaptModerationReport({
      id: "r1",
      status: "under_review",
      rawNarrative: "মূল বিবরণ ফোনসহ",
      narrative: "মূল বিবরণ ফোনসহ",
    });
    expect(unredacted.redactedNarrative).toBeUndefined();
    expect(unredacted.narrative).toBeUndefined();

    const redacted = adaptModerationReport({
      id: "r1",
      status: "under_review",
      rawNarrative: "মূল বিবরণ ফোনসহ",
      narrative: "নিরাপদ বিবরণ",
    });
    expect(redacted.redactedNarrative).toBe("নিরাপদ বিবরণ");
    // Decision form starts from the saved redaction.
    expect(redacted.narrative).toBe("নিরাপদ বিবরণ");
  });

  test("evidence verified/visibility/derivative kept separate", () => {
    const staff = adaptModerationReport({
      id: "r1",
      status: "under_review",
      evidence: [
        { id: "e1", type: "document", visibility: "private", verified: true, hasRedactedCopy: false, reviewPath: "/api/evidence/e1/download" },
        { id: "e2", type: "image", visibility: "redacted_public", verified: true, hasRedactedCopy: true, reviewPath: "/api/evidence/e2/download" },
      ],
    });
    expect(staff.evidence[0]).toMatchObject({ verified: true, visibility: "private", hasRedactedCopy: false });
    // No backend publicPath => never fabricate one from the staff path.
    expect(staff.evidence[1].publicPath).toBeUndefined();
    expect(staff.evidence[1].hasRedactedCopy).toBe(true);
  });

  test("evidence record reads backend fileSize/downloadPath", () => {
    const record = adaptEvidenceRecord({
      id: "e1",
      type: "image",
      visibility: "private",
      verified: true,
      fileSize: 2048,
      mimeType: "image/jpeg",
      downloadPath: "/api/evidence/e1/download",
      originalFilename: "receipt.jpg",
    });
    expect(record).toMatchObject({
      verified: true,
      sizeBytes: 2048,
      detail: "2 KB",
      reviewPath: "/api/evidence/e1/download",
    });
  });
});
