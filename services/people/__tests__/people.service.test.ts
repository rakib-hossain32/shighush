import { beforeEach, describe, expect, test, vi } from "vitest";

vi.mock("server-only", () => ({}));
vi.mock("@/services/_shared/server-api-client", () => ({
  apiRequest: vi.fn(),
}));

import { apiRequest } from "@/services/_shared/server-api-client";
import { getAdminPeople, getPeople, updatePersonVisibility } from "../people.service";

const mockApi = vi.mocked(apiRequest);

beforeEach(() => {
  mockApi.mockReset();
});

describe("getPeople (public)", () => {
  test("no session, search/page/limit forwarded, names fail-closed", async () => {
    mockApi.mockResolvedValue({
      success: true,
      data: [
        {
          id: "1",
          slug: "published-person",
          name: "প্রকাশিত ব্যক্তি",
          nameVisibility: "published",
          designation: "কর্মকর্তা",
          reportCount: 5,
        },
        {
          id: "2",
          slug: "hidden-person",
          name: "গোপন ব্যক্তি",
          nameVisibility: "hidden",
          designation: "কর্মকর্তা",
          reportCount: 2,
        },
      ],
      meta: { page: 1, limit: 20, total: 2, totalPages: 1 },
    });

    const result = await getPeople({ search: "ব্যক্তি", page: 1, limit: 20 });

    const [, options] = mockApi.mock.calls[0];
    expect(options).not.toHaveProperty("includeSession", true);
    expect(options?.query).toEqual({ search: "ব্যক্তি", page: 1, limit: 20 });
    expect(result.meta.total).toBe(2);
    expect(result.data[0].fullName).toBe("প্রকাশিত ব্যক্তি");
    expect(result.data[0].nameVisibility).toBe("approved");
    // Even if a hidden record slipped through, its name never renders.
    expect(result.data[1].fullName).toBeUndefined();
    expect(result.data[1].designation).toBeUndefined();
  });
});

describe("getAdminPeople", () => {
  test("frontend visibility vocabulary normalised to storage spelling", async () => {
    mockApi.mockResolvedValue({
      success: true,
      data: [],
      meta: { page: 1, limit: 50, total: 0, totalPages: 1 },
    });

    await getAdminPeople({ search: "x", page: 2, limit: 50, visibility: "approved" });
    expect(mockApi.mock.calls[0][1]?.query).toEqual({
      search: "x",
      page: 2,
      limit: 50,
      visibility: "published",
    });
    expect(mockApi.mock.calls[0][1]?.includeSession).toBe(true);

    await getAdminPeople({ visibility: "official_record" });
    expect(mockApi.mock.calls[1][1]?.query).toEqual({ visibility: "redacted" });
  });
});

describe("people institution + metrics", () => {
  test("populated institutionId, flat name, and metrics all resolve", async () => {
    mockApi.mockResolvedValue({
      success: true,
      data: [
        {
          id: "1",
          slug: "a",
          name: "ব্যক্তি ক",
          nameVisibility: "published",
          designation: "কর্মকর্তা",
          institutionId: { id: "i1", nameBn: "উপজেলা পরিষদ", slug: "upazila" },
          reportCount: 5,
          metrics: {
            totalReports: 5,
            recentReports: 2,
            evidenceRate: 0.6,
            byCategory: [{ category: "bribery", count: 5 }],
            money: { requested: 20000, paid: 10000, median: 5000 },
          },
        },
        {
          id: "2",
          slug: "b",
          name: "ব্যক্তি খ",
          nameVisibility: "published",
          institutionName: "ভূমি অফিস",
          institutionSlug: "land-office",
          reportCount: 1,
        },
      ],
      meta: { page: 1, limit: 20, total: 2, totalPages: 1 },
    });
    const result = await getPeople();
    expect(result.data[0].institution).toMatchObject({
      nameBn: "উপজেলা পরিষদ",
      slug: "upazila",
    });
    expect(result.data[0].metrics?.recentReports).toBe(2);
    expect(result.data[0].metrics?.money?.paid).toBe(10000);
    expect(result.data[1].institution).toMatchObject({
      nameBn: "ভূমি অফিস",
      slug: "land-office",
    });
    // No aggregate sent for the second person beyond the count.
    expect(result.data[1].metrics?.evidenceRate).toBeUndefined();
  });
});

describe("updatePersonVisibility attestation", () => {
  test("public transition sends publishAttested:true; hiding omits it", async () => {
    mockApi.mockResolvedValue({
      success: true,
      data: { id: "p1", slug: "p1", nameVisibility: "published" },
    });
    await updatePersonVisibility("p1", "approved", { publishAttested: true });
    expect(mockApi.mock.calls[0][0]).toBe("people/p1/visibility");
    expect(mockApi.mock.calls[0][1]?.body).toMatchObject({
      nameVisibility: "approved",
      publishAttested: true,
    });
    await updatePersonVisibility("p1", "hidden");
    expect(mockApi.mock.calls[1][1]?.body).not.toHaveProperty("publishAttested");
  });
});
