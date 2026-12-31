import { beforeEach, describe, expect, test, vi } from "vitest";

vi.mock("server-only", () => ({}));
vi.mock("@/services/_shared/server-api-client", () => ({
  apiRequest: vi.fn(),
}));

import { apiRequest } from "@/services/_shared/server-api-client";
import { getAdminPeople, getPeople } from "../people.service";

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
