/**
 * Integrity tests for the canonical Shibchar geography (`lib/domain/geo.ts`).
 *
 * These guard the data every area filter, select, map node and report form
 * joins on: if a slug is duplicated, renamed, or dropped, counts silently
 * land on the wrong union instead of failing loudly.
 */

import { describe, expect, test } from "vitest";

import {
  AREAS,
  AREA_OPTIONS,
  MUNICIPALITY,
  UNIONS,
  areaName,
  isAreaSlug,
  normalizeAreaSlug,
} from "../geo";

describe("AREAS geography", () => {
  test("19 reportable areas: the municipality plus 18 unions", () => {
    expect(UNIONS).toHaveLength(18);
    expect(AREAS).toHaveLength(19);
    expect(AREAS[0]).toBe(MUNICIPALITY);
    expect(AREAS.slice(1)).toEqual([...UNIONS]);
  });

  test("the municipality is a peer of the unions, not one of them", () => {
    expect(UNIONS.map((u) => u.slug)).not.toContain(MUNICIPALITY.slug);
  });

  test("slugs are unique and URL-stable (lowercase, hyphen-separated)", () => {
    const slugs = AREAS.map((a) => a.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
    for (const slug of slugs) {
      expect(slug).toMatch(/^[a-z]+(-[a-z]+)*$/);
    }
  });

  test("every area has a distinct, non-empty Bengali display name", () => {
    const names = AREAS.map((a) => a.nameBn);
    expect(new Set(names).size).toBe(names.length);
    for (const name of names) {
      expect(name.trim().length).toBeGreaterThan(0);
      // Bengali block — catches a Latin placeholder sneaking into nameBn.
      expect(name).toMatch(/[ঀ-৿]/);
    }
  });

  test("AREA_OPTIONS mirrors AREAS in order, municipality first", () => {
    expect(AREA_OPTIONS).toEqual(
      AREAS.map((a) => ({ value: a.slug, label: a.nameBn })),
    );
    expect(AREA_OPTIONS[0].value).toBe("shibchar-municipality");
  });
});

describe("areaName", () => {
  test("resolves canonical slugs to Bengali names", () => {
    expect(areaName("shibchar-municipality")).toBe("শিবচর পৌরসভা");
    expect(areaName("kanthalbari")).toBe("কাঁঠালবাড়ী");
    for (const area of AREAS) {
      expect(areaName(area.slug)).toBe(area.nameBn);
    }
  });

  test("missing or unknown area reads as 'not stated', never blank", () => {
    expect(areaName("unknown")).toBe("এলাকা উল্লেখ নেই");
    expect(areaName(undefined)).toBe("এলাকা উল্লেখ নেই");
    expect(areaName(null)).toBe("এলাকা উল্লেখ নেই");
    expect(areaName("")).toBe("এলাকা উল্লেখ নেই");
  });

  test("legacy aliases from older data still resolve", () => {
    expect(areaName("shibchar-sadar")).toBe("শিবচর সদর");
    expect(areaName("shibchar-upazila")).toBe("শিবচর উপজেলা সদর");
    expect(areaName("shibchar")).toBe("শিবচর");
  });

  test("an unrecognised slug stays visible instead of being hidden", () => {
    expect(areaName("some-new-union")).toBe("some-new-union");
  });
});

describe("isAreaSlug", () => {
  test("accepts every canonical area slug", () => {
    for (const area of AREAS) {
      expect(isAreaSlug(area.slug)).toBe(true);
    }
  });

  test("rejects non-slugs and non-strings", () => {
    expect(isAreaSlug("not-an-area")).toBe(false);
    expect(isAreaSlug("")).toBe(false);
    expect(isAreaSlug(undefined)).toBe(false);
    expect(isAreaSlug(null)).toBe(false);
    expect(isAreaSlug(19)).toBe(false);
    expect(isAreaSlug({ slug: "nilkhi" })).toBe(false);
  });
});

describe("normalizeAreaSlug (audit 04-F1 registry-area regression)", () => {
  test("legacy registry areas map to canonical slugs", () => {
    expect(normalizeAreaSlug("shibchar-sadar")).toBe("shibchar-municipality");
    expect(normalizeAreaSlug("shibchar-upazila")).toBe("shibchar-municipality");
    expect(normalizeAreaSlug("shibchar")).toBe("unknown");
    expect(normalizeAreaSlug("unknown")).toBe("unknown");
    expect(normalizeAreaSlug("kanthalbari")).toBe("kanthalbari");
  });

  test("unrecognised values are undefined, never passed through", () => {
    expect(normalizeAreaSlug("not-an-area")).toBeUndefined();
    expect(normalizeAreaSlug(undefined)).toBeUndefined();
    expect(normalizeAreaSlug(19)).toBeUndefined();
  });

  test("isAreaSlug accepts canonical slugs only, not legacy aliases", () => {
    expect(isAreaSlug("shibchar-sadar")).toBe(false);
    expect(isAreaSlug("unknown")).toBe(false);
  });
});
