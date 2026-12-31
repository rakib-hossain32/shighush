import { describe, expect, test } from "vitest";
import {
  adaptAppeal,
  adaptFlag,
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
