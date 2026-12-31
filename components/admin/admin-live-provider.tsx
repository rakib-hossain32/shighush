"use client";

import {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { usePathname, useRouter } from "next/navigation";
import { toast } from "sonner";

import { QUEUE_HREF, type NavBadges } from "@/components/admin/nav";
import {
  countNewReports,
  nextPollDelay,
  parseLiveBadgePayload,
  POLL_TIMEOUT_MS,
} from "@/components/admin/live-badges";
import { formatBnNumber } from "@/lib/format";

/**
 * Keeps the dashboard shell live without a manual refresh.
 *
 * Polls `/api/admin/live-badges` every 30s (see `live-badges.ts` for why
 * polling, and why new reports are detected from the scoped total):
 *
 * - **Visibility pause** — a hidden tab does not poll at all; returning
 *   to the tab polls immediately, so staff who left the dashboard open
 *   overnight see current badges and one summary toast, not a backlog
 *   of stale ones. `online` also polls immediately.
 * - **No overlap** — a `setTimeout` chain, not `setInterval`; the next
 *   poll is scheduled only after the previous settles, with a 10s abort.
 * - **Honest failure** — a failed poll keeps the last true badges (never
 *   zeroes them into a fake "queue clear"), flips the shell indicator to
 *   "stale", and backs off 30s → 60s → 120s. A 401 stops polling for
 *   good and says so once; the session is gone and pretending otherwise
 *   would be the dishonest option.
 * - **New report** — badge counts update in place, a toast names how
 *   many arrived with a jump-to-queue action, and if staff are already
 *   on the overview or the reports list those server components refresh
 *   in place (URL filters and client state survive `router.refresh()`).
 *   Detail/form pages are never refreshed under someone mid-decision.
 */

export type AdminLiveStatus = "live" | "stale" | "expired";

type AdminLiveState = {
  badges: NavBadges;
  status: AdminLiveStatus;
  /** Last successful poll (or the server seed time); null if never. */
  lastUpdatedAt: Date | null;
};

const AdminLiveContext = createContext<AdminLiveState | null>(null);

export function useAdminLive(): AdminLiveState {
  return (
    useContext(AdminLiveContext) ?? {
      badges: {},
      status: "stale",
      lastUpdatedAt: null,
    }
  );
}

/** Pages whose server data may refresh in place on a new report. */
const AUTO_REFRESH_PATHS = new Set(["/admin", "/admin/reports"]);

export function AdminLiveProvider({
  initialBadges,
  initialTotal,
  children,
}: {
  initialBadges: NavBadges;
  /** Scoped total at seed time; null when the seed fetch failed. */
  initialTotal: number | null;
  children: ReactNode;
}) {
  const router = useRouter();
  const pathname = usePathname();

  const [state, setState] = useState<AdminLiveState>(() => ({
    badges: initialBadges,
    // A failed seed (all badges null) starts stale, not falsely live.
    status:
      initialTotal === null &&
      Object.values(initialBadges).every((count) => count == null)
        ? "stale"
        : "live",
    // Seed time. Rendered only into `title` attributes, which carry
    // suppressHydrationWarning (server/client clocks differ by seconds).
    lastUpdatedAt: initialTotal === null ? null : new Date(),
  }));

  // Refs the poll loop reads without re-subscribing every render.
  const totalRef = useRef<number | null>(initialTotal);
  const pathnameRef = useRef(pathname);
  const routerRef = useRef(router);
  useEffect(() => {
    pathnameRef.current = pathname;
    routerRef.current = router;
  }, [pathname, router]);

  useEffect(() => {
    let cancelled = false;
    let timer: ReturnType<typeof setTimeout> | undefined;
    let controller: AbortController | undefined;
    let failures = 0;
    let stopped = false;
    let lastPollAt = 0;

    const schedule = (delay: number) => {
      if (cancelled || stopped) return;
      clearTimeout(timer);
      timer = setTimeout(() => void poll(), delay);
    };

    const poll = async () => {
      if (cancelled || stopped) return;
      // Hidden tab: don't spend requests nobody can see. The
      // visibilitychange handler polls the moment it is visible again.
      if (document.visibilityState !== "visible") {
        schedule(nextPollDelay(failures));
        return;
      }
      lastPollAt = Date.now();
      controller = new AbortController();
      const abortTimer = setTimeout(
        () => controller?.abort(),
        POLL_TIMEOUT_MS,
      );

      try {
        const response = await fetch("/api/admin/live-badges", {
          cache: "no-store",
          signal: controller.signal,
        });

        if (response.status === 401 || response.status === 403) {
          stopped = true;
          if (!cancelled) {
            setState((prev) => ({ ...prev, status: "expired" }));
            toast.error("সেশন শেষ হয়ে গেছে", {
              id: "admin-live-expired",
              description:
                "লাইভ হালনাগাদ বন্ধ আছে। কাজ চালিয়ে যেতে আবার লগইন করুন।",
              action: {
                label: "লগইন করুন",
                onClick: () => routerRef.current.push("/admin/login"),
              },
            });
          }
          return;
        }
        if (!response.ok) throw new Error(`HTTP ${response.status}`);

        const snapshot = parseLiveBadgePayload(await response.json());
        if (!snapshot) throw new Error("Malformed live-badge payload");
        if (cancelled) return;

        failures = 0;
        const arrived = countNewReports(totalRef.current, snapshot.total);
        if (snapshot.total !== null) totalRef.current = snapshot.total;

        setState({
          badges: snapshot.badges,
          status: "live",
          lastUpdatedAt: new Date(),
        });

        if (arrived > 0) {
          toast.success("নতুন রিপোর্ট এসেছে", {
            id: "admin-new-report",
            description: `${formatBnNumber(arrived)}টি নতুন নথি রিভিউ কিউতে যোগ হয়েছে।`,
            action: {
              label: "কিউ দেখুন",
              onClick: () => routerRef.current.push(QUEUE_HREF),
            },
          });
          if (AUTO_REFRESH_PATHS.has(pathnameRef.current)) {
            routerRef.current.refresh();
          }
        }
        schedule(nextPollDelay(0));
      } catch {
        if (cancelled) return;
        failures += 1;
        // Keep the last true badges; only the freshness claim changes.
        setState((prev) =>
          prev.status === "expired" ? prev : { ...prev, status: "stale" },
        );
        schedule(nextPollDelay(failures));
      } finally {
        clearTimeout(abortTimer);
      }
    };

    const pollNow = () => {
      // Returning to the tab / reconnecting: refresh right away, but
      // don't stampede if a poll just ran (focus + visibility together).
      if (Date.now() - lastPollAt < 5_000) return;
      clearTimeout(timer);
      void poll();
    };
    const onVisibility = () => {
      if (document.visibilityState === "visible") pollNow();
    };

    schedule(nextPollDelay(0));
    document.addEventListener("visibilitychange", onVisibility);
    window.addEventListener("online", pollNow);
    window.addEventListener("focus", pollNow);

    return () => {
      cancelled = true;
      clearTimeout(timer);
      controller?.abort();
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("online", pollNow);
      window.removeEventListener("focus", pollNow);
    };
  }, []);

  return (
    <AdminLiveContext.Provider value={state}>
      {children}
    </AdminLiveContext.Provider>
  );
}
