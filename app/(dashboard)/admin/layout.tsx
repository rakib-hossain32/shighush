import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import { AdminHeader } from "@/components/admin/admin-header";
import { AdminSidebar } from "@/components/admin/admin-sidebar";
import type { NavBadges } from "@/components/admin/nav";
import { getCurrentUser, requireSession } from "@/lib/auth/dal";
import { getDashboardStats, getAppeals, getFlags } from "@/services";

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
  const user = await getCurrentUser();

  // Badge counts are resolved here, once, and passed down — the sidebar stays a pure
  // presentation component and cannot start fetching on the client.
  // A failing badge call must never take the whole dashboard down, but it
  // must not read as "queue clear" either: failures degrade to `null`
  // (sidebar renders "—"), never to a fabricated 0.
  const [statsResult, appealsResult, flagsResult] = await Promise.allSettled([
    getDashboardStats(),
    getAppeals({ status: ["received", "in_review"], limit: 1 }),
    getFlags({ status: "open", limit: 1 }),
  ]);

  const badges: NavBadges = {
    queue:
      statsResult.status === "fulfilled"
        ? (statsResult.value.data.metrics.find((metric) => metric.key === "queue")
            ?.value ?? null)
        : null,
    // Backend caps the PII alert list (limit 10), so this is a floor, not
    // a total — the overview card labels it "অন্তত" when the cap is hit.
    pii:
      statsResult.status === "fulfilled"
        ? statsResult.value.data.piiAlerts.length
        : null,
    flags:
      flagsResult.status === "fulfilled"
        ? (flagsResult.value.meta?.total ?? flagsResult.value.data.length)
        : null,
    appeals:
      appealsResult.status === "fulfilled"
        ? (appealsResult.value.meta?.total ?? appealsResult.value.data.length)
        : null,
  };

  return (
    <SidebarProvider className="relative h-svh">
      <AdminSidebar badges={badges} role={session.role} />
      {/* SidebarInset renders the `<main>` landmark, so pages must not add another. */}
      <SidebarInset className="md:peer-data-[variant=inset]:ml-0">
        {user && <AdminHeader user={user} />}
        <div className="flex flex-1 flex-col gap-6 overflow-y-auto p-4 md:p-6">
          {children}
        </div>
      </SidebarInset>
    </SidebarProvider>
  );
}
