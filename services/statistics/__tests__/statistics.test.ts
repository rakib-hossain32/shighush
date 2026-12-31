import { beforeEach, describe, expect, test, vi } from "vitest";

vi.mock("server-only", () => ({}));
vi.mock("@/services/_shared/server-api-client", () => ({
  apiRequest: vi.fn(),
}));

import { apiRequest } from "@/services/_shared/server-api-client";
import { getAdminStatistics, getPublicStatistics } from "../statistics.service";

const mockApi = vi.mocked(apiRequest);

beforeEach(() => {
  mockApi.mockReset();
});

describe("getPublicStatistics headline fixes", () => {
  test("institutions-with-reports, money split/median, people parse", async () => {
    mockApi.mockResolvedValue({
      success: true,
      data: {
        totals: {
          reports: 12,
          institutions: 4,
          mentionedInstitutions: 4,
          registryInstitutions: 6,
          evidenceAttachedReports: 5,
          reportedAmountBdt: 150000,
          moneyReports: 8,
          averageAmountBdt: 18750,
          medianAmountBdt: 7500,
          moneyRequestedBdt: 100000,
          moneyPaidBdt: 50000,
          institutionResponses: 3,
        },
        money: {
          count: 8,
          total: 150000,
          average: 18750,
          median: 7500,
          max: 50000,
          requested: { count: 5, total: 100000, average: 20000, median: 10000, max: 50000 },
          paid: { count: 3, total: 50000, average: 16667, median: 10000, max: 30000 },
          unknown: { count: 0, total: 0, average: null, median: null, max: null },
          officialFeeTotal: 4000,
          excessOverOfficialFee: { count: 2, total: 46000, average: 23000, median: 23000, max: 30000 },
        },
        byCategory: [{ category: "bribery", count: 12 }],
        byVerification: [{ level: "unverified", count: 12 }],
        byStatus: [{ status: "published", count: 12 }],
        byArea: [],
        byInstitution: [{ name: "উপজেলা পরিষদ", slug: "upazila", count: 9 }],
        byService: [{ service: "ট্রেড লাইসেন্স", count: 4 }],
        trend: [{ period: "2026-12", count: 12 }],
        moneyScope: {
          scope: "published",
          label: "প্রকাশিত/নিষ্পত্তি নথিতে উল্লিখিত অর্থ — যাচাইকৃত নয়",
          includesUnpublished: false,
          verifiedOnly: false,
        },
        trendGranularity: "month",
        generatedAt: "2026-12-31T00:00:00.000Z",
        period: "year",
      },
    });

    const result = await getPublicStatistics("year");
    expect(result.data.totals.institutions).toBe(4);
    expect(result.data.totals.institutionsWithReports).toBe(4);
    expect(result.data.totals.registryInstitutions).toBe(6);
    expect(result.data.totals.money).toMatchObject({
      requested: 100000,
      paid: 50000,
      median: 7500,
      moneyReports: 8,
    });
    expect(result.data.totals.responses).toBe(3);
    expect(result.data.byStatus).toEqual([{ status: "published", count: 12 }]);
    expect(result.data.byInstitution?.[0].slug).toBe("upazila");
    expect(result.data.trendGranularity).toBe("month");
    expect(result.data.moneyScope?.label).toContain("যাচাইকৃত নয়");
    expect(result.data.totals.moneyScopeLabel).toBe(
      result.data.moneyScope?.label,
    );
  });

  test("absent headline fields stay undefined; byAccused stripped publicly", async () => {
    mockApi.mockResolvedValue({
      success: true,
      data: {
        totals: { reports: 1, institutions: 1, evidenceAttachedReports: 0 },
        byCategory: [],
        byVerification: [],
        byArea: [],
        byAccused: [{ name: "কেউ", count: 1 }],
        trend: [],
        generatedAt: "",
      },
    });
    const result = await getPublicStatistics("90d");
    expect(mockApi).toHaveBeenCalledWith(
      "statistics",
      expect.objectContaining({ query: { period: "90d" } }),
    );
    expect(result.data.totals.registryInstitutions).toBeUndefined();
    expect(result.data.totals.money).toBeUndefined();
    expect(result.data.totals.people).toBeUndefined();
    expect(result.data.byAccused).toBeUndefined();
    expect(result.data.byStatus).toBeUndefined();
  });
});

describe("getAdminStatistics scope", () => {
  test("moderator published scope never asks for scope=all and strips accused", async () => {
    mockApi.mockResolvedValue({
      success: true,
      data: {
        totals: { reports: 5 },
        byAccused: [{ name: "x", designation: "y", count: 1 }],
      },
    });
    const result = await getAdminStatistics("published");
    expect(mockApi).toHaveBeenCalledWith(
      "statistics",
      expect.objectContaining({ query: { scope: "published" } }),
    );
    expect(result.data.byAccused).toBeUndefined();
  });

  test("admin all scope keeps accused aggregates", async () => {
    mockApi.mockResolvedValue({
      success: true,
      data: {
        totals: { reports: 5 },
        byAccused: [{ name: "x", designation: "y", count: 1 }],
      },
    });
    const result = await getAdminStatistics("all");
    expect(mockApi).toHaveBeenCalledWith(
      "statistics",
      expect.objectContaining({ query: { scope: "all" } }),
    );
    expect(result.data.byAccused).toHaveLength(1);
  });
});
