import type { MetadataRoute } from "next";

import { ROBOTS_DISALLOW_PATHS, absoluteUrl } from "@/lib/seo";

/**
 * Crawler policy.
 *
 * The disallow list (in `lib/seo.ts`, shared with the sitemap's indexable
 * list) is not cosmetic: `/admin` is the staff dashboard, `/track`,
 * `/report/new` and `/appeal` are reporter-facing surfaces whose URLs should
 * never turn up in a search result next to someone's name, and `/people`
 * (including `/people/[slug]`) keeps names from reports out of search
 * indexes even though the directory is public to browse. These paths are
 * also `index: false` in their page metadata and absent from the sitemap.
 */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: [...ROBOTS_DISALLOW_PATHS],
    },
    sitemap: absoluteUrl("/sitemap.xml"),
  };
}
