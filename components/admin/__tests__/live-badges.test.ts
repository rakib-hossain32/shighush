import { describe, expect, it } from "vitest";

import {
  countNewReports,
  nextPollDelay,
  parseLiveBadgePayload,
  POLL_INTERVAL_MS,
  POLL_MAX_DELAY_MS,
} from "@/components/admin/live-badges";
import {
  isNavItemActive,
  NAV_GROUPS,
  QUEUE_HREF,
} from "@/components/admin/nav";

describe("parseLiveBadgePayload", () => {
  it("accepts a well-formed snapshot", () => {
    expect(
      parseLiveBadgePayload({
        badges: { queue: 3, pii: 1, flags: 0, appeals: 2 },
        total: 42,
        generatedAt: "2026-12-31T00:00:00.000Z",
      }),
    ).toEqual({
      badges: { queue: 3, pii: 1, flags: 0, appeals: 2 },
      total: 42,
      generatedAt: "2026-12-31T00:00:00.000Z",
    });
  });

  it("keeps unreadable counts null instead of fabricating zero", () => {
    const snapshot = parseLiveBadgePayload({
      badges: { queue: 3, pii: "x", flags: -1, appeals: Number.NaN },
      total: null,
    });
    expect(snapshot?.badges).toEqual({
      queue: 3,
      pii: null,
      flags: null,
      appeals: null,
    });
    expect(snapshot?.total).toBeNull();
  });

  it("rejects garbage and all-unknown payloads as failures", () => {
    expect(parseLiveBadgePayload(null)).toBeNull();
    expect(parseLiveBadgePayload("ok")).toBeNull();
    expect(parseLiveBadgePayload({ total: 5 })).toBeNull();
    expect(
      parseLiveBadgePayload({
        badges: { queue: null, pii: null, flags: null, appeals: null },
        total: 5,
      }),
    ).toBeNull();
  });
});

describe("countNewReports", () => {
  it("counts only genuine growth of the scoped total", () => {
    expect(countNewReports(10, 13)).toBe(3);
    expect(countNewReports(10, 10)).toBe(0);
    // Removal / scope change is not a new report.
    expect(countNewReports(10, 9)).toBe(0);
  });

  it("never toasts for an unknown baseline or unknown next total", () => {
    expect(countNewReports(null, 13)).toBe(0);
    expect(countNewReports(10, null)).toBe(0);
    expect(countNewReports(null, null)).toBe(0);
  });
});

describe("nextPollDelay", () => {
  it("polls every 30s when healthy and backs off on failure", () => {
    expect(nextPollDelay(0)).toBe(POLL_INTERVAL_MS);
    expect(nextPollDelay(1)).toBe(60_000);
    expect(nextPollDelay(2)).toBe(POLL_MAX_DELAY_MS);
    expect(nextPollDelay(9)).toBe(POLL_MAX_DELAY_MS);
  });
});

describe("admin nav order", () => {
  it("follows the work: overview, queue/reports, appeals, flags, registries, admin", () => {
    const titles = NAV_GROUPS.flatMap((group) =>
      group.items.map((item) => item.title),
    );
    expect(titles).toEqual([
      "সারসংক্ষেপ",
      "রিভিউ কিউ",
      "সব নথি",
      "গোপনীয়তা সতর্কতা",
      "আপিল",
      "ফ্ল্যাগ",
      "প্রতিষ্ঠান",
      "ব্যক্তি-রেকর্ড",
      "ব্যবহারকারী",
      "অডিট লগ",
    ]);
  });

  it("every badge-bearing item carries a Bengali description", () => {
    for (const item of NAV_GROUPS.flatMap((group) => group.items)) {
      expect(item.description, item.title).toBeTruthy();
    }
  });

  it("queue preset lights only the queue item, not সব নথি", () => {
    const [queueQuery] = [QUEUE_HREF.split("?")[1]];
    const params = new URLSearchParams(queueQuery);
    const items = NAV_GROUPS.flatMap((group) => group.items);
    const active = items
      .filter((item) => isNavItemActive(item, "/admin/reports", params))
      .map((item) => item.title);
    expect(active).toEqual(["রিভিউ কিউ"]);
  });
});
