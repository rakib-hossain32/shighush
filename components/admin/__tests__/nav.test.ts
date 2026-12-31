import { describe, expect, test } from "vitest";

import {
  isNavItemActive,
  NAV_GROUPS,
  PII_HREF,
  QUEUE_HREF,
  type NavItem,
} from "../nav";

const items = NAV_GROUPS.flatMap((group) => group.items);
const byTitle = (title: string): NavItem => {
  const item = items.find((entry) => entry.title === title);
  if (!item) throw new Error(`nav item not found: ${title}`);
  return item;
};
const params = (query: string) => new URLSearchParams(query);

describe("badge destinations", () => {
  test("queue link carries assignment=all so Moderators see unassigned work the badge counts", () => {
    expect(byTitle("রিভিউ কিউ").path).toBe(QUEUE_HREF);
    expect(QUEUE_HREF).toContain("assignment=all");
  });

  test("PII link is flaggedOnly within queue statuses, full scope", () => {
    expect(byTitle("গোপনীয়তা সতর্কতা").path).toBe(PII_HREF);
    expect(PII_HREF).toContain("flaggedOnly=1");
    expect(PII_HREF).toContain("status=submitted,under_review,needs_info");
    expect(PII_HREF).toContain("assignment=all");
  });

  test("flags link lands on the open list the badge counts", () => {
    expect(byTitle("ফ্ল্যাগ").path).toBe("/admin/flags?status=open");
  });
});

describe("isNavItemActive", () => {
  test("queue preset active, PII preset not, and vice versa", () => {
    const queueQuery = QUEUE_HREF.split("?")[1];
    const piiQuery = PII_HREF.split("?")[1];
    expect(
      isNavItemActive(byTitle("রিভিউ কিউ"), "/admin/reports", params(queueQuery)),
    ).toBe(true);
    expect(
      isNavItemActive(
        byTitle("গোপনীয়তা সতর্কতা"),
        "/admin/reports",
        params(queueQuery),
      ),
    ).toBe(false);
    expect(
      isNavItemActive(
        byTitle("গোপনীয়তা সতর্কতা"),
        "/admin/reports",
        params(piiQuery),
      ),
    ).toBe(true);
    expect(
      isNavItemActive(byTitle("রিভিউ কিউ"), "/admin/reports", params(piiQuery)),
    ).toBe(false);
  });

  test("pagination/sort ride along without killing the preset", () => {
    const query = `${QUEUE_HREF.split("?")[1]}&page=2&sort=oldest`;
    expect(
      isNavItemActive(byTitle("রিভিউ কিউ"), "/admin/reports", params(query)),
    ).toBe(true);
  });

  test("report detail and search keep সব নথি lit", () => {
    expect(
      isNavItemActive(byTitle("সব নথি"), "/admin/reports/abc123", params("")),
    ).toBe(true);
    expect(
      isNavItemActive(
        byTitle("সব নথি"),
        "/admin/reports",
        params("search=SH-0001&assignment=all"),
      ),
    ).toBe(true);
    expect(
      isNavItemActive(byTitle("রিভিউ কিউ"), "/admin/reports/abc123", params("")),
    ).toBe(false);
  });

  test("bare সব নথি inactive on presets, active unfiltered", () => {
    expect(
      isNavItemActive(
        byTitle("সব নথি"),
        "/admin/reports",
        params(QUEUE_HREF.split("?")[1]),
      ),
    ).toBe(false);
    expect(isNavItemActive(byTitle("সব নথি"), "/admin/reports", params(""))).toBe(
      true,
    );
  });

  test("flags section stays lit for other status filters", () => {
    expect(
      isNavItemActive(byTitle("ফ্ল্যাগ"), "/admin/flags", params("status=open")),
    ).toBe(true);
    expect(
      isNavItemActive(
        byTitle("ফ্ল্যাগ"),
        "/admin/flags",
        params("status=reviewed"),
      ),
    ).toBe(true);
  });
});
