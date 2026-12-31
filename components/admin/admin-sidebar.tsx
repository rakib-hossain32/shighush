"use client";

import { useEffect } from "react";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import {
  BuildingIcon,
  ContactRoundIcon,
  ExternalLinkIcon,
  FileCheck2Icon,
  FileTextIcon,
  GavelIcon,
  HelpCircleIcon,
  InboxIcon,
  LayoutGridIcon,
  ScrollTextIcon,
  SettingsIcon,
  ShieldAlertIcon,
  TriangleAlertIcon,
  UsersIcon,
} from "lucide-react";

import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuBadge,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarSeparator,
  useSidebar,
} from "@/components/ui/sidebar";
import { useAdminLive } from "@/components/admin/admin-live-provider";
import {
  FOOTER_NAV,
  isNavItemActive,
  NAV_GROUPS,
  type NavIcon,
} from "@/components/admin/nav";
import { can, type Capability } from "@/lib/auth/permissions";
import { USER_ROLE_META, type UserRole } from "@/lib/domain/enums";
import { formatBnNumber } from "@/lib/format";
import { cn } from "@/lib/utils";

const ICONS: Record<NavIcon, typeof LayoutGridIcon> = {
  overview: LayoutGridIcon,
  queue: InboxIcon,
  pending: TriangleAlertIcon,
  published: FileCheck2Icon,
  flags: ShieldAlertIcon,
  appeals: GavelIcon,
  institutions: BuildingIcon,
  people: ContactRoundIcon,
  users: UsersIcon,
  audit: ScrollTextIcon,
  settings: SettingsIcon,
  help: HelpCircleIcon,
  policy: FileTextIcon,
};

/**
 * The shighush speech-bubble mark (same paths as `BrandLogo`/favicon),
 * recoloured for the ink sidebar: paper bubble, ink dossier lines,
 * vermillion spine.
 *
 * Sizing is explicit because the old header was cut off: a two-line
 * wordmark inside the default `h-8` menu button (which also forces
 * `[&_svg]:size-4` and `overflow-hidden`) clipped both lines. The
 * button is now `size="lg"` (h-12), the mark overrides the forced icon
 * size, and both shrink/hide cleanly in icon-collapsed mode instead of
 * being cropped by it.
 */
function SidebarBrandMark() {
  return (
    <svg
      aria-hidden="true"
      className="h-9! w-auto! shrink-0 group-data-[collapsible=icon]:h-6!"
      viewBox="0 0 40 44"
    >
      <path
        d="M3 3h27v28H18L7 41V31H3V3Z"
        fill="var(--sidebar-foreground)"
      />
      <path d="M11 11h12v3H11zm0 7h9v3h-9z" fill="var(--sidebar)" />
      <path d="M30 3h7v20h-7z" fill="var(--sidebar-primary)" />
    </svg>
  );
}

const LIVE_LABEL = {
  live: "লাইভ হালনাগাদ চালু",
  stale: "হালনাগাদ ব্যর্থ — আবার চেষ্টা হবে",
  expired: "সেশন শেষ — লাইভ বন্ধ",
} as const;

/**
 * Role arrives as a prop from the server-verified session, not from `localStorage`.
 *
 * The old version read the role in a `useEffect`, which meant (a) the first paint always
 * showed the Moderator nav and then flickered, and (b) editing one localStorage key
 * revealed the Admin nav. Filtering now happens against the same capability matrix the
 * layout enforces, so the sidebar is a projection of real permissions.
 *
 * Badge counts come from `AdminLiveProvider`: seeded server-side by the
 * layout, then kept current by its 30s poll — this component only renders.
 */
export function AdminSidebar({ role }: { role: UserRole }) {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const { setOpenMobile } = useSidebar();
  const { badges, status, lastUpdatedAt } = useAdminLive();

  // The layout persists across client navigation, so without this the
  // mobile sheet stays open over the page the tap just loaded.
  useEffect(() => {
    setOpenMobile(false);
  }, [pathname, searchParams, setOpenMobile]);

  const visible = (capability?: Capability) =>
    !capability || can(role, capability);

  const groups = NAV_GROUPS.map((group) => ({
    ...group,
    items: group.items.filter((item) => visible(item.capability)),
  })).filter((group) => group.items.length > 0);

  return (
    <Sidebar collapsible="icon" variant="inset">
      <SidebarHeader className="border-b border-sidebar-border">
        <SidebarMenuButton
          className="gap-2.5 hover:bg-sidebar-foreground/10 hover:text-sidebar-foreground"
          render={<Link href="/admin" />}
          size="lg"
          tooltip="শিঘুষ ড্যাশবোর্ড"
        >
          <SidebarBrandMark />
          <span className="flex min-w-0 flex-col group-data-[collapsible=icon]:hidden">
            <span className="truncate text-lg leading-none font-extrabold tracking-tight">
              শিঘুষ<span className="text-sidebar-primary">.</span>
            </span>
            <span className="mt-1 truncate text-[11px] leading-tight font-medium text-sidebar-foreground/60">
              {USER_ROLE_META[role].label} প্যানেল · নাগরিক নথি
            </span>
          </span>
        </SidebarMenuButton>
      </SidebarHeader>

      <SidebarContent className="py-1">
        {groups.map((group, groupIndex) => (
          <SidebarGroup
            className="py-1.5"
            key={group.label ?? `group-${groupIndex}`}
          >
            {group.label && (
              <SidebarGroupLabel className="text-[11px] font-bold tracking-[0.14em] text-sidebar-foreground/55">
                {group.label}
              </SidebarGroupLabel>
            )}
            <SidebarMenu className="gap-0.5">
              {group.items.map((item) => {
                const Icon = ICONS[item.icon];
                const count = item.badgeKey
                  ? badges[item.badgeKey]
                  : undefined;
                const hasBadge =
                  count === null || (count !== undefined && count > 0);
                const isActive = isNavItemActive(
                  item,
                  pathname,
                  searchParams,
                );

                return (
                  <SidebarMenuItem key={item.path}>
                    <SidebarMenuButton
                      aria-current={isActive ? "page" : undefined}
                      className={cn(
                        "relative h-9 before:absolute before:inset-y-0 before:left-0 before:w-[3px] before:bg-sidebar-primary before:opacity-0 data-active:before:opacity-100",
                        hasBadge && "pr-11",
                      )}
                      isActive={isActive}
                      render={<Link href={item.path} />}
                      tooltip={
                        item.description
                          ? `${item.title} — ${item.description}`
                          : item.title
                      }
                    >
                      <Icon />
                      <span>{item.title}</span>
                    </SidebarMenuButton>
                    {count === null ? (
                      <SidebarMenuBadge
                        aria-label="সংখ্যা লোড হয়নি"
                        className="border border-sidebar-border font-bold text-sidebar-foreground/60"
                        title="সংখ্যা লোড হয়নি — backend থেকে উত্তর আসেনি"
                      >
                        —
                      </SidebarMenuBadge>
                    ) : (
                      count !== undefined &&
                      count > 0 && (
                        <SidebarMenuBadge
                          aria-label={`${item.title}: ${formatBnNumber(count)}টি অপেক্ষমাণ`}
                          className={cn(
                            "min-w-6 px-1.5 font-bold peer-data-active/menu-button:bg-sidebar-accent-foreground peer-data-active/menu-button:text-sidebar-accent",
                            item.badgeTone === "alert"
                              ? "bg-warning text-warning-foreground"
                              : "bg-sidebar-primary text-sidebar-primary-foreground",
                          )}
                        >
                          {formatBnNumber(count)}
                        </SidebarMenuBadge>
                      )
                    )}
                  </SidebarMenuItem>
                );
              })}
            </SidebarMenu>
          </SidebarGroup>
        ))}
      </SidebarContent>

      <SidebarFooter className="gap-1 border-t border-sidebar-border">
        {/* Honest freshness: staff can see whether the badges above are
            live, stale, or frozen by an expired session. */}
        <div
          className="flex items-center gap-2 px-2 py-1.5 text-[11px] font-medium text-sidebar-foreground/65"
          role="status"
          suppressHydrationWarning
          title={
            lastUpdatedAt
              ? `শেষ হালনাগাদ: ${lastUpdatedAt.toLocaleTimeString("bn-BD", { hour: "numeric", minute: "2-digit" })}`
              : "এখনো হালনাগাদ হয়নি"
          }
        >
          <span
            aria-hidden="true"
            className={cn(
              "size-2 shrink-0",
              status === "live" &&
                "animate-pulse bg-sidebar-accent motion-reduce:animate-none",
              status === "stale" && "bg-warning",
              status === "expired" && "bg-sidebar-primary",
            )}
          />
          <span className="truncate group-data-[collapsible=icon]:hidden">
            {LIVE_LABEL[status]}
          </span>
        </div>

        <SidebarSeparator className="mx-0" />

        <SidebarMenu>
          {FOOTER_NAV.filter((item) => visible(item.capability)).map(
            (item) => {
              const Icon = ICONS[item.icon];
              return (
                <SidebarMenuItem key={item.path}>
                  <SidebarMenuButton
                    className="text-sidebar-foreground/70"
                    render={
                      <Link href={item.path} rel="noreferrer" target="_blank" />
                    }
                    size="sm"
                    tooltip={`${item.title} (নতুন ট্যাবে)`}
                  >
                    <Icon />
                    <span>{item.title}</span>
                    <ExternalLinkIcon className="ml-auto size-3! opacity-60 group-data-[collapsible=icon]:hidden" />
                  </SidebarMenuButton>
                </SidebarMenuItem>
              );
            },
          )}
        </SidebarMenu>
      </SidebarFooter>
    </Sidebar>
  );
}
