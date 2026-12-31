import { beforeEach, describe, expect, test, vi } from "vitest";

vi.mock("server-only", () => ({}));
vi.mock("next/navigation", () => ({
  redirect: vi.fn(() => {
    throw new Error("REDIRECT");
  }),
}));
vi.mock("@/lib/auth/session", () => ({
  createSession: vi.fn(async () => {}),
  destroySession: vi.fn(async () => {}),
}));
vi.mock("@/services/auth/auth.service", () => ({
  changePassword: vi.fn(),
  loginRequest: vi.fn(),
  logoutRequest: vi.fn(),
}));

import { createSession } from "@/lib/auth/session";
import { changePassword } from "@/services/auth/auth.service";
import { ApiError } from "@/services/_shared/api-error";
import { changePasswordAction } from "../actions";

const mockChange = vi.mocked(changePassword);
const mockCreateSession = vi.mocked(createSession);

function form(fields: Record<string, string>): FormData {
  const data = new FormData();
  for (const [key, value] of Object.entries(fields)) data.set(key, value);
  return data;
}

beforeEach(() => {
  mockChange.mockReset();
  mockCreateSession.mockReset();
  mockCreateSession.mockResolvedValue(undefined);
});

describe("changePasswordAction", () => {
  test("success replaces the session cookie with the fresh token", async () => {
    mockChange.mockResolvedValue({
      token: "fresh-token",
      user: { id: "u1", name: "অ্যাডমিন", email: "a@x.com", role: "Admin" },
      message: "পাসওয়ার্ড বদলানো হয়েছে। অন্য সব সেশন বাতিল হয়েছে।",
    });
    const state = await changePasswordAction(
      {},
      form({
        currentPassword: "OldPass1!xxxx",
        newPassword: "NewPass1!yyyy",
        confirmPassword: "NewPass1!yyyy",
      }),
    );
    expect(mockChange).toHaveBeenCalledWith("OldPass1!xxxx", "NewPass1!yyyy");
    // Old token is revoked server-side: cookie MUST rotate.
    expect(mockCreateSession).toHaveBeenCalledWith("fresh-token");
    expect(state.success).toContain("পাসওয়ার্ড বদলানো হয়েছে");
    expect(state.error).toBeUndefined();
  });

  test("weak new password fails locally with Bengali field error, no API call", async () => {
    const state = await changePasswordAction(
      {},
      form({ currentPassword: "OldPass1!xxxx", newPassword: "short" }),
    );
    expect(mockChange).not.toHaveBeenCalled();
    expect(state.fieldErrors?.newPassword).toBeTruthy();
  });

  test("confirm mismatch is a field error, no API call", async () => {
    const state = await changePasswordAction(
      {},
      form({
        currentPassword: "OldPass1!xxxx",
        newPassword: "NewPass1!yyyy",
        confirmPassword: "NewPass1!zzzz",
      }),
    );
    expect(mockChange).not.toHaveBeenCalled();
    expect(state.fieldErrors?.confirmPassword).toBeTruthy();
  });

  test("same as current password is a field error", async () => {
    const state = await changePasswordAction(
      {},
      form({
        currentPassword: "SamePass1!xxxx",
        newPassword: "SamePass1!xxxx",
      }),
    );
    expect(mockChange).not.toHaveBeenCalled();
    expect(state.fieldErrors?.newPassword).toBeTruthy();
  });

  test("wrong current password pins to the currentPassword field", async () => {
    mockChange.mockRejectedValue(
      new ApiError({
        status: 401,
        code: "INVALID_CREDENTIALS",
        message: "বর্তমান পাসওয়ার্ড সঠিক নয়।",
      }),
    );
    const state = await changePasswordAction(
      {},
      form({
        currentPassword: "WrongPass1!xx",
        newPassword: "NewPass1!yyyy",
      }),
    );
    expect(state.fieldErrors?.currentPassword).toContain("সঠিক নয়");
    expect(mockCreateSession).not.toHaveBeenCalled();
  });
});
