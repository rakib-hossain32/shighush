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
  REPORT_STATUSES,
  VERIFICATION_LEVELS,
  type ReportCategory,
  type ReportStatus,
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

/* ------------------------------------------------------------------ *
 * Per-area statistics — GET statistics/areas (public)
 * ------------------------------------------------------------------ */

/**
 * One area's published-report aggregate. `area` is the union/municipality
 * slug from `AREAS` (`@/lib/domain/geo`) when the backend sends slugs.
 * Every breakdown is optional: the endpoint may omit `byStatus` /
 * `byCategory` (or send them as a `{ key: count }` map instead of a row
 * array — both are normalised to rows here), and unknown status rows are
 * dropped rather than rendered.
 */
export type AreaStatistic = {
  area: string;
  /** Bengali display name, when the backend sends one. */
  nameBn?: string;
  total: number;
  byStatus?: Array<{ status: ReportStatus; count: number }>;
  byCategory?: Array<{ category: ReportCategory; count: number }>;
  topCategory?: ReportCategory;
  verifiedCount?: number;
  /** Sum of reported money in BDT, when the backend sends it. */
  totalAmount?: number;
};

export type AreaStatistics = {
  /** Sorted by `total` descending. */
  areas: AreaStatistic[];
  /** Grand total across all areas (backend value, else the sum of rows). */
  total: number;
  generatedAt?: string;
};

export type AreaStatisticsParams = {
  /** Only sent when provided; omit for the backend's default window. */
  period?: StatisticsPeriod;
};

function parseBreakdownRows(
  value: unknown,
  keyName: "status" | "category",
): Array<{ key: string; count: number }> | undefined {
  const rows: Array<{ key: string; count: number }> = [];
  if (Array.isArray(value)) {
    for (const entry of value) {
      const item = asRecord(entry);
      const key = pickString(item, keyName, "key", "_id");
      if (item && key) {
        rows.push({ key, count: toNonNegativeInt(item.count ?? item.total) });
      }
    }
  } else {
    const record = asRecord(value);
    if (record) {
      for (const [key, count] of Object.entries(record)) {
        rows.push({ key, count: toNonNegativeInt(count) });
      }
    }
  }
  return rows.length > 0 ? rows.sort((a, b) => b.count - a.count) : undefined;
}

function parseAreaStatistic(entry: unknown): AreaStatistic | null {
  const item = asRecord(entry);
  const area = pickString(item, "area", "slug", "_id", "name");
  if (!item || !area) return null;

  const byStatus = parseBreakdownRows(item.byStatus, "status")
    ?.filter((row) => (REPORT_STATUSES as readonly string[]).includes(row.key))
    .map((row) => ({ status: row.key as ReportStatus, count: row.count }));
  const byCategory = parseBreakdownRows(item.byCategory, "category")?.map(
    (row) => ({ category: pickCategory(row.key), count: row.count }),
  );
  const totalAmountRaw =
    item.totalAmount ?? item.reportedAmountBdt ?? item.totalMoney;

  return {
    area,
    nameBn: pickString(item, "nameBn"),
    total: toNonNegativeInt(item.total ?? item.count ?? item.reportCount),
    byStatus: byStatus && byStatus.length > 0 ? byStatus : undefined,
    byCategory,
    topCategory: item.topCategory ? pickCategory(item.topCategory) : undefined,
    verifiedCount:
      item.verifiedCount === undefined
        ? undefined
        : toNonNegativeInt(item.verifiedCount),
    totalAmount:
      totalAmountRaw === undefined ? undefined : toFiniteNumber(totalAmountRaw),
  };
}

/**
 * Accepts every plausible envelope for this endpoint without throwing:
 *   { success, data: [rows], total? | grandTotal? | meta.total? }
 *   { success, data: { areas|byArea|items: [rows], total? | grandTotal? } }
 *   a bare row array.
 * The grand total falls back to the sum of the parsed rows.
 */
function parseAreaStatistics(payload: unknown): AreaStatistics {
  const root = asRecord(payload);
  const dataRecord = asRecord(root?.data);
  const rawRows = Array.isArray(root?.data)
    ? root.data
    : Array.isArray(payload)
      ? payload
      : asArray(dataRecord?.areas ?? dataRecord?.byArea ?? dataRecord?.items);

  const areas = rawRows
    .map(parseAreaStatistic)
    .filter((item): item is AreaStatistic => item !== null)
    .sort((a, b) => b.total - a.total);

  const grandTotalRaw =
    dataRecord?.total ??
    dataRecord?.grandTotal ??
    dataRecord?.totalReports ??
    root?.total ??
    root?.grandTotal ??
    asRecord(root?.meta)?.total;

  return {
    areas,
    total:
      grandTotalRaw === undefined
        ? areas.reduce((sum, area) => sum + area.total, 0)
        : toNonNegativeInt(grandTotalRaw),
    generatedAt:
      pickString(dataRecord, "generatedAt") ?? pickString(root, "generatedAt"),
  };
}

/**
 * Public per-area aggregates for the map — published reports only, no
 * session, cached like the other public statistics. This is the real
 * backend aggregate; `buildTerritoryAnalytics` in `services/map` remains
 * the client-side fallback over already-fetched reports.
 */
export async function getAreaStatistics(
  params: AreaStatisticsParams = {},
): Promise<ApiSuccessResponse<AreaStatistics>> {
  const payload = await apiRequest<unknown>("statistics/areas", {
    query: { period: params.period },
    tags: ["statistics", "statistics:areas"],
    revalidate: 300,
  });
  return { success: true, data: parseAreaStatistics(payload) };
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
