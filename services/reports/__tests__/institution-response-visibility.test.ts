import { beforeEach, describe, expect, test, vi } from "vitest";

vi.mock("server-only", () => ({}));
vi.mock("@/services/_shared/server-api-client", () => ({
  apiRequest: vi.fn(),
}));

import { apiRequest } from "@/services/_shared/server-api-client";
import { ApiError } from "@/services/_shared/api-error";
import {
  createInstitutionResponse,
  setInstitutionResponseVisibility,
} from "../reports.service";

const mockApi = vi.mocked(apiRequest);

const staffResponse = {
  id: "r1",
  reportId: "rep1",
  institutionId: "inst1",
  body: "প্রতিষ্ঠানের আনুষ্ঠানিক জবাব এখানে।",
  responderName: "কর্মকর্তা",
  verified: false,
  respondedAt: "2026-12-01T00:00:00.000Z",
};

beforeEach(() => {
  mockApi.mockReset();
});

describe("setInstitutionResponseVisibility", () => {
  test("hide: PATCH institution-responses/:id with {status:'hidden'}", async () => {
    mockApi.mockResolvedValue({
      success: true,
      data: { ...staffResponse, status: "hidden" },
    });
    const result = await setInstitutionResponseVisibility("r1", "hidden");
    expect(mockApi.mock.calls[0][0]).toBe("institution-responses/r1");
    expect(mockApi.mock.calls[0][1]).toMatchObject({
      method: "PATCH",
      body: { status: "hidden" },
      includeSession: true,
    });
    expect(result.data.status).toBe("hidden");
    // verified comes from the raw boolean, not inferred from status.
    expect(result.data.verified).toBe(false);
  });

  test("publish: {status:'published'} and status in result", async () => {
    mockApi.mockResolvedValue({
      success: true,
      data: { ...staffResponse, status: "published", verified: true },
    });
    const result = await setInstitutionResponseVisibility("r1", "published");
    expect(mockApi.mock.calls[0][1]?.body).toEqual({ status: "published" });
    expect(result.data.status).toBe("published");
    expect(result.data.verified).toBe(true);
  });

  test("malformed payload is a Bengali 502, not a fake success", async () => {
    mockApi.mockResolvedValue({ success: true, data: {} });
    await expect(
      setInstitutionResponseVisibility("r1", "hidden"),
    ).rejects.toMatchObject({ status: 502 });
  });

  test("backend scope error propagates", async () => {
    mockApi.mockRejectedValue(
      new ApiError({
        status: 403,
        code: "FORBIDDEN",
        message:
          "শুধু দায়িত্বপ্রাপ্ত মডারেটর এই নথির জবাব পরিচালনা করতে পারবেন।",
      }),
    );
    await expect(
      setInstitutionResponseVisibility("r1", "hidden"),
    ).rejects.toMatchObject({ status: 403, code: "FORBIDDEN" });
  });
});

describe("createInstitutionResponse status", () => {
  test("created response carries status from the staff payload", async () => {
    mockApi.mockResolvedValue({
      success: true,
      data: { ...staffResponse, status: "published" },
    });
    const result = await createInstitutionResponse("rep1", {
      body: staffResponse.body,
      verified: false,
    });
    expect(result.data.status).toBe("published");
    expect(result.data.verified).toBe(false);
  });
});
