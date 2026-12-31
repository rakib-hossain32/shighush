import { beforeEach, describe, expect, test, vi } from "vitest";

vi.mock("server-only", () => ({}));
vi.mock("@/services/_shared/server-api-client", () => ({
  apiRequest: vi.fn(),
}));

import { apiRequest } from "@/services/_shared/server-api-client";
import {
  getInstitutionBySlug,
  getInstitutions,
} from "../institutions.service";

const mockApi = vi.mocked(apiRequest);

beforeEach(() => {
  mockApi.mockReset();
});

describe("getInstitutions metrics presence", () => {
  test("absent aggregate stays undefined, never fabricated zeroes", async () => {
    mockApi.mockResolvedValue({
      success: true,
      data: [{ id: "1", slug: "upazila", nameBn: "উপজেলা পরিষদ" }],
      meta: { page: 1, limit: 12, total: 1, totalPages: 1 },
    });
    const result = await getInstitutions();
    expect(result.data[0].metrics).toBeUndefined();
  });

  test("full metrics aggregate parses breakdowns and money split", async () => {
    mockApi.mockResolvedValue({
      success: true,
      data: [
        {
          id: "1",
          slug: "upazila",
          nameBn: "উপজেলা পরিষদ",
          description: "উপজেলা প্রশাসন",
          metrics: {
            totalReports: 10,
            recent90Days: 3,
            evidenceRate: 40,
            responseRate: 0.2,
            byCategory: { bribery: 6, other: 4 },
            byStatus: [{ status: "published", count: 8 }, { status: "resolved", count: 2 }],
            byVerification: [{ level: "evidence_attached", count: 4 }],
            money: {
              count: 7,
              total: 140000,
              average: 20000,
              median: 5000,
              max: 60000,
              requested: { count: 4, total: 100000, average: 25000, median: 20000, max: 60000 },
              paid: { count: 3, total: 40000, average: 13333, median: 10000, max: 20000 },
              unknown: { count: 0, total: 0, average: null, median: null, max: null },
              officialFeeTotal: 3000,
              excessOverOfficialFee: { count: 2, total: 37000, average: 18500, median: 18500, max: 20000 },
            },
            evidence: { reportsWithEvidence: 4, reportsWithPublicEvidence: 2, reportsWithVerifiedEvidence: 1, rate: 0.4, publicRate: 0.2 },
            responses: { count: 2, reportsAnswered: 2, verifiedCount: 1, rate: 0.2, latestAt: null },
            trend: [{ period: "2026-12", count: 3 }],
          },
        },
      ],
      meta: { page: 1, limit: 12, total: 1, totalPages: 1 },
    });
    const result = await getInstitutions();
    const metrics = result.data[0].metrics;
    expect(result.data[0].description).toBe("উপজেলা প্রশাসন");
    expect(metrics?.totalReports).toBe(10);
    expect(metrics?.recentReports).toBe(3);
    expect(metrics?.evidenceRate).toBe(0.4); // percent spelling tolerated
    expect(metrics?.responseRate).toBe(0.2);
    expect(metrics?.byCategory).toEqual([
      { category: "bribery", count: 6 },
      { category: "other", count: 4 },
    ]);
    expect(metrics?.byStatus).toEqual([
      { status: "published", count: 8 },
      { status: "resolved", count: 2 },
    ]);
    expect(metrics?.money).toMatchObject({
      requested: 100000,
      paid: 40000,
      median: 5000,
      average: 20000,
      moneyReports: 7,
      excessOverOfficialFee: 37000,
    });
    expect(metrics?.evidenceCount).toBe(4);
    expect(metrics?.responseCount).toBe(2);
    expect(metrics?.trend).toEqual([{ period: "2026-12", count: 3 }]);
  });

  test("explicit zero is a real zero, distinct from absent", async () => {
    mockApi.mockResolvedValue({
      success: true,
      data: [
        {
          id: "1",
          slug: "empty-office",
          nameBn: "খালি দপ্তর",
          metrics: { totalReports: 0, recentReports: 0, evidenceRate: 0 },
        },
      ],
      meta: { page: 1, limit: 12, total: 1, totalPages: 1 },
    });
    const result = await getInstitutions();
    expect(result.data[0].metrics?.totalReports).toBe(0);
    expect(result.data[0].metrics?.evidenceRate).toBe(0);
    expect(result.data[0].metrics?.responseRate).toBeUndefined();
  });
});

describe("getInstitutionBySlug responses", () => {
  test("published responses render, hidden are dropped, known flag set", async () => {
    mockApi.mockResolvedValue({
      success: true,
      data: {
        id: "1",
        slug: "upazila",
        nameBn: "উপজেলা পরিষদ",
        metrics: { totalReports: 2, responseCount: 1 },
        recentReports: [],
        responses: [
          {
            id: "r1",
            body: "আমরা বিষয়টি দেখছি।",
            status: "published",
            verified: false,
            respondedAt: "2026-12-30T00:00:00.000Z",
            reportSlug: "case-1",
            caseId: "42",
          },
          {
            id: "r2",
            body: "গোপন খসড়া",
            status: "hidden",
            respondedAt: "2026-12-31T00:00:00.000Z",
          },
        ],
      },
    });
    const result = await getInstitutionBySlug("upazila");
    expect(result.data.responsesKnown).toBe(true);
    expect(result.data.responses).toHaveLength(1);
    expect(result.data.responses[0].body).toBe("আমরা বিষয়টি দেখছি।");
    expect(result.data.responses[0].reportSlug).toBe("case-1");
    // status=published is visibility, not responder verification.
    expect(result.data.responses[0].verified).toBe(false);
  });

  test("no response data in payload => responsesKnown false", async () => {
    mockApi.mockResolvedValue({
      success: true,
      data: { id: "1", slug: "upazila", nameBn: "উপজেলা পরিষদ" },
    });
    const result = await getInstitutionBySlug("upazila");
    expect(result.data.responses).toEqual([]);
    expect(result.data.responsesKnown).toBe(false);
    expect(result.data.metrics).toBeUndefined();
  });
});
