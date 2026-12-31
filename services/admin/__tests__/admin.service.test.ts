import { beforeEach, describe, expect, test, vi } from "vitest";

vi.mock("server-only", () => ({}));
vi.mock("@/services/_shared/server-api-client", () => ({
  apiRequest: vi.fn(),
}));

import { apiRequest } from "@/services/_shared/server-api-client";
import { ApiError } from "@/services/_shared/api-error";
import { getAuditLogs, getModerationReport, getUsers, updateUserActive } from "../admin.service";

const mockApi = vi.mocked(apiRequest);

beforeEach(() => {
  mockApi.mockReset();
  mockApi.mockResolvedValue({
    success: true,
    data: [],
    meta: { page: 1, limit: 20, total: 0, totalPages: 1 },
  });
});

describe("getAuditLogs params", () => {
  test("search/actor/date filters sent with alias keys", async () => {
    await getAuditLogs({
      search: "publish",
      actorId: "u1",
      action: "report.publish",
      targetType: "report",
      dateFrom: "2026-12-01",
      dateTo: "2026-12-31",
      page: 1,
      limit: 50,
    });
    expect(mockApi.mock.calls[0][0]).toBe("admin/audit-logs");
    expect(mockApi.mock.calls[0][1]?.query).toEqual({
      page: 1,
      limit: 50,
      userId: "u1",
      actorId: "u1",
      actor: undefined,
      action: "report.publish",
      targetType: "report",
      targetId: undefined,
      search: "publish",
      dateFrom: "2026-12-01",
      from: "2026-12-01",
      dateTo: "2026-12-31",
      to: "2026-12-31",
    });
  });

  test("legacy call shape unchanged (undefined keys are dropped by client)", async () => {
    await getAuditLogs({ page: 1, limit: 50 });
    const query = mockApi.mock.calls[0][1]?.query ?? {};
    expect(query.page).toBe(1);
    expect(query.limit).toBe(50);
    expect(query.search).toBeUndefined();
  });
});

describe("getUsers params", () => {
  test("search/role/isActive forwarded", async () => {
    await getUsers({ search: "rakib", role: "Moderator", isActive: true, page: 1 });
    expect(mockApi.mock.calls[0][0]).toBe("admin/users");
    expect(mockApi.mock.calls[0][1]?.query).toEqual({
      search: "rakib",
      role: "Moderator",
      isActive: true,
      page: 1,
    });
  });
});

describe("updateUserActive", () => {
  const staff = {
    id: "u9",
    name: "মডারেটর",
    email: "mod@example.com",
    role: "Moderator",
    createdAt: "2026-01-01T00:00:00.000Z",
    lastLoginAt: null,
  };

  test("deactivate: PATCH admin/users/:id/active with {isActive:false}", async () => {
    mockApi.mockResolvedValue({
      success: true,
      data: { ...staff, isActive: false },
    });
    const result = await updateUserActive("u9", false);
    expect(mockApi.mock.calls[0][0]).toBe("admin/users/u9/active");
    expect(mockApi.mock.calls[0][1]).toMatchObject({
      method: "PATCH",
      body: { isActive: false },
      includeSession: true,
    });
    expect(result.data.isActive).toBe(false);
    expect(result.data.id).toBe("u9");
  });

  test("reactivate: {isActive:true} and isActive true in result", async () => {
    mockApi.mockResolvedValue({
      success: true,
      data: { ...staff, isActive: true },
    });
    const result = await updateUserActive("u9", true);
    expect(mockApi.mock.calls[0][1]?.body).toEqual({ isActive: true });
    expect(result.data.isActive).toBe(true);
  });

  test("omitted isActive falls back to the requested state, not active", async () => {
    mockApi.mockResolvedValue({ success: true, data: staff });
    const result = await updateUserActive("u9", false);
    expect(result.data.isActive).toBe(false);
  });

  test("backend guard error propagates as ApiError", async () => {
    mockApi.mockRejectedValue(
      new ApiError({
        status: 409,
        code: "LAST_ADMIN",
        message: "শেষ সক্রিয় অ্যাডমিনকে নিষ্ক্রিয় করা যাবে না।",
      }),
    );
    await expect(updateUserActive("u9", false)).rejects.toMatchObject({
      status: 409,
      code: "LAST_ADMIN",
    });
  });
});

describe("getUsers isActive mapping", () => {
  test("false stays false, absent means active", async () => {
    mockApi.mockResolvedValue({
      success: true,
      data: [
        { id: "1", name: "ক", email: "a@x.com", role: "Admin", isActive: false },
        { id: "2", name: "খ", email: "b@x.com", role: "Moderator" },
      ],
      meta: { page: 1, limit: 20, total: 2, totalPages: 1 },
    });
    const result = await getUsers();
    expect(result.data.map((u) => u.isActive)).toEqual([false, true]);
  });
});

describe("getModerationReport institution-response status", () => {
  test("hidden/published status merged back onto report.responses", async () => {
    mockApi.mockResolvedValue({
      success: true,
      data: {
        id: "rep1",
        caseId: "SHI-1",
        status: "published",
        responses: [
          {
            id: "r1",
            body: "লুকানো জবাবের লেখা এখানে আছে।",
            verified: true,
            status: "hidden",
            respondedAt: "2026-12-01T00:00:00.000Z",
          },
          {
            id: "r2",
            body: "প্রকাশিত জবাবের লেখা এখানে আছে।",
            verified: false,
            status: "published",
            respondedAt: "2026-12-02T00:00:00.000Z",
          },
        ],
      },
    });
    const result = await getModerationReport("rep1");
    expect(result?.data.responses?.map((r) => [r.id, r.status, r.verified])).toEqual([
      ["r1", "hidden", true],
      ["r2", "published", false],
    ]);
  });
});
