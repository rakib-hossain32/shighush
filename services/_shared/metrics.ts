import {
  asArray,
  asRecord,
  pickString,
  toNonNegativeInt,
  type UnknownRecord,
} from "@/services/_shared/envelope";
import {
  REPORT_CATEGORIES,
  REPORT_STATUSES,
  VERIFICATION_LEVELS,
  type ReportCategory,
  type ReportStatus,
  type VerificationLevel,
} from "@/lib/domain/enums";
import type {
  InstitutionMetrics,
  MoneyBreakdown,
} from "@/services/_shared/types";

/**
 * Defensive parsing of the published-report aggregates the backend is
 * adding for institutions, people, areas and headline statistics.
 *
 * Contract assumed (every field optional; aliases accepted so a naming
 * drift degrades to "not sent", never to a fabricated zero):
 *
 *   metrics: {
 *     totalReports, recentReports|recent90Days|recent90,
 *     evidenceRate (0–1 or 0–100), responseRate, evidenceCount,
 *     responseCount, verifiedReportCount,
 *     byCategory: [{category,count}] | {bribery: n, …},
 *     byStatus:   [{status,count}]   | {published: n, …},
 *     byVerification: [{level,count}] | {unverified: n, …},
 *     money: {requested, paid, unknown, total, median, max, moneyReports}
 *       — or flat: moneyRequested|requestedAmount, moneyPaid|paidAmount,
 *         medianAmount, moneyReports,
 *     reportedAmount, firstPublishedAt, lastPublishedAt,
 *     trend: [{period|month|date, count}],
 *   }
 *
 * Aggregates may also arrive flattened on the record itself
 * (`reportCount`, `verifiedReportCount`, …) or under
 * `statistics`/`aggregate`. Absent stays `undefined` end to end.
 */

function num(
  record: UnknownRecord | null,
  ...keys: string[]
): number | undefined {
  if (!record) return undefined;
  for (const key of keys) {
    const value = record[key];
    if (typeof value === "number" && Number.isFinite(value)) return value;
    if (typeof value === "string" && value.trim() !== "") {
      const parsed = Number(value);
      if (Number.isFinite(parsed)) return parsed;
    }
  }
  return undefined;
}

function count(
  record: UnknownRecord | null,
  ...keys: string[]
): number | undefined {
  const value = num(record, ...keys);
  return value === undefined ? undefined : Math.max(0, Math.trunc(value));
}

function amount(
  record: UnknownRecord | null,
  ...keys: string[]
): number | undefined {
  const value = num(record, ...keys);
  return value === undefined ? undefined : Math.max(0, value);
}

/** Rates arrive as 0–1; tolerate a 0–100 percent spelling. */
function rate(
  record: UnknownRecord | null,
  ...keys: string[]
): number | undefined {
  const value = num(record, ...keys);
  if (value === undefined) return undefined;
  const ratio = value > 1 ? value / 100 : value;
  return Math.min(1, Math.max(0, ratio));
}

function breakdownRows(
  value: unknown,
  keyNames: string[],
): Array<{ key: string; count: number }> | undefined {
  const rows: Array<{ key: string; count: number }> = [];
  if (Array.isArray(value)) {
    for (const entry of value) {
      const item = asRecord(entry);
      const key = pickString(item, ...keyNames, "key", "_id");
      if (item && key) {
        rows.push({ key, count: toNonNegativeInt(item.count ?? item.total) });
      }
    }
  } else {
    const record = asRecord(value);
    if (record) {
      for (const [key, entry] of Object.entries(record)) {
        const nested = asRecord(entry);
        rows.push({
          key,
          count: toNonNegativeInt(nested ? (nested.count ?? nested.total) : entry),
        });
      }
    }
  }
  if (rows.length === 0) return undefined;
  // Merge duplicate keys (e.g. an unknown category coerced to "other"
  // upstream must not render as two rows).
  const merged = new Map<string, number>();
  for (const row of rows) merged.set(row.key, (merged.get(row.key) ?? 0) + row.count);
  return [...merged.entries()]
    .map(([key, rowCount]) => ({ key, count: rowCount }))
    .sort((a, b) => b.count - a.count);
}

export function parseByCategory(
  value: unknown,
): Array<{ category: ReportCategory; count: number }> | undefined {
  const rows = breakdownRows(value, ["category"]);
  if (!rows) return undefined;
  const merged = new Map<ReportCategory, number>();
  for (const row of rows) {
    const category = (REPORT_CATEGORIES as readonly string[]).includes(row.key)
      ? (row.key as ReportCategory)
      : "other";
    merged.set(category, (merged.get(category) ?? 0) + row.count);
  }
  return [...merged.entries()]
    .map(([category, rowCount]) => ({ category, count: rowCount }))
    .sort((a, b) => b.count - a.count);
}

export function parseByStatus(
  value: unknown,
): Array<{ status: ReportStatus; count: number }> | undefined {
  const rows = breakdownRows(value, ["status"]);
  if (!rows) return undefined;
  const known = rows.filter((row) =>
    (REPORT_STATUSES as readonly string[]).includes(row.key),
  );
  return known.length > 0
    ? known.map((row) => ({ status: row.key as ReportStatus, count: row.count }))
    : undefined;
}

export function parseByVerification(
  value: unknown,
): Array<{ level: VerificationLevel; count: number }> | undefined {
  const rows = breakdownRows(value, ["level", "verificationLevel"]);
  if (!rows) return undefined;
  const known = rows.filter((row) =>
    (VERIFICATION_LEVELS as readonly string[]).includes(row.key),
  );
  return known.length > 0
    ? known.map((row) => ({ level: row.key as VerificationLevel, count: row.count }))
    : undefined;
}

export function parseMoneyBreakdown(
  source: UnknownRecord | null,
): MoneyBreakdown | undefined {
  if (!source) return undefined;
  const nested = asRecord(source.money) ?? asRecord(source.moneyBreakdown);
  // Backend split buckets are objects: money.requested = {count,total,…}.
  const bucketTotal = (value: unknown): number | undefined => {
    const record = asRecord(value);
    return record ? amount(record, "total") : undefined;
  };
  const pick = (...keys: string[]) =>
    amount(nested, ...keys) ?? amount(source, ...keys);
  const money: MoneyBreakdown = {
    requested:
      bucketTotal(nested?.requested) ??
      pick(
        "requested",
        "requestedAmount",
        "moneyRequested",
        "moneyRequestedBdt",
        "requestedAmountBdt",
        "demanded",
        "demandedAmount",
      ),
    paid:
      bucketTotal(nested?.paid) ??
      pick("paid", "paidAmount", "moneyPaid", "moneyPaidBdt", "paidAmountBdt"),
    unknown:
      bucketTotal(nested?.unknown) ??
      pick("unknown", "unknownAmount", "moneyUnknownBdt", "unknownAmountBdt"),
    total: pick("total", "totalAmount", "reportedAmount", "reportedAmountBdt"),
    median: pick("median", "medianAmount", "medianAmountBdt"),
    average: pick("average", "averageAmount", "averageAmountBdt"),
    max: pick("max", "maxAmount", "maxAmountBdt", "maximumAmount"),
    officialFeeTotal: pick("officialFeeTotal", "officialFeeTotalBdt"),
    excessOverOfficialFee:
      bucketTotal(nested?.excessOverOfficialFee) ??
      pick("excessOverOfficialFee", "excessOverOfficialFeeBdt"),
    moneyReports:
      count(nested, "moneyReports", "count", "reportsWithMoney") ??
      count(source, "moneyReports", "reportsWithMoney", "moneyReportCount"),
  };
  return Object.values(money).some((value) => value !== undefined)
    ? money
    : undefined;
}

export function parseTrend(
  value: unknown,
): Array<{ period: string; count: number }> | undefined {
  const rows = asArray(value)
    .map((entry) => {
      const item = asRecord(entry);
      const period = pickString(item, "period", "month", "date", "bucket", "_id");
      return item && period
        ? { period, count: toNonNegativeInt(item.count ?? item.total) }
        : null;
    })
    .filter((item): item is NonNullable<typeof item> => item !== null);
  return rows.length > 0 ? rows : undefined;
}

function iso(value: unknown): string | undefined {
  if (typeof value !== "string" || value.trim() === "") return undefined;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? undefined : date.toISOString();
}

/**
 * Parse institution/person metrics from a raw record. Returns `undefined`
 * when the payload carries no aggregate at all, so callers can render an
 * honest "তথ্য পাওয়া যায়নি" instead of zeroes.
 */
export function parseMetrics(
  record: UnknownRecord | null,
): InstitutionMetrics | undefined {
  if (!record) return undefined;
  const nested =
    asRecord(record.metrics) ??
    asRecord(record.statistics) ??
    asRecord(record.aggregate) ??
    asRecord(record.aggregates);
  // Flat fields on the record itself are the fallback source.
  const source = nested ?? record;
  const fallback = nested ? record : null;
  const pickCount = (...keys: string[]) =>
    count(source, ...keys) ?? count(fallback, ...keys);
  const pickRate = (...keys: string[]) =>
    rate(source, ...keys) ?? rate(fallback, ...keys);

  const money = parseMoneyBreakdown(source) ?? parseMoneyBreakdown(fallback);
  const evidenceObj = asRecord(source.evidence) ?? asRecord(fallback?.evidence);
  const responsesObj =
    asRecord(source.responses) ?? asRecord(fallback?.responses);
  const metrics: InstitutionMetrics = {
    totalReports: pickCount("totalReports", "reportCount", "total"),
    publishedReports: pickCount("publishedReports"),
    resolvedReports: pickCount("resolvedReports"),
    recentReports: pickCount(
      "recentReports",
      "recentReports90",
      "recent90Days",
      "recent90",
      "last90Days",
      "reportsLast90Days",
    ),
    evidenceRate: pickRate("evidenceRate", "evidenceAttachedRate"),
    responseRate: pickRate("responseRate", "replyRate"),
    evidenceCount:
      pickCount(
        "evidenceCount",
        "evidenceAttachedReports",
        "reportsWithEvidence",
      ) ?? count(evidenceObj, "reportsWithEvidence"),
    responseCount:
      pickCount("responseCount", "responsesCount", "repliedReports") ??
      count(responsesObj, "count"),
    verifiedReportCount: pickCount(
      "verifiedReportCount",
      "verifiedReports",
      "verifiedCount",
    ),
    byCategory: parseByCategory(source.byCategory ?? fallback?.byCategory),
    byStatus: parseByStatus(source.byStatus ?? fallback?.byStatus),
    byVerification: parseByVerification(
      source.byVerification ?? fallback?.byVerification,
    ),
    money,
    weightedReports:
      num(source, "weightedReports") ?? num(fallback, "weightedReports"),
    lastUpdatedAt: iso(source.lastUpdatedAt ?? fallback?.updatedAt),
    firstPublishedAt: iso(source.firstPublishedAt ?? fallback?.firstPublishedAt),
    lastPublishedAt: iso(
      source.lastPublishedAt ??
        source.latestPublishedAt ??
        fallback?.lastPublishedAt ??
        fallback?.latestPublishedAt,
    ),
    reportedAmount:
      amount(source, "reportedAmount", "reportedAmountBdt", "totalAmount") ??
      money?.total,
    trend: parseTrend(source.trend ?? fallback?.trend),
  };

  // Derive a rate only from an explicit numerator + denominator the
  // backend actually sent — never from a capped report sample.
  if (
    metrics.evidenceRate === undefined &&
    metrics.evidenceCount !== undefined &&
    metrics.totalReports !== undefined &&
    metrics.totalReports > 0
  ) {
    metrics.evidenceRate = Math.min(1, metrics.evidenceCount / metrics.totalReports);
  }
  if (
    metrics.responseRate === undefined &&
    metrics.responseCount !== undefined &&
    metrics.totalReports !== undefined &&
    metrics.totalReports > 0
  ) {
    metrics.responseRate = Math.min(1, metrics.responseCount / metrics.totalReports);
  }

  const hasAny = Object.values(metrics).some((value) => value !== undefined);
  return hasAny ? metrics : undefined;
}

