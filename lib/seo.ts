import type { Metadata } from "next";

export const SITE_NAME = "শিঘুষ";
export const SITE_TAGLINE = "শিবচরের নাগরিক নথি";
export const SITE_TITLE = `${SITE_NAME} — ${SITE_TAGLINE}`;
export const SITE_DESCRIPTION =
  "শিবচরের জনসেবা, অনিয়ম ও জবাবদিহিতার প্রমাণভিত্তিক নাগরিক প্ল্যাটফর্ম।";

/**
 * Canonical origin. Set `NEXT_PUBLIC_SITE_URL` in production (see README /
 * `.env.example`); a missing or malformed value falls back to localhost
 * instead of crashing the build or emitting a broken canonical.
 */
function resolveSiteUrl(): URL {
  const raw = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (raw) {
    try {
      return new URL(raw);
    } catch {
      // Fall through to the local default below.
    }
  }
  return new URL("http://localhost:3000");
}

export const SITE_URL = resolveSiteUrl();

/** Absolute URL for a site path, with one canonical form (no trailing slash except root). */
export function absoluteUrl(path: string): string {
  const normalized = path.startsWith("/") ? path : `/${path}`;
  const trimmed =
    normalized.length > 1 ? normalized.replace(/\/+$/, "") : normalized;
  return new URL(trimmed, SITE_URL).toString();
}

/** Shared Open Graph image (`app/opengraph-image.tsx` renders it). */
export const OG_IMAGE = {
  path: "/opengraph-image",
  width: 1200,
  height: 630,
  alt: `${SITE_NAME} — ${SITE_TAGLINE} ও জবাবদিহিতা`,
} as const;

/**
 * Indexable static routes — the single source for `app/sitemap.ts`.
 * Every entry here is `index: true` (the `createPageMetadata` default) on
 * its page. Keep the two in sync when adding a public page.
 *
 * Deliberately absent: `/people` and `/people/[slug]`. The person directory
 * is public to browse, but both pages set `index: false` and `robots.ts`
 * disallows `/people` — names of people mentioned in reports stay out of
 * search indexes. Listing `/people` in the sitemap would contradict both.
 * The same applies to `/report/new`, `/track`, `/appeal` and `/admin`.
 */
export const INDEXABLE_STATIC_ROUTES = [
  { path: "/", changeFrequency: "weekly", priority: 1 },
  { path: "/reports", changeFrequency: "daily", priority: 0.9 },
  { path: "/institutions", changeFrequency: "weekly", priority: 0.8 },
  { path: "/map", changeFrequency: "weekly", priority: 0.8 },
  { path: "/statistics", changeFrequency: "weekly", priority: 0.8 },
  { path: "/methodology", changeFrequency: "monthly", priority: 0.6 },
  { path: "/safety", changeFrequency: "monthly", priority: 0.6 },
] as const;

/**
 * Crawler disallow list — the single source for `app/robots.ts`.
 * Prefix matching covers sub-paths (`/people` also covers `/people/[slug]`,
 * `/track` covers `/track/[caseId]`, `/admin` covers the whole dashboard).
 */
export const ROBOTS_DISALLOW_PATHS = [
  "/api/",
  "/admin",
  "/track",
  "/report/new",
  "/appeal",
  "/people",
] as const;

type PageMetadataOptions = {
  title: string;
  description: string;
  path?: string;
  index?: boolean;
};

export function createPageMetadata({
  title,
  description,
  path,
  index = true,
}: PageMetadataOptions): Metadata {
  const canonical = path ? absoluteUrl(path) : undefined;
  // The root layout's title template appends `| শিঘুষ`; mirror that exactly
  // for OG/Twitter, without doubling the suffix if a title already has it.
  const fullTitle =
    title === SITE_NAME || title.endsWith(`| ${SITE_NAME}`)
      ? title
      : `${title} | ${SITE_NAME}`;
  const ogImageUrl = absoluteUrl(OG_IMAGE.path);
  return {
    title,
    description,
    alternates: canonical ? { canonical } : undefined,
    robots: index
      ? { index: true, follow: true }
      : { index: false, follow: false, nocache: true },
    openGraph: {
      type: "website",
      locale: "bn_BD",
      siteName: SITE_NAME,
      title: fullTitle,
      description,
      url: canonical,
      images: [
        {
          url: ogImageUrl,
          width: OG_IMAGE.width,
          height: OG_IMAGE.height,
          alt: OG_IMAGE.alt,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: fullTitle,
      description,
      images: [ogImageUrl],
    },
  };
}
