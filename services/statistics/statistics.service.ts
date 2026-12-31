import "server-only";
import { apiRequest } from "@/services/_shared/server-api-client";
import {
  asArray,
  asRecord,
  parseDataRecord,
  pickString,
  toFiniteNumber,
  toNonNegativeInt,
} from "@/services/_shared/envelope";
import {
  REPORT_CATEGORIES,
  VERIFICATION_LEVELS,
  type ReportCategory,
  type VerificationLevel,
} from "@/lib/domain/enums";
import type { ApiSuccessResponse, Statistics } from "@/services/_shared/types";

export const STATISTICS_PERIODS = ["today", "7d", "30d", "year"] as const;
export type StatisticsPeriod = (typeof STATISTICS_PERIODS)[number];

export function isStatisticsPeriod(value: unknown): value is StatisticsPeriod {
  return (
    typeof value === "string" &&
    (STATISTICS_PERIODS as readonly string[]).includes(value)
  );
}

function pickCategory(value: unknown): ReportCategory {
  return typeof value === "string" &&
    (REPORT_CATEGORIES as readonly string[]).includes(value)
    ? (value as ReportCategory)
    : "other";
}

/**
 * Defensive statistics parsing. Every number is coerced to a finite,
 * non-negative value; malformed rows are dropped. For the public scope,
 * per-person aggregates (`byAccused`) are stripped even if the backend
 * sends them — public statistics are published aggregates only.
 */
function parseStatistics(payload: unknown, scope: "public" | "admin"): Statistics {
  const root = parseDataRecord(payload) ?? {};
  const totals = asRecord(root.totals) ?? {};

  const byCategory = asArray(root.byCategory)
    .map((entry) => {
      const item = asRecord(entry);
      return item
        ? { category: pickCategory(item.category), count: toNonNegativeInt(item.count) }
        : null;
    })
    .filter((item): item is NonNullable<typeof item> => item !== null)
    .sort((a, b) => b.count - a.count);

  const byVerification = asArray(root.byVerification)
    .map((entry) => {
      const item = asRecord(entry);
      const level = pickString(item, "level");
      return item &&
        level &&
        (VERIFICATION_LEVELS as readonly string[]).includes(level)
        ? { level: level as VerificationLevel, count: toNonNegativeInt(item.count) }
        : null;
    })
    .filter((item): item is NonNullable<typeof item> => item !== null);

  const byArea = asArray(root.byArea)
    .map((entry) => {
      const item = asRecord(entry);
      const area = pickString(item, "area");
      return item && area
        ? {
            area,
            count: toNonNegativeInt(item.count),
            topCategory: item.topCategory ? pickCategory(item.topCategory) : undefined,
          }
        : null;
    })
    .filter((item): item is NonNullable<typeof item> => item !== null)
    .sort((a, b) => b.count - a.count);

  const byInstitution = asArray(root.byInstitution)
    .map((entry) => {
      const item = asRecord(entry);
      const name = pickString(item, "name");
      return item && name
        ? {
            name,
            count: toNonNegativeInt(item.count),
            totalAmount:
              item.totalAmount === undefined
                ? undefined
                : toFiniteNumber(item.totalAmount),
          }
        : null;
    })
    .filter((item): item is NonNullable<typeof item> => item !== null)
    .sort((a, b) => b.count - a.count);

  const byService = asArray(root.byService)
    .map((entry) => {
      const item = asRecord(entry);
      const service = pickString(item, "service");
      return item && service
        ? {
            service,
            count: toNonNegativeInt(item.count),
            totalAmount:
              item.totalAmount === undefined
                ? undefined
                : toFiniteNumber(item.totalAmount),
          }
        : null;
    })
    .filter((item): item is NonNullable<typeof item> => item !== null)
    .sort((a, b) => b.count - a.count);

  const trend = asArray(root.trend)
    .map((entry) => {
      const item = asRecord(entry);
      const period = pickString(item, "period");
      return item && period
        ? { period, count: toNonNegativeInt(item.count) }
        : null;
    })
    .filter((item): item is NonNullable<typeof item> => item !== null);

  return {
    totals: {
      reports: toNonNegativeInt(totals.reports),
      institutions: toNonNegativeInt(totals.institutions),
      evidenceAttachedReports: toNonNegativeInt(totals.evidenceAttachedReports),
      reportedAmountBdt:
        totals.reportedAmountBdt === undefined
          ? undefined
          : toFiniteNumber(totals.reportedAmountBdt),
    },
    byCategory,
    byVerification,
    byArea,
    byInstitution,
    // Public scope never carries accused-person aggregates.
    byAccused:
      scope === "admin"
        ? asArray(root.byAccused)
            .map((entry) => {
              const item = asRecord(entry);
              const name = pickString(item, "name");
              return item && name
                ? {
                    name,
                    designation: pickString(item, "designation") ?? "",
                    institution: pickString(item, "institution"),
                    count: toNonNegativeInt(item.count),
                    totalAmount:
                      item.totalAmount === undefined
                        ? undefined
                        : toFiniteNumber(item.totalAmount),
                    category: pickString(item, "category"),
                  }
                : null;
            })
            .filter((item): item is NonNullable<typeof item> => item !== null)
        : undefined,
    byService,
    trend,
    generatedAt: pickString(root, "generatedAt") ?? "",
    period: pickString(root, "period"),
  };
}

/**
 * Public statistics: published aggregates only. There is deliberately no
 * `scope` parameter here — a caller cannot ask this function for the
 * staff-only all-reports view.
 */
export async function getPublicStatistics(
  period: StatisticsPeriod = "30d",
): Promise<ApiSuccessResponse<Statistics>> {
  const payload = await apiRequest<unknown>("statistics", {
    query: { period },
    tags: ["statistics"],
    revalidate: 300,
  });
  return { success: true, data: parseStatistics(payload, "public") };
}

/**
 * Staff statistics (`scope=all`, includes unpublished). Authenticated with
 * the staff session and never cached in the shared data cache.
 */
export async function getAdminStatistics(): Promise<ApiSuccessResponse<Statistics>> {
  const payload = await apiRequest<unknown>("statistics", {
    query: { scope: "all" },
    includeSession: true,
    revalidate: false,
    cache: "no-store",
  });
  return { success: true, data: parseStatistics(payload, "admin") };
}
