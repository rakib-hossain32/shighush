import type { MetadataRoute } from "next";

import { getInstitutions, getReports } from "@/services";
import { INDEXABLE_STATIC_ROUTES, absoluteUrl } from "@/lib/seo";

/**
 * Only pages that are safe to index appear here (see `INDEXABLE_STATIC_ROUTES`
 * in `lib/seo.ts` for the list and the reasoning). `/map` and the other
 * indexable static pages are included; `/people` is not — the person
 * directory and person detail pages are `index: false` and disallowed in
 * `robots.ts`, so a sitemap entry would contradict both and put names from
 * reports into search indexes. `/report/new`, `/track`, `/appeal` and
 * `/admin` are excluded for the same consistency reason.
 */

function validDate(value: string | null | undefined, fallback: Date): Date {
  if (!value) return fallback;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? fallback : date;
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const lastModified = new Date();

  // The sitemap remains valid when the API is unavailable during a build.
  const [reportsResult, institutionsResult] = await Promise.allSettled([
    getReports({ limit: 100 }),
    getInstitutions({ limit: 100 }),
  ]);
  const reports =
    reportsResult.status === "fulfilled" &&
    Array.isArray(reportsResult.value.data)
      ? reportsResult.value.data
      : [];
  const institutions =
    institutionsResult.status === "fulfilled" &&
    Array.isArray(institutionsResult.value.data)
      ? institutionsResult.value.data
      : [];

  if (
    reportsResult.status === "rejected" ||
    institutionsResult.status === "rejected"
  ) {
    console.warn(
      "Sitemap generated without API-backed routes because the API is unavailable.",
    );
  }

  const seen = new Set<string>();
  const dynamicRoutes: MetadataRoute.Sitemap = [];
  const pushDynamic = (
    path: string,
    updatedAt: string | null | undefined,
  ) => {
    const url = absoluteUrl(path);
    if (seen.has(url)) return;
    seen.add(url);
    dynamicRoutes.push({
      url,
      lastModified: validDate(updatedAt, lastModified),
      changeFrequency: "weekly",
      priority: 0.7,
    });
  };

  for (const report of reports) {
    if (report.slug) {
      pushDynamic(
        `/reports/${encodeURIComponent(report.slug)}`,
        report.updatedAt,
      );
    }
  }
  for (const institution of institutions) {
    if (institution.slug) {
      pushDynamic(
        `/institutions/${encodeURIComponent(institution.slug)}`,
        institution.metrics?.lastUpdatedAt,
      );
    }
  }

  return [
    ...INDEXABLE_STATIC_ROUTES.map((route) => ({
      url: absoluteUrl(route.path),
      lastModified,
      changeFrequency: route.changeFrequency,
      priority: route.priority,
    })),
    ...dynamicRoutes,
  ];
}
