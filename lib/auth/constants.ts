/**
 * Auth constants shared between server modules and `proxy.ts`.
 *
 * Deliberately its own file with no imports: `lib/auth/session.ts` is marked
 * `server-only` and pulls in `next/headers`, which `proxy.ts` must not do — proxy reads
 * cookies off the `NextRequest` instead. Both need the same cookie name, so the name
 * lives here where either can import it.
 */

export const SESSION_COOKIE = "shighush_session";

/** Where an unauthenticated visitor is sent. */
export const LOGIN_PATH = "/admin/login";

/** Fallback lifetime when a token carries no usable `exp`. Matches the API's `1d`. */
export const DEFAULT_SESSION_MAX_AGE_SECONDS = 24 * 60 * 60;

/**
 * Only same-site dashboard paths are accepted as a post-login
 * destination, so `?next=` cannot become an open redirect — and never
 * the login page itself, which would loop. One implementation shared
 * by `proxy.ts` and the login Server Action (they previously diverged).
 */
export function safeReturnTo(raw: unknown): string {
  const value = typeof raw === "string" ? raw : "";
  if (!/^\/admin(?:[/?#]|$)/.test(value)) return "/admin";
  if (value.includes("\\") || value.startsWith("/admin/login")) return "/admin";
  return value;
}

/**
 * Why a still-signed cookie was sent back to the login form: the
 * backend rejected the session (revoked / deactivated / expired)
 * although the JWT signature still verifies. The login page shows a
 * Bengali notice for these and `proxy.ts` lets the form render instead
 * of bouncing the user back into a dashboard where every panel fails.
 */
export const SESSION_RECOVERY_REASONS = [
  "revoked",
  "inactive",
  "expired",
] as const;
export type SessionRecoveryReason =
  (typeof SESSION_RECOVERY_REASONS)[number];

export function isSessionRecoveryReason(
  value: unknown,
): value is SessionRecoveryReason {
  return (
    typeof value === "string" &&
    (SESSION_RECOVERY_REASONS as readonly string[]).includes(value)
  );
}
