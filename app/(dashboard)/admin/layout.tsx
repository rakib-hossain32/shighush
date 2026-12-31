import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import { AdminHeader } from "@/components/admin/admin-header";
import { AdminLiveProvider } from "@/components/admin/admin-live-provider";
import { AdminSidebar } from "@/components/admin/admin-sidebar";
import type { NavBadges } from "@/components/admin/nav";
import { getCurrentUser, requireSession } from "@/lib/auth/dal";
import { getDashboardStats } from "@/services";

/**
 * The authorization boundary for the whole dashboard.
 *
 * `requireSession()` runs on the server before any child renders, so hitting `/admin`
 * directly with no cookie redirects to login — the previous version had no check at all
 * and served the dashboard to anyone who typed the URL.
 *
 * `proxy.ts` also redirects unauthenticated requests, but that is an optimistic
 * pre-filter, not the guarantee. This is the guarantee. Per-route capability checks live
 * in each page via `guard()`.
 *
 * Note the login page is NOT under this layout — it sits in the `(auth)` route group,
 * otherwise the redirect here would bounce against it forever.
 */
export default async function DashboardLayout({ children }: LayoutProps<"/admin">) {
  const session = await requireSession();
  // Database role (and revoked-session redirect) — a promotion/demotion
  // reaches the shell now, not at token expiry.
  const user = await getCurrentUser();
  const role = user?.role ?? session.role;

  // Badge counts are seeded here, server-side, then kept live by
  // AdminLiveProvider's 30s poll of /api/admin/live-badges (same counts,
  // session re-checked per poll) — a new report updates the badges and
  // toasts without a manual refresh. The sidebar only renders.
  // One stats call carries every badge as a true count (`counts.*`,
  // same scoping as the destination lists); the PII badge is the exact
  // `piiCount`, never the capped alert-list length.
  // A failing badge call must never take the whole dashboard down, but it
  // must not read as "queue clear" either: failures degrade to `null`
  // (sidebar renders "—"), never to a fabricated 0. The scoped `total`
  // seeds new-report detection; null means the first successful poll
  // sets the baseline silently instead of toasting old work.
  const counts = await getDashboardStats()
    .then((result) => result.data.counts)
    .catch(() => null);
  const badges: NavBadges = {
    queue: counts ? counts.queue : null,
    pii: counts ? counts.piiCount : null,
    // Open flags only — the nav destination is ?status=open, so the
    // badge and the list it opens count the same set.
    flags: counts ? counts.flagsOpen : null,
    appeals: counts ? counts.appealsPending : null,
  };

  return (
    <AdminLiveProvider
      initialBadges={badges}
      initialTotal={counts ? counts.total : null}
    >
      <SidebarProvider className="relative h-svh">
        <AdminSidebar role={role} />
        {/* SidebarInset renders the `<main>` landmark, so pages must not add another. */}
        <SidebarInset className="md:peer-data-[variant=inset]:ml-0">
          {user && <AdminHeader user={user} />}
          <div className="flex flex-1 flex-col gap-6 overflow-y-auto p-4 md:p-6">
            {children}
          </div>
        </SidebarInset>
      </SidebarProvider>
    </AdminLiveProvider>
  );
}
