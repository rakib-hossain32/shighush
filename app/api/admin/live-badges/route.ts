import { getSession } from "@/lib/auth/dal";
import { can } from "@/lib/auth/permissions";
import { getDashboardStats } from "@/services";

/**
 * Live badge counts for the admin shell's 30s poll.
 *
 * The browser cannot call the backend with the httpOnly session cookie,
 * so this same-site route is the seam — the same pattern as the evidence
 * download proxy. It re-verifies the session on every poll (a revoked or
 * expired session gets a 401 and the client stops polling instead of
 * painting stale badges as live), then returns the backend's true
 * counts from `admin/stats`: the exact numbers the layout seeds the
 * sidebar with, so polling can never make a badge disagree with the
 * list it opens. `total` rides along because the client detects a new
 * report from the scoped total growing (see `live-badges.ts`).
 *
 * Failure is honest: a backend error is a 502, never a zeroed payload
 * that would read as "queue clear".
 */
export const dynamic = "force-dynamic";

const NO_STORE = { "Cache-Control": "no-store" } as const;

export async function GET() {
  const session = await getSession();
  if (!session) {
    return Response.json(
      { error: "সেশন শেষ হয়ে গেছে। আবার লগইন করুন।" },
      { status: 401, headers: NO_STORE },
    );
  }
  if (!can(session.role, "stats:read")) {
    return Response.json(
      { error: "এই তথ্য দেখার অনুমতি নেই।" },
      { status: 403, headers: NO_STORE },
    );
  }

  try {
    const { data } = await getDashboardStats();
    const { counts } = data;
    return Response.json(
      {
        badges: {
          queue: counts.queue,
          pii: counts.piiCount,
          flags: counts.flagsOpen,
          appeals: counts.appealsPending,
        },
        total: counts.total,
        generatedAt: data.generatedAt ?? null,
      },
      { headers: NO_STORE },
    );
  } catch {
    return Response.json(
      { error: "হালনাগাদ সংখ্যা আনা যায়নি।" },
      { status: 502, headers: NO_STORE },
    );
  }
}
