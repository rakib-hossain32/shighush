import { describe, expect, test } from "vitest";

import { adaptModerationReport } from "@/lib/api/adapters";
import { QUEUE_REPORT_STATUSES } from "@/lib/domain/enums";
import { moderationQueueSchema, parseFilters } from "@/lib/domain/schemas";
import { ageHours, formatBnAge } from "@/lib/format";

describe("queue age (SLA chip)", () => {
  const now = new Date("2026-12-31T12:00:00Z");
  test("formats elapsed time, not আজ/গতকাল", () => {
    expect(formatBnAge("2026-12-31T11:30:00Z", now)).toBe("১ ঘণ্টার কম");
    expect(formatBnAge("2026-12-31T09:00:00Z", now)).toBe("৩ ঘণ্টা");
    expect(formatBnAge("2026-12-29T08:00:00Z", now)).toBe("২ দিন ৪ ঘণ্টা");
    expect(formatBnAge("2026-12-20T12:00:00Z", now)).toBe("১১ দিন");
    expect(formatBnAge("not-a-date", now)).toBe("—");
    expect(ageHours("2026-12-29T12:00:00Z", now)).toBe(48);
  });
});

describe("draft filter trap", () => {
  test("queue statuses never include draft", () => {
    expect(QUEUE_REPORT_STATUSES).not.toContain("draft");
  });
  test("schema drops draft instead of forwarding it to the backend", () => {
    const filters = parseFilters(moderationQueueSchema, { status: "draft" });
    expect(filters.status).toEqual([]);
    const mixed = parseFilters(moderationQueueSchema, {
      status: ["draft", "published"],
    });
    expect(mixed.status).toEqual(["published"]);
  });
});

describe("internal-field visibility (false assurance guard)", () => {
  test("absent piiFindings means internal data not visible", () => {
    // Another moderator's published report: backend omits the internal block.
    const row = adaptModerationReport({ id: "r1", status: "published" });
    expect(row.internalVisible).toBe(false);
    expect(row.assignedTo).toBeUndefined();
  });
  test("present-but-empty piiFindings means visible and genuinely no findings", () => {
    const row = adaptModerationReport({
      id: "r1",
      status: "under_review",
      piiFindings: [],
    });
    expect(row.internalVisible).toBe(true);
    expect(row.piiFindings).toEqual([]);
  });
});
