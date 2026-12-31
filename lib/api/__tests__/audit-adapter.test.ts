import { describe, expect, test } from "vitest";

import { adaptAuditLog } from "../adapters";

/**
 * Contract fixture shaped like the real backend payload: dotted display
 * slug in `action`, stored colon slug in `rawAction`, human target label.
 * The badge vocabulary is keyed by colon slugs — dropping rawAction was
 * the bug that rendered every badge as a raw English slug.
 */
describe("adaptAuditLog", () => {
  test("prefers rawAction colon slug and keeps human target", () => {
    const entry = adaptAuditLog({
      id: "log1",
      actor: { id: "u1", name: "অ্যাডমিন", role: "Admin" },
      action: "report.publish",
      rawAction: "report:moderate:publish",
      target: {
        type: "report",
        id: "665f00000000000000000001",
        label: "কেস SH-0042",
        caseId: "SH-0042",
        reportId: "665f00000000000000000001",
      },
      summary: "নথি প্রকাশ করা হয়েছে",
      at: "2026-12-31T10:00:00.000Z",
    });
    expect(entry.action).toBe("report:moderate:publish");
    expect(entry.target.label).toBe("কেস SH-0042");
    expect(entry.target.caseId).toBe("SH-0042");
  });

  test("evidence target is not mislabelled as report", () => {
    const entry = adaptAuditLog({
      id: "log2",
      actor: { id: "u1", name: "মডারেটর", role: "Moderator" },
      action: "evidence.verify",
      rawAction: "evidence:verify",
      target: {
        type: "evidence",
        id: "ev1",
        label: "কেস SH-0007",
        caseId: "SH-0007",
        reportId: "rep1",
      },
      summary: "প্রমাণ যাচাই/দৃশ্যমানতা বদলেছে",
      at: "2026-12-31T10:00:00.000Z",
    });
    expect(entry.target.type).toBe("evidence");
    expect(entry.target.reportId).toBe("rep1");
  });

  test("auth login slug survives adaptation", () => {
    const entry = adaptAuditLog({
      id: "log3",
      actor: { id: "u1", name: "অ্যাডমিন", role: "Admin" },
      action: "auth.login",
      rawAction: "auth:login",
      target: { type: "user", id: "u1", label: "অ্যাডমিন (a@example.com)" },
      summary: "স্টাফ লগইন করেছেন",
      at: "2026-12-31T10:00:00.000Z",
    });
    expect(entry.action).toBe("auth:login");
    expect(entry.target.label).toContain("a@example.com");
  });
});
