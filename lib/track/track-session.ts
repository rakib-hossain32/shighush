import "server-only";

import { createHash } from "node:crypto";
import { cookies } from "next/headers";

/**
 * Reporter tracking token storage.
 *
 * The secret token is kept in an httpOnly cookie scoped to `/track`,
 * keyed by a hash of the case id (so several cases can be tracked on one
 * device and the cookie name itself reveals nothing). It never appears in
 * a URL — not in history, server/proxy logs, or Referer headers — and
 * client JavaScript cannot read it. The backend receives it only as the
 * `X-Report-Token` header from the server.
 */

const TRACK_COOKIE_PREFIX = "shighush_track_";
const TRACK_COOKIE_MAX_AGE = 7 * 24 * 60 * 60; // 7 days

function cookieName(caseId: string): string {
  const digest = createHash("sha256").update(caseId.trim()).digest("hex");
  return `${TRACK_COOKIE_PREFIX}${digest.slice(0, 16)}`;
}

export async function storeTrackToken(
  caseId: string,
  token: string,
): Promise<void> {
  const store = await cookies();
  store.set(cookieName(caseId), token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    path: "/track",
    maxAge: TRACK_COOKIE_MAX_AGE,
  });
}

export async function readTrackToken(
  caseId: string,
): Promise<string | undefined> {
  const store = await cookies();
  const value = store.get(cookieName(caseId))?.value;
  return value && value.trim() !== "" ? value : undefined;
}

export async function clearTrackToken(caseId: string): Promise<void> {
  const store = await cookies();
  store.delete({ name: cookieName(caseId), path: "/track" });
  store.set(cookieName(caseId), "", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    path: "/track",
    maxAge: 0,
  });
}
