import { beforeEach, describe, expect, test, vi } from "vitest";

vi.mock("server-only", () => ({}));
vi.mock("@/services/_shared/server-api-client", () => ({
  apiRequest: vi.fn(),
}));

import { apiRequest } from "@/services/_shared/server-api-client";
import {
  createInstitution,
  dismissInstitutionCandidate,
  getInstitutionCandidates,
  linkInstitutionCandidate,
} from "../institutions.service";
import { getPersonCandidates } from "@/services/people/people.service";

const mockApi = vi.mocked(apiRequest);

beforeEach(() => {
  mockApi.mockReset();
});

describe("candidate queues keep pagination meta (total is not the page size)", () => {
  test("institution candidates forward search/page and return total", async () => {
    mockApi.mockResolvedValue({
      success: true,
      data: [
        {
          name: "অজানা দফতর",
          area: "bandarkhola",
          reportCount: 3,
          caseIds: ["SH-0001"],
        },
      ],
      meta: { page: 2, limit: 20, total: 47, totalPages: 3 },
    });
    const result = await getInstitutionCandidates({
      search: "দফতর",
      page: 2,
      limit: 20,
    });
    expect(mockApi.mock.calls[0][0]).toBe("institutions/candidates");
    expect(mockApi.mock.calls[0][1]?.query).toEqual({
      search: "দফতর",
      page: 2,
      limit: 20,
    });
    expect(result.meta.total).toBe(47);
    expect(result.data[0].caseIds).toEqual(["SH-0001"]);
  });

  test("person candidates forward search/page and return total", async () => {
    mockApi.mockResolvedValue({
      success: true,
      data: [{ name: "করিম", designation: "কর্মকর্তা", reportCount: 2, caseIds: [] }],
      meta: { page: 1, limit: 20, total: 25, totalPages: 2 },
    });
    const result = await getPersonCandidates({ page: 1, limit: 20 });
    expect(mockApi.mock.calls[0][0]).toBe("people/candidates");
    expect(result.meta.total).toBe(25);
  });

  test("link/dismiss post to candidate endpoints", async () => {
    mockApi.mockResolvedValue({
      success: true,
      data: { linkedReports: 3, institutionName: "উপজেলা পরিষদ" },
    });
    const linked = await linkInstitutionCandidate({
      name: "অজানা দফতর",
      area: "bandarkhola",
      institutionId: "inst1",
    });
    expect(mockApi.mock.calls[0][0]).toBe("institutions/candidates/link");
    expect(linked.linkedReports).toBe(3);

    mockApi.mockResolvedValue({ success: true, data: { dismissed: true } });
    await dismissInstitutionCandidate({ name: "ভুয়া নাম" });
    expect(mockApi.mock.calls[1][0]).toBe("institutions/candidates/dismiss");
  });
});

describe("create-from-candidate", () => {
  test("passes candidateName/Area/CaseIds and returns linkedReportCount", async () => {
    mockApi.mockResolvedValue({
      success: true,
      data: {
        id: "inst9",
        slug: "new-office",
        nameBn: "সংশোধিত নাম",
        linkedReportCount: 2,
        linkedCaseIds: ["SH-0001", "SH-0002"],
      },
    });
    const result = await createInstitution({
      nameBn: "সংশোধিত নাম",
      candidateName: "মূল candidate নাম",
      candidateArea: "bandarkhola",
      candidateCaseIds: ["SH-0001", "SH-0002"],
    });
    expect(mockApi.mock.calls[0][0]).toBe("institutions");
    expect(mockApi.mock.calls[0][1]?.body).toMatchObject({
      candidateName: "মূল candidate নাম",
      candidateArea: "bandarkhola",
      candidateCaseIds: ["SH-0001", "SH-0002"],
    });
    expect(result.linkedReportCount).toBe(2);
    expect(result.linkedCaseIds).toEqual(["SH-0001", "SH-0002"]);
  });
});
