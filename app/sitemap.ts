import type { MetadataRoute } from "next";

import { getInstitutions, getReports } from "@/services";
import { SITE_URL } from "@/lib/seo";

/**
 * Only pages that are safe to index appear here. `/report/new`, `/track`, `/appeal`,
 * `/people` and `/admin` are all `index: false` in their metadata and are additionally
 * disallowed in `robots.ts` — a sitemap entry would contradict both.
 */
const staticRoutes = [
  "/",
  "/reports",
  "/institutions",
  "/map",
  "/statistics",
  "/methodology",
  "/safety",
];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const lastModified = new Date();
  const url = (path: string) => new URL(path, SITE_URL).toString();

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

  return [
    ...staticRoutes.map((path) => ({
      url: url(path),
      lastModified,
      changeFrequency: "weekly" as const,
      priority: path === "/" ? 1 : 0.8,
    })),
    ...reports
      .filter((report) => report.slug)
      .map((report) => ({
        url: url(`/reports/${encodeURIComponent(report.slug)}`),
        lastModified: report.updatedAt
          ? new Date(report.updatedAt)
          : lastModified,
        changeFrequency: "weekly" as const,
        priority: 0.7,
      })),
    ...institutions
      .filter((institution) => institution.slug)
      .map((institution) => ({
        url: url(`/institutions/${encodeURIComponent(institution.slug)}`),
        lastModified: institution.metrics?.lastUpdatedAt
          ? new Date(institution.metrics.lastUpdatedAt)
          : lastModified,
        changeFrequency: "weekly" as const,
        priority: 0.7,
      })),
  ];
}
