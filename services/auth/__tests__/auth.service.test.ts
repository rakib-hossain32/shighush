import { beforeEach, describe, expect, test, vi } from "vitest";

vi.mock("server-only", () => ({}));
vi.mock("@/services/_shared/server-api-client", () => ({
  apiRequest: vi.fn(),
}));

import { apiRequest } from "@/services/_shared/server-api-client";
import { ApiError } from "@/services/_shared/api-error";
import { changePassword, loginRequest } from "../auth.service";

const mockApi = vi.mocked(apiRequest);

beforeEach(() => {
  mockApi.mockReset();
});

describe("changePassword", () => {
  test("PATCH auth/password with session, returns fresh token + user + message", async () => {
    mockApi.mockResolvedValue({
      success: true,
      message: "পাসওয়ার্ড বদলানো হয়েছে। অন্য সব সেশন বাতিল হয়েছে।",
      data: {
        token: "fresh-token",
        user: {
          id: "u1",
          name: "অ্যাডমিন",
          email: "admin@example.com",
          role: "Admin",
          isActive: true,
        },
      },
    });
    const result = await changePassword("OldPass1!xxxx", "NewPass1!yyyy");
    expect(mockApi.mock.calls[0][0]).toBe("auth/password");
    expect(mockApi.mock.calls[0][1]).toMatchObject({
      method: "PATCH",
      body: {
        currentPassword: "OldPass1!xxxx",
        newPassword: "NewPass1!yyyy",
      },
      includeSession: true,
    });
    expect(result.token).toBe("fresh-token");
    expect(result.user).toEqual({
      id: "u1",
      name: "অ্যাডমিন",
      email: "admin@example.com",
      role: "Admin",
    });
    expect(result.message).toContain("পাসওয়ার্ড বদলানো হয়েছে");
  });

  test("wrong current password propagates 401 INVALID_CREDENTIALS", async () => {
    mockApi.mockRejectedValue(
      new ApiError({
        status: 401,
        code: "INVALID_CREDENTIALS",
        message: "বর্তমান পাসওয়ার্ড সঠিক নয়।",
      }),
    );
    await expect(
      changePassword("wrong", "NewPass1!yyyy"),
    ).rejects.toMatchObject({ status: 401, code: "INVALID_CREDENTIALS" });
  });

  test("payload without a fresh token is a Bengali 502, never a half-session", async () => {
    mockApi.mockResolvedValue({
      success: true,
      data: { user: { id: "u1", role: "Admin" } },
    });
    await expect(
      changePassword("OldPass1!xxxx", "NewPass1!yyyy"),
    ).rejects.toMatchObject({ status: 502 });
  });
});

describe("loginRequest (shared parser regression)", () => {
  test("still returns token + user", async () => {
    mockApi.mockResolvedValue({
      success: true,
      data: {
        token: "tok",
        user: { id: "u2", name: "মড", email: "m@x.com", role: "Moderator" },
      },
    });
    const result = await loginRequest("m@x.com", "secret");
    expect(result.token).toBe("tok");
    expect(result.user.role).toBe("Moderator");
  });
});
