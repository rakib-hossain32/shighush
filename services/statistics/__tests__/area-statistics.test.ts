import { beforeEach, describe, expect, test, vi } from "vitest";

vi.mock("server-only", () => ({}));
vi.mock("@/services/_shared/server-api-client", () => ({
  apiRequest: vi.fn(),
}));

import { apiRequest } from "@/services/_shared/server-api-client";
import { getAreaStatistics } from "../statistics.service";

const mockApi = vi.mocked(apiRequest);

beforeEach(() => {
  mockApi.mockReset();
});

describe("getAreaStatistics", () => {
  test("canonical envelope: data array + grand total, sorted desc", async () => {
    mockApi.mockResolvedValue({
      success: true,
      data: [
        {
          area: "nilkhi",
          total: 3,
          byStatus: [{ status: "published", count: 3 }],
          byCategory: { bribery: 2, other: 1 },
        },
        { area: "shibchar-municipality", total: 10 },
      ],
      total: 13,
    });

    const result = await getAreaStatistics();

    expect(mockApi).toHaveBeenCalledWith(
      "statistics/areas",
      expect.objectContaining({ query: { period: undefined } }),
    );
    expect(result.data.total).toBe(13);
    expect(result.data.areas.map((a) => a.area)).toEqual([
      "shibchar-municipality",
      "nilkhi",
    ]);
    expect(result.data.areas[1].byStatus).toEqual([
      { status: "published", count: 3 },
    ]);
    // Map-shaped byCategory is normalised to sorted rows.
    expect(result.data.areas[1].byCategory).toEqual([
      { category: "bribery", count: 2 },
      { category: "other", count: 1 },
    ]);
    expect(result.data.areas[0].byStatus).toBeUndefined();
  });

  test("nested envelope: data.areas + grandTotal; period forwarded", async () => {
    mockApi.mockResolvedValue({
      success: true,
      data: {
        areas: [{ area: "kutubpur", count: 4, topCategory: "fraud" }],
        grandTotal: 4,
        generatedAt: "2026-12-31T00:00:00.000Z",
      },
    });

    const result = await getAreaStatistics({ period: "7d" });

    expect(mockApi).toHaveBeenCalledWith(
      "statistics/areas",
      expect.objectContaining({ query: { period: "7d" } }),
    );
    expect(result.data).toEqual({
      areas: [
        {
          area: "kutubpur",
          nameBn: undefined,
          total: 4,
          byStatus: undefined,
          byCategory: undefined,
          topCategory: "fraud",
          verifiedCount: undefined,
          byVerification: undefined,
          totalAmount: undefined,
          moneyRequested: undefined,
          moneyPaid: undefined,
          latestPublishedAt: undefined,
          trend: undefined,
          institutionCount: undefined,
        },
      ],
      total: 4,
      generatedAt: "2026-12-31T00:00:00.000Z",
    });
  });

  test("missing grand total falls back to row sum; garbage never throws", async () => {
    mockApi.mockResolvedValue({
      success: true,
      data: [
        { area: "a", total: 2, byStatus: [{ status: "bogus", count: 2 }] },
        { total: 99 },
        "nope",
        { area: "b", total: -5 },
      ],
    });
    const result = await getAreaStatistics();
    expect(result.data.areas.map((a) => [a.area, a.total])).toEqual([
      ["a", 2],
      ["b", 0],
    ]);
    expect(result.data.areas[0].byStatus).toBeUndefined();
    expect(result.data.total).toBe(2);

    mockApi.mockResolvedValue(null);
    await expect(getAreaStatistics()).resolves.toEqual({
      success: true,
      data: { areas: [], total: 0, generatedAt: undefined },
    });
  });
});

describe("getAreaStatistics money/verification aggregates", () => {
  test("requested/paid split, verification breakdown, latest date parse", async () => {
    mockApi.mockResolvedValue({
      success: true,
      data: [
        {
          area: "nilkhi",
          total: 4,
          money: { requested: 50000, paid: 20000, total: 70000 },
          byVerification: { unverified: 1, evidence_attached: 3 },
          latestPublishedAt: "2026-12-30T00:00:00.000Z",
          institutionCount: 2,
        },
      ],
      total: 4,
    });
    const result = await getAreaStatistics();
    const row = result.data.areas[0];
    expect(row.moneyRequested).toBe(50000);
    expect(row.moneyPaid).toBe(20000);
    expect(row.totalAmount).toBe(70000);
    // verifiedCount derived only from the sent breakdown (non-unverified).
    expect(row.verifiedCount).toBe(3);
    expect(row.latestPublishedAt).toBe("2026-12-30T00:00:00.000Z");
    expect(row.institutionCount).toBe(2);
  });
});
