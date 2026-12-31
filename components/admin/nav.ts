import type { Capability } from "@/lib/auth/permissions";

/**
 * The dashboard navigation tree.
 *
 * Items declare a **capability**, not a role. That is the whole point: adding a role, or
 * moving `report:remove` from Admin to Moderator, is a one-line change in
 * `lib/auth/permissions.ts` and this file needs no edit. The previous version listed
 * `roles: ["Admin"]` inline, which meant the same policy was written down in two places.
 *
 * The layout gates by the same `capabilityForPath` table, so the sidebar can never show a
 * link that the layout will then refuse — the old failure mode where seven sidebar links
 * pointed at routes that did not exist.
 *
 * Icons are named here rather than imported, so this stays a plain data module usable from
 * a Server Component; `admin-sidebar.tsx` maps names to components.
 */

export type NavIcon =
  | "overview"
  | "queue"
  | "pending"
  | "published"
  | "flags"
  | "appeals"
  | "institutions"
  | "people"
  | "users"
  | "audit"
  | "settings"
  | "help"
  | "policy";

export type NavItem = {
  title: string;
  path: string;
  icon: NavIcon;
  /** One-line Bengali explanation; tooltip + screen-reader context. */
  description?: string;
  /** Omit for items every signed-in staff member may see. */
  capability?: Capability;
  /** Shown as a count chip; resolved by the shell, not hardcoded. */
  badgeKey?: "queue" | "flags" | "appeals" | "pii";
  /** `alert` = privacy/safety work that must not blend into routine counts. */
  badgeTone?: "default" | "alert";
  /** Match this path exactly instead of by prefix (for index routes). */
  exact?: boolean;
};

export type NavGroup = {
  label?: string;
  items: NavItem[];
};

/**
 * Canonical queue/PII destinations — badge counts must land on exactly
 * the set they count.
 *
 * Queue badge = backend queue statuses (received, submitted, needs_info,
 * under_review, awaiting_redaction) in the caller's scope. The list
 * endpoint expands `submitted`→+received and `under_review`→
 * +awaiting_redaction, so these three statuses name the same five;
 * `assignment=all` stops the reports page defaulting Moderators to
 * "mine" (which hid the unassigned work the badge counts) while the
 * backend read-scope still protects other moderators' reports.
 */
export const QUEUE_HREF =
  "/admin/reports?status=submitted,under_review,needs_info&assignment=all";

/** PII badge = PII findings within the queue statuses, caller scope. */
export const PII_HREF =
  "/admin/reports?flaggedOnly=1&status=submitted,under_review,needs_info&assignment=all";

/**
 * Order follows the work, top to bottom: see the whole picture
 * (সারসংক্ষেপ), work the report queue, answer citizen signals (আপিল
 * before ফ্ল্যাগ — an appeal is a person waiting on a decision, a flag is
 * a signal about a record), maintain the registries those reports point
 * at, then administer people and the audit trail.
 */
export const NAV_GROUPS: NavGroup[] = [
  {
    label: "সংক্ষেপ",
    items: [
      {
        title: "সারসংক্ষেপ",
        path: "/admin",
        icon: "overview",
        description: "কিউ, সংকেত ও আজকের চিত্র এক নজরে",
        exact: true,
      },
    ],
  },
  {
    label: "রিপোর্ট মডারেশন",
    items: [
      {
        title: "রিভিউ কিউ",
        path: QUEUE_HREF,
        icon: "queue",
        description: "সিদ্ধান্তের অপেক্ষায় থাকা নথি",
        capability: "report:review",
        badgeKey: "queue",
      },
      {
        title: "সব নথি",
        path: "/admin/reports",
        icon: "published",
        description: "সব অবস্থার নথি খুঁজুন ও দেখুন",
        capability: "report:review",
        exact: true,
      },
      {
        title: "গোপনীয়তা সতর্কতা",
        path: PII_HREF,
        icon: "pending",
        description: "ব্যক্তিগত তথ্য থাকতে পারে এমন নথি",
        capability: "report:review",
        badgeKey: "pii",
        badgeTone: "alert",
      },
    ],
  },
  {
    label: "নাগরিক সংকেত",
    items: [
      {
        title: "আপিল",
        path: "/admin/appeals",
        icon: "appeals",
        description: "সিদ্ধান্ত পুনর্বিবেচনার আবেদন",
        capability: "appeal:handle",
        badgeKey: "appeals",
      },
      {
        title: "ফ্ল্যাগ",
        path: "/admin/flags?status=open",
        icon: "flags",
        description: "নাগরিকদের জানানো সমস্যা ও সংশোধন",
        capability: "flag:handle",
        badgeKey: "flags",
      },
    ],
  },
  {
    label: "রেজিস্ট্রি",
    items: [
      {
        title: "প্রতিষ্ঠান",
        path: "/admin/institutions",
        icon: "institutions",
        description: "প্রতিষ্ঠানের ক্যানোনিকাল রেকর্ড",
        capability: "institution:read",
      },
      {
        title: "ব্যক্তি-রেকর্ড",
        path: "/admin/people",
        icon: "people",
        description: "ব্যক্তির রেকর্ড ও প্রকাশের স্তর",
        capability: "person:read",
      },
    ],
  },
  {
    label: "প্রশাসন",
    items: [
      {
        title: "ব্যবহারকারী",
        path: "/admin/users",
        icon: "users",
        description: "স্টাফ অ্যাকাউন্ট ও ভূমিকা",
        capability: "user:read",
      },
      {
        title: "অডিট লগ",
        path: "/admin/audit-logs",
        icon: "audit",
        description: "কে, কখন, কী সিদ্ধান্ত নিয়েছেন",
        capability: "audit:read",
      },
    ],
  },
];

export const FOOTER_NAV: NavItem[] = [
  { title: "মডারেশন নীতি", path: "/methodology", icon: "policy" },
  { title: "নিরাপত্তা নির্দেশিকা", path: "/safety", icon: "help" },
];

/** Counts resolved server-side and passed to the sidebar. */
/** Badge count; `null` means the count fetch failed (unknown — never render as 0/clear). */
export type NavBadges = Partial<
  Record<NonNullable<NavItem["badgeKey"]>, number | null>
>;

/**
 * Whether a nav item should be highlighted for the current URL.
 *
 * Items carry query strings (`?status=…`), so comparison is on pathname plus the query
 * keys the item actually specifies — otherwise "রিভিউ কিউ" and "সব নথি" would both light
 * up on `/admin/reports`.
 */
/** Query keys that may ride along without changing which preset is active. */
const NAV_NEUTRAL_PARAMS = new Set(["page", "limit", "sort", "notice"]);

function queryMatchesPreset(
  presetQuery: string,
  searchParams: URLSearchParams,
): boolean {
  const expected = new URLSearchParams(presetQuery);
  for (const [key, value] of expected) {
    if (searchParams.get(key) !== value) return false;
  }
  // A competing filter (flaggedOnly on the queue preset, a search term,
  // another status…) means this preset is not the current view.
  for (const key of searchParams.keys()) {
    if (!expected.has(key) && !NAV_NEUTRAL_PARAMS.has(key)) return false;
  }
  return true;
}

export function isNavItemActive(
  item: NavItem,
  pathname: string,
  searchParams: URLSearchParams,
): boolean {
  const [itemPath, itemQuery] = item.path.split("?");

  if (itemQuery) {
    if (pathname !== itemPath) return false;
    if (queryMatchesPreset(itemQuery, searchParams)) return true;
    // Flags has a single nav entry; other status filters are still the
    // flags section (the badge link lands on ?status=open).
    return itemPath === "/admin/flags";
  }

  if (item.exact) {
    if (pathname !== itemPath) {
      // Report detail / search results / non-preset filters have no nav
      // entry of their own; "সব নথি" stays lit so staff keep their
      // bearings instead of the sidebar going dark where they work.
      return (
        itemPath === "/admin/reports" &&
        pathname.startsWith("/admin/reports/")
      );
    }
    if (itemPath !== "/admin/reports") return searchParams.size === 0;
    // Bare reports list: active unless a preset (queue/PII) matches.
    const queueQuery = QUEUE_HREF.split("?")[1];
    const piiQuery = PII_HREF.split("?")[1];
    return (
      !queryMatchesPreset(queueQuery, searchParams) &&
      !queryMatchesPreset(piiQuery, searchParams)
    );
  }

  return pathname === itemPath || pathname.startsWith(`${itemPath}/`);
}
