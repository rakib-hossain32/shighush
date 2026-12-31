/**
 * Tests for `buildMapAnalytics` (`components/sections/map/area-stats.ts`),
 * the pure join of the backend per-area aggregate onto the canonical
 * `AREAS` geography. It lives under `lib/` tests because that is where the
 * suite runs; the function itself is DOM-free.
 *
 * The behaviour that matters: an area absent from the aggregate genuinely
 * has zero reports, but a breakdown the endpoint omitted (verified count,
 * money) must stay `null` so the UI can say "—" instead of inventing a
 * zero, and rows with no map node still count in the grand total.
 */

import { describe, expect, test } from "vitest";

import { buildMapAnalytics } from "@/components/sections/map/area-stats";
import type { AreaStatistics } from "@/services";

import { AREAS } from "../geo";

function bySlug(statistics: AreaStatistics, slug: string) {
  const area = buildMapAnalytics(statistics).areas.find((a) => a.slug === slug);
  if (!area) throw new Error(`no map area for ${slug}`);
  return area;
}

describe("buildMapAnalytics with no aggregate rows", () => {
  const result = buildMapAnalytics({ areas: [], total: 0 });

  test("every reportable area gets a node, in AREAS order, all zero", () => {
    expect(result.areas.map((a) => a.slug)).toEqual(AREAS.map((a) => a.slug));
    for (const area of result.areas) {
      expect(area.reportCount).toBe(0);
      expect(area.topCategories).toEqual([]);
      expect(area.byStatus).toEqual([]);
    }
  });

  test("omitted breakdowns stay null, totals stay null, no hotspot", () => {
    for (const area of result.areas) {
      expect(area.verifiedCount).toBeNull();
      expect(area.verifiedRate).toBeNull();
      expect(area.totalMoney).toBeNull();
    }
    expect(result.totalReports).toBe(0);
    expect(result.totalMoney).toBeNull();
    expect(result.totalVerified).toBeNull();
    expect(result.averageVerifiedRate).toBeNull();
    expect(result.topHotspot).toBeNull();
  });

  test("municipality is typed পৌরসভা, every union ইউনিয়ন", () => {
    expect(result.areas[0].type).toBe("পৌরসভা");
    expect(result.areas.slice(1).every((a) => a.type === "ইউনিয়ন")).toBe(true);
  });

  test("every area has its own layout node (no 50/50 fallback) and summary", () => {
    const positions = result.areas.map(
      (a) => `${a.coordinates.x},${a.coordinates.y}`,
    );
    expect(new Set(positions).size).toBe(positions.length);
    for (const area of result.areas) {
      expect(area.coordinates).not.toEqual({ x: 50, y: 50 });
      expect(area.coordinates.x).toBeGreaterThan(0);
      expect(area.coordinates.x).toBeLessThan(100);
      expect(area.coordinates.y).toBeGreaterThan(0);
      expect(area.coordinates.y).toBeLessThan(100);
      expect(area.summary.trim().length).toBeGreaterThan(0);
    }
  });
});

describe("buildMapAnalytics joining aggregate rows", () => {
  const statistics: AreaStatistics = {
    areas: [
      {
        area: "shibchar-municipality",
        total: 10,
        verifiedCount: 4,
        totalAmount: 50000,
        byCategory: [
          { category: "other", count: 1 },
          { category: "bribery", count: 5 },
          { category: "fraud", count: 2 },
          { category: "extortion", count: 2 },
        ],
        byStatus: [
          { status: "published", count: 7 },
          { status: "resolved", count: 3 },
        ],
      },
      { area: "nilkhi", total: 3, verifiedCount: 1 },
      // No map node for this row; it still counts in the grand total.
      { area: "unknown", total: 2, verifiedCount: 2, totalAmount: 999 },
    ],
    total: 15,
  };
  const result = buildMapAnalytics(statistics);

  test("counts join onto the right areas; absent areas are zero", () => {
    expect(bySlug(statistics, "shibchar-municipality").reportCount).toBe(10);
    expect(bySlug(statistics, "nilkhi").reportCount).toBe(3);
    expect(bySlug(statistics, "kutubpur").reportCount).toBe(0);
    expect(result.areas).toHaveLength(19);
  });

  test("totalReports is the backend grand total, including unknown rows", () => {
    expect(result.totalReports).toBe(15);
  });

  test("verified rate is rounded per area; money/verified sum known rows only", () => {
    expect(bySlug(statistics, "shibchar-municipality").verifiedRate).toBe(40);
    expect(bySlug(statistics, "nilkhi").verifiedRate).toBe(33); // 1/3
    // The unknown row's 999 / 2 verified have no node, so they are not summed.
    expect(result.totalMoney).toBe(50000);
    expect(result.totalVerified).toBe(5);
    expect(result.averageVerifiedRate).toBe(33); // 5 of grand total 15
  });

  test("an area whose row omits money keeps totalMoney null, not zero", () => {
    expect(bySlug(statistics, "nilkhi").totalMoney).toBeNull();
  });

  test("top categories are sorted desc, capped at 3, labelled in Bengali", () => {
    expect(bySlug(statistics, "shibchar-municipality").topCategories).toEqual([
      { category: "bribery", count: 5, nameBn: "ঘুষ / অতিরিক্ত অর্থ" },
      { category: "fraud", count: 2, nameBn: "প্রতারণা" },
      { category: "extortion", count: 2, nameBn: "চাঁদাবাজি" },
    ]);
  });

  test("sorting categories does not mutate the caller's array", () => {
    expect(statistics.areas[0].byCategory?.map((c) => c.category)).toEqual([
      "other",
      "bribery",
      "fraud",
      "extortion",
    ]);
  });

  test("byStatus rows keep their order and gain Bengali labels", () => {
    expect(bySlug(statistics, "shibchar-municipality").byStatus).toEqual([
      { status: "published", count: 7, nameBn: "প্রকাশিত" },
      { status: "resolved", count: 3, nameBn: "নিষ্পত্তি হয়েছে" },
    ]);
  });

  test("hotspot is the area with the most reports", () => {
    expect(result.topHotspot?.slug).toBe("shibchar-municipality");
  });
});

describe("buildMapAnalytics breakdown fallbacks", () => {
  test("topCategory alone yields one entry with a null (unknown) count", () => {
    const area = bySlug(
      { areas: [{ area: "kutubpur", total: 4, topCategory: "fraud" }], total: 4 },
      "kutubpur",
    );
    expect(area.topCategories).toEqual([
      { category: "fraud", count: null, nameBn: "প্রতারণা" },
    ]);
  });

  test("an empty byCategory array still falls back to topCategory", () => {
    const area = bySlug(
      {
        areas: [
          { area: "kutubpur", total: 4, byCategory: [], topCategory: "other" },
        ],
        total: 4,
      },
      "kutubpur",
    );
    expect(area.topCategories).toEqual([
      { category: "other", count: null, nameBn: "অন্যান্য" },
    ]);
  });

  test("explicit zero verified/money is a real zero, distinct from omitted", () => {
    const result = buildMapAnalytics({
      areas: [
        { area: "nilkhi", total: 5, verifiedCount: 0, totalAmount: 0 },
      ],
      total: 5,
    });
    const nilkhi = result.areas.find((a) => a.slug === "nilkhi");
    expect(nilkhi?.verifiedCount).toBe(0);
    expect(nilkhi?.verifiedRate).toBe(0);
    expect(nilkhi?.totalMoney).toBe(0);
    expect(result.totalVerified).toBe(0);
    expect(result.totalMoney).toBe(0);
    expect(result.averageVerifiedRate).toBe(0);
  });

  test("verified rate is null when there are no reports to rate", () => {
    const area = bySlug(
      { areas: [{ area: "nilkhi", total: 0, verifiedCount: 0 }], total: 0 },
      "nilkhi",
    );
    expect(area.verifiedCount).toBe(0);
    expect(area.verifiedRate).toBeNull();
  });

  test("a hotspot tie is not presented as a finding", () => {
    const result = buildMapAnalytics({
      areas: [
        { area: "kutubpur", total: 6 },
        { area: "nilkhi", total: 6 },
      ],
      total: 12,
    });
    expect(result.topHotspot).toBeNull();
    expect(result.tiedTopCount).toBe(2);
  });

  test("unmapped reports reconcile the grand total", () => {
    const result = buildMapAnalytics({
      areas: [
        { area: "nilkhi", total: 3 },
        { area: "unknown", total: 2 },
      ],
      total: 5,
    });
    expect(result.unmappedReports).toBe(2);
    expect(result.areasWithReports).toBe(1);
  });
});
