import type { NavBadges } from "@/components/admin/nav";

/**
 * Live badge polling — pure logic, kept apart from the React provider so
 * the honest-notification rules are unit-testable without a DOM.
 *
 * Design (free stack, no websocket/SSE infrastructure to pay for or keep
 * alive on serverless): the shell polls `GET /api/admin/live-badges`
 * every {@link POLL_INTERVAL_MS}. That route re-checks the session and
 * re-reads the backend's true counts (`admin/stats` → `counts.*`, the
 * same numbers the layout seeds the sidebar with), so a badge can never
 * drift from the list it opens.
 *
 * "New report" is detected from the scoped **total** report count
 * increasing, not from the queue count: the queue also shrinks as staff
 * moderate, so a queue-only signal would miss a new report that arrives
 * while a colleague clears two others. The total only grows when a
 * report is actually submitted (in the caller's scope — for a Moderator
 * that includes unassigned reports, which is exactly the new work they
 * need to hear about).
 */

export const POLL_INTERVAL_MS = 30_000;
/** Failure backoff cap: 30s → 60s → 120s, then hold. */
export const POLL_MAX_DELAY_MS = 120_000;
/** A poll that hangs longer than this is aborted and counted as failed. */
export const POLL_TIMEOUT_MS = 10_000;

export type LiveBadgeSnapshot = {
  badges: NavBadges;
  /** Scoped total reports; `null` when unknown (never a fabricated 0). */
  total: number | null;
  /** Backend generation time (ISO), when it sent one. */
  generatedAt: string | null;
};

function asCount(value: unknown): number | null {
  return typeof value === "number" &&
    Number.isFinite(value) &&
    value >= 0
    ? Math.floor(value)
    : null;
}

/**
 * Validate a `/api/admin/live-badges` payload. Anything malformed returns
 * `null` so the caller keeps the last honest badges instead of painting
 * garbage (or a fake "queue clear") over them.
 */
export function parseLiveBadgePayload(
  value: unknown,
): LiveBadgeSnapshot | null {
  if (!value || typeof value !== "object") return null;
  const record = value as Record<string, unknown>;
  const rawBadges =
    record.badges && typeof record.badges === "object"
      ? (record.badges as Record<string, unknown>)
      : null;
  if (!rawBadges) return null;

  const badges: NavBadges = {
    queue: asCount(rawBadges.queue),
    pii: asCount(rawBadges.pii),
    flags: asCount(rawBadges.flags),
    appeals: asCount(rawBadges.appeals),
  };
  // A payload where every count is unreadable is a failure, not "all clear".
  if (Object.values(badges).every((count) => count === null)) return null;

  return {
    badges,
    total: asCount(record.total),
    generatedAt:
      typeof record.generatedAt === "string" ? record.generatedAt : null,
  };
}

/**
 * How many genuinely new reports arrived between two snapshots.
 * Unknown baseline (first load after a failed seed) or a shrinking total
 * (report removed / scope changed) is **not** a new-report event — staff
 * must never get a toast for work that was already there.
 */
export function countNewReports(
  previousTotal: number | null,
  nextTotal: number | null,
): number {
  if (previousTotal === null || nextTotal === null) return 0;
  return Math.max(0, nextTotal - previousTotal);
}

/** Delay before the next poll given the consecutive-failure count. */
export function nextPollDelay(consecutiveFailures: number): number {
  if (consecutiveFailures <= 0) return POLL_INTERVAL_MS;
  return Math.min(
    POLL_INTERVAL_MS * 2 ** consecutiveFailures,
    POLL_MAX_DELAY_MS,
  );
}
