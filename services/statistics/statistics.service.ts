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
  parseByCategory,
  parseByStatus,
  parseByVerification,
  parseMoneyBreakdown,
  parseTrend,
} from "@/services/_shared/metrics";
import {
  REPORT_CATEGORIES,
  REPORT_STATUSES,
  type ReportCategory,
  type ReportStatus,
  type VerificationLevel,
} from "@/lib/domain/enums";
import type {
  ApiSuccessResponse,
  MoneyScope,
  Statistics,
} from "@/services/_shared/types";

function parseMoneyScope(value: unknown): MoneyScope | undefined {
  const record = asRecord(value);
  const label = pickString(record, "label");
  if (!record || !label) return undefined;
  return {
    scope:
      record.scope === "all" || record.scope === "published"
        ? record.scope
        : undefined,
    label,
    includesUnpublished:
      typeof record.includesUnpublished === "boolean"
        ? record.includesUnpublished
        : undefined,
    includesRejectedOrRemoved:
      typeof record.includesRejectedOrRemoved === "boolean"
        ? record.includesRejectedOrRemoved
        : undefined,
    verifiedOnly:
      typeof record.verifiedOnly === "boolean" ? record.verifiedOnly : undefined,
  };
}

// Backend vocabulary: today|7d|30d|90d|1y|year. "year" is the rolling
// last 12 months (labelled "গত ১ বছর" in the UI, not "চলতি বছর").
export const STATISTICS_PERIODS = ["today", "7d", "30d", "90d", "year"] as const;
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
  const optCount = (record: typeof totals, ...keys: string[]) => {
    for (const key of keys) {
      if (record[key] !== undefined) return toNonNegativeInt(record[key]);
    }
    return undefined;
  };

  const byCategory = (parseByCategory(root.byCategory) ?? []).map((row) => {
    const raw = asArray(root.byCategory)
      .map(asRecord)
      .find((item) => item && pickCategory(item.category) === row.category);
    return {
      ...row,
      totalAmount:
        raw?.totalAmount === undefined
          ? undefined
          : toFiniteNumber(raw.totalAmount),
    };
  });

  const byArea = asArray(root.byArea)
    .map((entry) => {
      const item = asRecord(entry);
      const area = pickString(item, "area", "slug", "_id");
      return item && area
        ? {
            area,
            count: toNonNegativeInt(item.count ?? item.total),
            topCategory: item.topCategory ? pickCategory(item.topCategory) : undefined,
            totalAmount:
              item.totalAmount === undefined
                ? undefined
                : toFiniteNumber(item.totalAmount),
            verifiedCount:
              item.verifiedCount === undefined
                ? undefined
                : toNonNegativeInt(item.verifiedCount),
          }
        : null;
    })
    .filter((item): item is NonNullable<typeof item> => item !== null)
    .sort((a, b) => b.count - a.count);

  const byInstitution = asArray(root.byInstitution)
    .map((entry) => {
      const item = asRecord(entry);
      const name = pickString(item, "name", "nameBn");
      return item && name
        ? {
            name,
            slug: pickString(item, "slug", "institutionSlug"),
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
      const service = pickString(item, "service", "name");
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

  const moneyScope =
    parseMoneyScope(root.moneyScope) ??
    (pickString(totals, "moneyScopeLabel")
      ? { label: pickString(totals, "moneyScopeLabel") as string }
      : undefined);
  return {
    moneyScope,
    totals: {
      reports: toNonNegativeInt(totals.reports),
      // Backend contract: totals.institutions = mentioned in period;
      // registry size arrives separately as registryInstitutions.
      institutions: toNonNegativeInt(totals.institutions),
      institutionsWithReports:
        optCount(
          totals,
          "mentionedInstitutions",
          "institutionsWithReports",
          "distinctInstitutions",
        ) ?? toNonNegativeInt(totals.institutions),
      registryInstitutions: optCount(totals, "registryInstitutions"),
      evidenceAttachedReports: toNonNegativeInt(totals.evidenceAttachedReports),
      reportedAmountBdt:
        totals.reportedAmountBdt === undefined
          ? undefined
          : toFiniteNumber(totals.reportedAmountBdt),
      moneyScopeLabel: moneyScope?.label,
      money: parseMoneyBreakdown(root) ?? parseMoneyBreakdown(totals),
      people: optCount(totals, "people", "publishedPeople", "peopleRecords"),
      responses: optCount(
        totals,
        "institutionResponses",
        "responses",
        "publishedResponses",
      ),
    },
    byCategory,
    byVerification: parseByVerification(root.byVerification) ?? [],
    byStatus: parseByStatus(root.byStatus),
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
    trend: parseTrend(root.trend) ?? [],
    trendGranularity: pickString(root, "trendGranularity", "trendBucket"),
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
  period: StatisticsPeriod = "year",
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
  byVerification?: Array<{ level: VerificationLevel; count: number }>;
  /** Sum of reported money in BDT, when the backend sends it. */
  totalAmount?: number;
  moneyRequested?: number;
  moneyPaid?: number;
  /** Most recent published report in this area, when sent. */
  latestPublishedAt?: string;
  trend?: Array<{ period: string; count: number }>;
  institutionCount?: number;
  evidenceCount?: number;
  evidenceRate?: number;
  respondedCount?: number;
  responseRate?: number;
  medianAmount?: number;
  isCanonical?: boolean;
};

export type AreaStatistics = {
  /** Sorted by `total` descending. */
  areas: AreaStatistic[];
  /** Grand total across all areas (backend value, else the sum of rows). */
  total: number;
  generatedAt?: string;
  /** Scope label for every money figure on the map (backend `moneyScope`). */
  moneyScope?: MoneyScope;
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
  const money = parseMoneyBreakdown(item);
  const byVerification = parseByVerification(item.byVerification);
  const verifiedFromBreakdown = byVerification
    ?.filter((row) => row.level !== "unverified")
    .reduce((sum, row) => sum + row.count, 0);

  return {
    area,
    nameBn: pickString(item, "nameBn"),
    total: toNonNegativeInt(item.total ?? item.count ?? item.reportCount),
    byStatus: byStatus && byStatus.length > 0 ? byStatus : undefined,
    byCategory,
    topCategory: item.topCategory ? pickCategory(item.topCategory) : undefined,
    verifiedCount:
      item.verifiedCount !== undefined
        ? toNonNegativeInt(item.verifiedCount)
        : item.verifiedReports !== undefined
          ? toNonNegativeInt(item.verifiedReports)
          : item.evidenceAttachedReports !== undefined
            ? toNonNegativeInt(item.evidenceAttachedReports)
            : verifiedFromBreakdown,
    byVerification,
    totalAmount:
      totalAmountRaw === undefined
        ? money?.total
        : toFiniteNumber(totalAmountRaw),
    moneyRequested: money?.requested,
    moneyPaid: money?.paid,
    latestPublishedAt: pickString(
      item,
      "latestPublishedAt",
      "lastPublishedAt",
      "latestAt",
    ),
    trend: parseTrend(item.trend),
    institutionCount:
      item.institutionCount === undefined
        ? undefined
        : toNonNegativeInt(item.institutionCount),
    evidenceCount:
      item.evidenceAttachedCount === undefined
        ? undefined
        : toNonNegativeInt(item.evidenceAttachedCount),
    evidenceRate:
      item.evidenceRate === undefined
        ? undefined
        : Math.min(1, Math.max(0, toFiniteNumber(item.evidenceRate))),
    respondedCount:
      item.respondedCount === undefined
        ? undefined
        : toNonNegativeInt(item.respondedCount),
    responseRate:
      item.responseRate === undefined
        ? undefined
        : Math.min(1, Math.max(0, toFiniteNumber(item.responseRate))),
    medianAmount:
      item.medianAmount === undefined || item.medianAmount === null
        ? undefined
        : toFiniteNumber(item.medianAmount),
    isCanonical:
      typeof item.isCanonical === "boolean" ? item.isCanonical : undefined,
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
    moneyScope: parseMoneyScope(dataRecord?.moneyScope ?? root?.moneyScope),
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
 * Staff statistics. `scope=all` (includes unpublished, accused-person
 * aggregates) is Admin-only on the backend — a Moderator asking for it
 * gets a 403, so Moderator callers must pass `"published"` and receive
 * published/resolved aggregates instead. Authenticated with the staff
 * session and never cached in the shared data cache.
 */
export async function getAdminStatistics(
  scope: "all" | "published" = "all",
): Promise<ApiSuccessResponse<Statistics>> {
  const payload = await apiRequest<unknown>("statistics", {
    query: { scope },
    includeSession: true,
    revalidate: false,
    cache: "no-store",
  });
  // Accused-person aggregates only exist in the Admin all-scope view;
  // strip them for the published scope even if a payload carried them.
  return {
    success: true,
    data: parseStatistics(payload, scope === "all" ? "admin" : "public"),
  };
}
