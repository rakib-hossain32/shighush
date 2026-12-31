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

type LoginResponse = {
  success?: boolean;
  data: {
    token: string;
    user: { id: string; name: string; email: string; role: UserRole };
  };
};

/**
 * Exchange credentials for a JWT. Throws `ApiError` on rejection — the caller decides
 * what the user is told, so a 401 and a 500 can read differently in the UI without this
 * layer inventing copy.
 */
export async function loginRequest(email: string, password: string) {
  const payload = await apiRequest<unknown>("auth/login", {
    method: "POST",
    body: { email, password },
    revalidate: false,
  });
  const record = parseDataRecord(payload);
  const token = pickString(record, "token", "accessToken");
  const userRecord = asRecord(record?.user);
  const role = pickString(userRecord, "role");
  if (!token || (role !== "Admin" && role !== "Moderator")) {
    throw new ApiError({
      status: 502,
      message: "সার্ভার থেকে সঠিক লগইন উত্তর পাওয়া যায়নি।",
      code: "LOGIN_RESPONSE_INVALID",
    });
  }
  const result: LoginResponse["data"] = {
    token,
    user: {
      id: pickString(userRecord, "id", "_id") ?? "",
      name: pickString(userRecord, "name") ?? "",
      email: pickString(userRecord, "email") ?? email,
      role,
    },
  };
  return result;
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
