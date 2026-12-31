"use client";

import { Fragment } from "react";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { ExternalLinkIcon, SearchIcon } from "lucide-react";
import { Input } from "@/components/ui/input";

import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { CustomSidebarTrigger } from "@/components/custom-sidebar-trigger";
import { useAdminLive } from "@/components/admin/admin-live-provider";
import { AdminUserMenu } from "@/components/admin/admin-user-menu";
import { cn } from "@/lib/utils";
import { ThemeToggle } from "@/components/theme-toggle";
import { isNavItemActive, NAV_GROUPS } from "@/components/admin/nav";
import type { StaffUser } from "@/services/_shared/types";

/**
 * Breadcrumb is derived from the live URL.
 *
 * The previous header computed `navLinks.find(item => item.isActive)` at **module scope**,
 * so it evaluated once per process and the crumb read "Overview" on every page regardless
 * of the route.
 */
function useCrumbs() {
  const pathname = usePathname();
  const searchParams = useSearchParams();

  // Header search results: name the search, not a bare "ড্যাশবোর্ড".
  const searchTerm = searchParams.get("search")?.trim();
  if (pathname === "/admin/reports" && searchTerm) {
    return [
      { title: "ড্যাশবোর্ড", href: "/admin" },
      { title: "সব নথি", href: "/admin/reports?assignment=all" },
      { title: `নথি খোঁজা: ${searchTerm}` },
    ];
  }

  // Detail routes (e.g. /admin/reports/r-42) have no nav entry of their
  // own. The parent is the bare section list — for reports that is
  // "সব নথি" in full caller scope, never the queue preset (which would
  // silently change the working set on the way back). Checked before
  // the active item, whose fallback also lights up on detail routes.
  const segments = pathname.split("/").filter(Boolean);
  if (segments.length > 2) {
    const parentPath = `/${segments.slice(0, 2).join("/")}`;
    const parent = NAV_GROUPS.flatMap((group) => group.items).find(
      (item) => item.path === parentPath,
    );
    const parentHref =
      parentPath === "/admin/reports"
        ? "/admin/reports?assignment=all"
        : parent?.path;
    return [
      { title: "ড্যাশবোর্ড", href: "/admin" },
      ...(parent && parentHref
        ? [{ title: parent.title, href: parentHref }]
        : []),
      { title: "বিস্তারিত" },
    ];
  }

  const active = NAV_GROUPS.flatMap((group) => group.items).find((item) =>
    isNavItemActive(item, pathname, searchParams),
  );

  if (active) {
    return active.path.split("?")[0] === "/admin"
      ? [{ title: active.title }]
      : [{ title: "ড্যাশবোর্ড", href: "/admin" }, { title: active.title }];
  }

  return [{ title: "ড্যাশবোর্ড" }];
}

const LIVE_PILL = {
  live: { label: "লাইভ", dot: "animate-pulse bg-success motion-reduce:animate-none" },
  stale: { label: "হালনাগাদ ব্যর্থ", dot: "bg-warning" },
  expired: { label: "সেশন শেষ", dot: "bg-destructive" },
} as const;

/**
 * Freshness of the shell's live badges, visible even with the sidebar
 * collapsed/closed — stale or expired must never look live.
 */
function LiveIndicator() {
  const { status, lastUpdatedAt } = useAdminLive();
  const pill = LIVE_PILL[status];
  return (
    <span
      className="hidden items-center gap-1.5 border px-2 py-1 text-[11px] font-bold text-muted-foreground md:inline-flex"
      role="status"
      suppressHydrationWarning
      title={
        lastUpdatedAt
          ? `শেষ হালনাগাদ: ${lastUpdatedAt.toLocaleTimeString("bn-BD", { hour: "numeric", minute: "2-digit" })} · প্রতি ৩০ সেকেন্ডে নতুন রিপোর্ট দেখা হয়`
          : "এখনো হালনাগাদ হয়নি"
      }
    >
      <span aria-hidden="true" className={cn("size-2 shrink-0", pill.dot)} />
      {pill.label}
    </span>
  );
}

export function AdminHeader({ user }: { user: StaffUser }) {
  const crumbs = useCrumbs();

  return (
    <header className="sticky top-0 z-50 flex min-h-16 shrink-0 flex-wrap py-2 items-center justify-between gap-2 border-b bg-background px-4 md:px-6">
      <div className="flex min-w-0 items-center gap-3">
        <CustomSidebarTrigger />
        <Separator
          className="mr-2 h-4 data-[orientation=vertical]:self-center"
          orientation="vertical"
        />
        <Breadcrumb>
          <BreadcrumbList>
            {crumbs.map((crumb, index) => {
              const isLast = index === crumbs.length - 1;
              const href = "href" in crumb ? crumb.href : undefined;

              // Separator is a sibling `<li role="presentation">`, so it must not be
              // nested inside a BreadcrumbItem — that would produce `<li><li>`.
              return (
                <Fragment key={`${crumb.title}-${index}`}>
                  <BreadcrumbItem>
                    {isLast || !href ? (
                      <BreadcrumbPage className="truncate">{crumb.title}</BreadcrumbPage>
                    ) : (
                      <BreadcrumbLink render={<Link href={href} />}>
                        {crumb.title}
                      </BreadcrumbLink>
                    )}
                  </BreadcrumbItem>
                  {!isLast && <BreadcrumbSeparator />}
                </Fragment>
              );
            })}
          </BreadcrumbList>
        </Breadcrumb>
      </div>

      <div className="flex items-center gap-3">
        <LiveIndicator />
        {/* Jump-to-case: backend queue search matches Case ID/title/institution. */}
        <form action="/admin/reports" className="relative hidden sm:block" method="get" role="search">
          {/* assignment=all: search the caller's whole read scope, not
              only "mine" — a colleague's/unassigned case must not read
              as "doesn't exist". Backend scope still protects others. */}
          <input name="assignment" type="hidden" value="all" />
          <SearchIcon
            aria-hidden="true"
            className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground"
          />
          <Input
            aria-label="Case ID বা শিরোনাম দিয়ে নথি খুঁজুন"
            className="h-9 w-44 pl-8 lg:w-56"
            name="search"
            placeholder="Case ID / নথি খুঁজুন…"
            type="search"
          />
        </form>
        {/* Staff constantly need to check how a record actually looks in public. */}
        <Button
          aria-label="পাবলিক সাইট নতুন ট্যাবে খুলুন"
          nativeButton={false}
          render={<Link href="/" rel="noreferrer" target="_blank" />}
          size="icon-sm"
          variant="outline"
        >
          <ExternalLinkIcon />
        </Button>

        <Separator
          className="h-4 data-[orientation=vertical]:self-center"
          orientation="vertical"
        />

        <ThemeToggle />
        <AdminUserMenu user={user} />
      </div>

      {/* Phone search: the desktop form is hidden below sm, and a Case
          ID given over the phone must be findable on the phone. */}
      <form
        action="/admin/reports"
        className="relative order-last w-full sm:hidden"
        method="get"
        role="search"
      >
        <input name="assignment" type="hidden" value="all" />
        <SearchIcon
          aria-hidden="true"
          className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground"
        />
        <Input
          aria-label="Case ID বা শিরোনাম দিয়ে নথি খুঁজুন"
          className="h-9 w-full pl-8"
          name="search"
          placeholder="Case ID / নথি খুঁজুন…"
          type="search"
        />
      </form>
    </header>
  );
}
