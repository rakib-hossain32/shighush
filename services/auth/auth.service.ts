/**
 * Staff authentication against the Express API.
 *
 * Server-only. The old `services/auth.ts` ran in the browser and wrote the JWT to
 * `localStorage`; this replaces it. The token now never touches client JavaScript — the
 * Server Action hands it straight to an httpOnly cookie.
 */

import "server-only";

import { apiRequest } from "@/services/_shared/server-api-client";
import { ApiError } from "@/services/_shared/api-error";
import { parseDataRecord, pickString, asRecord } from "@/services/_shared/envelope";
import type { UserRole } from "@/lib/domain/enums";

export type AuthSessionResult = {
  token: string;
  user: { id: string; name: string; email: string; role: UserRole };
  /** Bengali backend message, when the envelope carried one. */
  message?: string;
};

/**
 * Parse a `{ data: { user, token }, message? }` auth envelope. A
 * payload without a usable token/role is a 502 with Bengali copy —
 * never a half-session the caller might store.
 */
function parseAuthResult(
  payload: unknown,
  invalidMessage: string,
  fallbackEmail?: string,
): AuthSessionResult {
  const record = parseDataRecord(payload);
  const token = pickString(record, "token", "accessToken");
  const userRecord = asRecord(record?.user);
  const role = pickString(userRecord, "role");
  if (!token || (role !== "Admin" && role !== "Moderator")) {
    throw new ApiError({
      status: 502,
      message: invalidMessage,
      code: "AUTH_RESPONSE_INVALID",
    });
  }
  const message = pickString(asRecord(payload), "message");
  return {
    token,
    user: {
      id: pickString(userRecord, "id", "_id") ?? "",
      name: pickString(userRecord, "name") ?? "",
      email: pickString(userRecord, "email") ?? fallbackEmail ?? "",
      role,
    },
    ...(message ? { message } : {}),
  };
}

/**
 * Exchange credentials for a JWT. Throws `ApiError` on rejection — the caller decides
 * what the user is told, so a 401 and a 500 can read differently in the UI without this
 * layer inventing copy.
 */
export async function loginRequest(
  email: string,
  password: string,
): Promise<AuthSessionResult> {
  const payload = await apiRequest<unknown>("auth/login", {
    method: "POST",
    body: { email, password },
    revalidate: false,
  });
  return parseAuthResult(
    payload,
    "সার্ভার থেকে সঠিক লগইন উত্তর পাওয়া যায়নি।",
    email,
  );
}

/**
 * Change the signed-in staff password (backend `PATCH auth/password`,
 * body `{ currentPassword, newPassword }`; new password must satisfy
 * the backend strong-password policy). The backend revokes every
 * existing token and returns a FRESH token — the caller MUST replace
 * the session cookie with `result.token` or the current session dies
 * on the next request. Throws `ApiError` (401
 * `INVALID_CREDENTIALS` when the current password is wrong).
 */
export async function changePassword(
  currentPassword: string,
  newPassword: string,
): Promise<AuthSessionResult> {
  const payload = await apiRequest<unknown>("auth/password", {
    method: "PATCH",
    body: { currentPassword, newPassword },
    revalidate: false,
    includeSession: true,
  });
  return parseAuthResult(
    payload,
    "সার্ভার থেকে সঠিক উত্তর পাওয়া যায়নি। পাসওয়ার্ড বদলে থাকলে পুরোনো সেশন বাতিল হয়ে গেছে — আবার লগইন করুন।",
  );
}

/**
 * Revoke the staff token server-side (backend bumps tokenVersion).
 * Best-effort: the cookie is cleared regardless, but without this call
 * a copied token would stay valid until expiry after "logout".
 */
export async function logoutRequest(): Promise<void> {
  await apiRequest<unknown>("auth/logout", {
    method: "POST",
    revalidate: false,
    includeSession: true,
  });
}
