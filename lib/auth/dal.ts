/**
 * Data Access Layer for authentication and authorization.
 *
 * This is the enforcement point, following the pattern the bundled Next.js
 * authentication guide recommends: `proxy.ts` does a cheap optimistic redirect, and the
 * real check happens here, as close to the data as possible. Every dashboard page,
 * layout and Server Action goes through these functions.
 *
 * `cache()` memoises per render pass, so a layout, a page and three leaf components that
 * each ask "who is this and what may they do" verify the token once.
 */

import "server-only";

import { cache } from "react";
import { redirect } from "next/navigation";

import { verifyJwt, type SessionClaims } from "@/lib/auth/jwt";
import { readSessionToken } from "@/lib/auth/session";
import { can, type Capability } from "@/lib/auth/permissions";
import type { SessionRecoveryReason } from "@/lib/auth/constants";
import { isApiError } from "@/services/_shared/api-error";
import { getCurrentStaffUser, type StaffUser } from "@/services";

export type Session = {
  userId: string;
  role: SessionClaims["role"];
  expiresAt: Date | null;
};

/** Where an unauthenticated visitor is sent. */
export const LOGIN_PATH = "/admin/login";

/**
 * The verified session, or null. Never redirects — callers decide, so this is safe to use
 * in a layout that also renders a public shell.
 */
export const getSession = cache(async (): Promise<Session | null> => {
  const token = await readSessionToken();
  const result = await verifyJwt(token);

  if (!result.ok) {
    // Deliberately quiet in production: a log line per failed probe is a log flood, and
    // the reason is not something we want to hand back to whoever is probing.
    if (process.env.NODE_ENV !== "production" && result.reason !== "missing") {
      console.warn(`[auth] session rejected: ${result.reason}`);
    }
    return null;
  }

  return {
    userId: result.claims.id,
    role: result.claims.role,
    expiresAt: result.claims.exp ? new Date(result.claims.exp * 1000) : null,
  };
});

/**
 * The session, or a redirect to login. Use at the top of any staff layout or page.
 *
 * `next` carries the original path so login can return the user where they were heading —
 * a deep link to a report in the queue survives an expired session.
 */
export async function requireSession(returnTo?: string): Promise<Session> {
  const session = await getSession();
  if (session) return session;

  const target = returnTo
    ? `${LOGIN_PATH}?next=${encodeURIComponent(returnTo)}`
    : LOGIN_PATH;
  redirect(target);
}

/**
 * Result of a capability check, for pages that should render a 403 panel in the dashboard
 * chrome rather than bounce the user somewhere else.
 *
 * Next's `forbidden()` / `unauthorized()` would express this natively, but both are
 * experimental and gated behind `experimental.authInterrupts`. A platform that handles
 * whistleblower reports should not depend on an unstable API for its access control, so
 * this returns a plain discriminated union instead.
 */
export type Guard =
  | { allowed: true; session: Session }
  | { allowed: false; session: Session; capability: Capability };

/**
 * Check a capability without redirecting. Pages render `<AccessDenied />` on refusal.
 *
 * The role checked is the **database** role from `auth/me`
 * (`getCurrentUser`, cached per render and shared with the layout),
 * not the JWT claim: a demoted Admin must lose the users/audit pages
 * immediately, and a promoted Moderator must gain them without
 * re-login. When the backend is unreachable `getCurrentUser` falls
 * back to the token role, so this degrades to the old behaviour
 * instead of locking staff out mid-outage. A revoked session redirects
 * to login inside `getCurrentUser`.
 *
 * Server Actions keep the JWT check in `assertCapability` — the
 * backend re-reads the DB role on every request and is the authority
 * there, and a redirect thrown inside an action would be swallowed by
 * the actions' error handling.
 */
export async function guard(
  capability: Capability,
  returnTo?: string,
): Promise<Guard> {
  const session = await requireSession(returnTo);
  const user = await getCurrentUser();
  const freshSession: Session = user
    ? { ...session, role: user.role }
    : session;
  return can(freshSession.role, capability)
    ? { allowed: true, session: freshSession }
    : { allowed: false, session: freshSession, capability };
}

/**
 * Hard assertion for Server Actions and Route Handlers, where there is no UI to render.
 *
 * Actions must call this even when the button that triggered them was hidden: the client
 * can invoke any action endpoint directly, so a hidden control is not a check.
 */
export async function assertCapability(
  capability: Capability,
): Promise<Session> {
  const session = await getSession();
  if (!session) throw new Error("UNAUTHENTICATED");
  if (!can(session.role, capability))
    throw new Error(`FORBIDDEN:${capability}`);
  return session;
}

/** Backend auth-death codes: the JWT still verifies, the account does not. */
const SESSION_DEATH_REASONS: Record<string, SessionRecoveryReason> = {
  TOKEN_REVOKED: "revoked",
  ACCOUNT_INACTIVE: "inactive",
  TOKEN_EXPIRED: "expired",
  INVALID_TOKEN: "revoked",
};

/**
 * The staff record for the current session, from `GET auth/me`.
 * Works for Moderators too (the old implementation listed all users,
 * which Moderators cannot read, and fabricated a placeholder identity).
 *
 * The returned role is the **database** role, so a promotion/demotion
 * reaches the shell immediately instead of at token expiry.
 *
 * A revoked/deactivated/expired session (backend 401 with an auth-death
 * code) redirects to the login form with `?reason=…`: rendering the
 * dashboard chrome with a fabricated identity while every panel fails
 * — and bouncing `/admin/login` back here — left staff trapped. The
 * cookie cannot be cleared during Server Component rendering, so the
 * login form itself is the recovery path: signing in again replaces
 * the dead cookie. `proxy.ts` lets the form render for these reasons.
 *
 * If the backend is merely unreachable (network/5xx) the role proven
 * by the token is shown rather than logging the user out mid-task.
 */
export const getCurrentUser = cache(async (): Promise<StaffUser | null> => {
  const session = await getSession();
  if (!session) return null;

  try {
    const user = await getCurrentStaffUser();
    if (user.id) return user;
  } catch (error) {
    if (isApiError(error) && error.status === 401) {
      const reason =
        (error.code && SESSION_DEATH_REASONS[error.code]) || "revoked";
      redirect(`${LOGIN_PATH}?reason=${reason}`);
    }
    if (process.env.NODE_ENV === "development") {
      console.warn("Failed to load current user from auth/me:", error);
    }
  }

  return {
    id: session.userId,
    name: session.role === "Admin" ? "অ্যাডমিন" : "মডারেটর",
    email: "",
    role: session.role,
    createdAt: "",
  };
});
