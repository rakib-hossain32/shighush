import "server-only";
import { apiRequest } from "@/services/_shared/server-api-client";
import {
  asArray,
  asRecord,
  parseDataRecord,
  parseListEnvelope,
  pickString,
  toNonNegativeInt,
} from "@/services/_shared/envelope";
import {
  adaptAuditLog,
  adaptModerationReport,
  adaptStaffUser,
} from "@/lib/api/adapters";
import type { UserRole } from "@/lib/domain/enums";
import type {
  ApiListResponse,
  ApiSuccessResponse,
  StaffUser,
  ModerationReport,
  AuditLogEntry,
  InstitutionResponseStatus,
  ModerationListParams,
} from "@/services/_shared/types";

/**
 * `adaptStaffUser` (lib/api) predates the activate/deactivate route and
 * drops `isActive`; overlay it here so every StaffUser leaving the
 * service layer carries it. Backend semantics: only explicit `false`
 * is inactive, so an absent field means active unless a caller that
 * just changed the state supplies its own fallback.
 */
function adaptStaffUserWithActive(
  value: unknown,
  fallback = true,
): StaffUser {
  const record = asRecord(value);
  return {
    ...adaptStaffUser(value),
    isActive:
      typeof record?.isActive === "boolean" ? record.isActive : fallback,
  };
}

/**
 * Admin dashboard stats. The backend has emitted both
 * `{ metrics: [{key,label,value}], piiAlerts }` and a flat
 * `{ total, queue, published, today }` object (without `pending`).
 * Both are normalised to the metric list the overview renders, and
 * `pending` is derived from `queue` when the backend omits it — never
 * left undefined.
 */
export type DashboardMetric = {
  key: string;
  label: string;
  value: number;
};

/**
 * True counts from `GET admin/stats` (`counts.*`). These are
 * countDocuments totals in the caller's scope — never sample lengths.
 * `piiCount` in particular is the real PII total; `piiAlerts` is a
 * list capped at 10 and must never be rendered as the total.
 */
export type DashboardCounts = {
  total: number;
  queue: number;
  published: number;
  resolved: number;
  publishedOrResolved: number;
  needsInfo: number;
  piiCount: number;
  today: number;
  appealsPending: number;
  appealsUrgent: number;
  flagsOpen: number;
  queueByStatus: Record<string, number>;
  oldestQueueAt: string | null;
};

export type DashboardStats = {
  metrics: DashboardMetric[];
  piiAlerts: ModerationReport[];
  counts: DashboardCounts;
  /** Exact PII total (same value as `counts.piiCount`). */
  piiCount: number;
  /** True when the capped `piiAlerts` list hides further PII reports. */
  piiAlertsTruncated: boolean;
  /** Whose numbers these are: "all" (Admin) or "moderator" scope. */
  scope: string;
  scopeLabel?: string;
  generatedAt?: string;
};

const METRIC_LABELS: Record<string, string> = {
  total: "মোট রিপোর্ট",
  queue: "পর্যালোচনার অপেক্ষায়",
  pending: "অপেক্ষমাণ",
  published: "প্রকাশিত",
  resolved: "নিষ্পত্তি",
  needs_info: "তথ্য অপেক্ষমাণ",
  pii: "PII সতর্কতা",
  today: "আজ জমা",
  appeals_pending: "অমীমাংসিত আপিল",
  appeals_urgent: "জরুরি (গোপনীয়তা) আপিল",
  flags_open: "খোলা ফ্ল্যাগ",
};

export async function getDashboardStats(): Promise<
  ApiSuccessResponse<DashboardStats>
> {
  const payload = await apiRequest<unknown>("admin/stats", {
    tags: ["admin-stats"],
    revalidate: false,
    cache: "no-store",
    includeSession: true,
  });
  const record = parseDataRecord(payload) ?? {};
  const metricsRecord = asRecord(record.metrics);
  const metrics: DashboardMetric[] = [];

  if (Array.isArray(record.metrics)) {
    for (const entry of record.metrics) {
      const item = asRecord(entry);
      const key = pickString(item, "key");
      if (!key) continue;
      metrics.push({
        key,
        label: pickString(item, "label") ?? METRIC_LABELS[key] ?? key,
        value: toNonNegativeInt(item?.value),
      });
    }
  } else if (metricsRecord) {
    for (const [key, value] of Object.entries(metricsRecord)) {
      metrics.push({
        key,
        label: METRIC_LABELS[key] ?? key,
        value: toNonNegativeInt(value),
      });
    }
  } else {
    for (const key of ["total", "queue", "pending", "published", "today"]) {
      if (record[key] !== undefined) {
        metrics.push({
          key,
          label: METRIC_LABELS[key] ?? key,
          value: toNonNegativeInt(record[key]),
        });
      }
    }
  }

  const queue = metrics.find((metric) => metric.key === "queue");
  if (queue && !metrics.some((metric) => metric.key === "pending")) {
    metrics.push({ key: "pending", label: METRIC_LABELS.pending, value: queue.value });
  }

  const piiAlerts = asArray(record.piiAlerts)
    .map(adaptModerationReport)
    .filter((report) => report.id !== "");

  // Exact counts: prefer the backend `counts` block; fall back to the
  // metric list / top-level fields for older payloads so a legacy
  // backend still yields true totals instead of sample lengths.
  const countsRecord = asRecord(record.counts);
  const metricValue = (key: string) =>
    metrics.find((metric) => metric.key === key)?.value;
  const count = (
    countsKey: string,
    metricKey: string,
    fallback = 0,
  ): number => {
    if (countsRecord && countsRecord[countsKey] !== undefined) {
      return toNonNegativeInt(countsRecord[countsKey]);
    }
    if (record[countsKey] !== undefined) {
      return toNonNegativeInt(record[countsKey]);
    }
    return metricValue(metricKey) ?? fallback;
  };
  const queueByStatus: Record<string, number> = {};
  const rawQueueByStatus = asRecord(countsRecord?.queueByStatus);
  if (rawQueueByStatus) {
    for (const [status, value] of Object.entries(rawQueueByStatus)) {
      queueByStatus[status] = toNonNegativeInt(value);
    }
  }
  const published = count("published", "published");
  const resolved = count("resolved", "resolved");
  const counts: DashboardCounts = {
    total: count("total", "total"),
    queue: count("queue", "queue"),
    published,
    resolved,
    publishedOrResolved:
      countsRecord?.publishedOrResolved !== undefined
        ? toNonNegativeInt(countsRecord.publishedOrResolved)
        : published + resolved,
    needsInfo: count("needsInfo", "needs_info"),
    piiCount: count("piiCount", "pii", piiAlerts.length),
    today: count("today", "today"),
    appealsPending: count("appealsPending", "appeals_pending"),
    appealsUrgent: count("appealsUrgent", "appeals_urgent"),
    flagsOpen: count("flagsOpen", "flags_open"),
    queueByStatus,
    oldestQueueAt:
      pickString(countsRecord, "oldestQueueAt") ??
      pickString(record, "oldestQueueAt") ??
      null,
  };

  return {
    success: true,
    data: {
      metrics,
      piiAlerts,
      counts,
      piiCount: counts.piiCount,
      piiAlertsTruncated:
        typeof record.piiAlertsTruncated === "boolean"
          ? record.piiAlertsTruncated
          : counts.piiCount > piiAlerts.length,
      scope: pickString(record, "scope") ?? "all",
      scopeLabel: pickString(record, "scopeLabel"),
      generatedAt: pickString(record, "generatedAt"),
    },
  };
}

/** Current staff user from `GET auth/me` (session JWT). */
export async function getCurrentStaffUser(): Promise<StaffUser> {
  const payload = await apiRequest<unknown>("auth/me", {
    revalidate: false,
    cache: "no-store",
    includeSession: true,
  });
  const record = parseDataRecord(payload);
  const userRecord = asRecord(record?.user) ?? record;
  return adaptStaffUserWithActive(userRecord);
}

export type UserListParams = {
  page?: number;
  limit?: number;
  role?: UserRole;
  /** Free-text match on name/email (backend `search` query param). */
  search?: string;
  /** Active/disabled staff accounts (backend `isActive=true|false`). */
  isActive?: boolean;
};

export async function getUsers(
  params: UserListParams = {},
): Promise<ApiListResponse<StaffUser>> {
  const payload = await apiRequest<unknown>("admin/users", {
    query: params,
    revalidate: false,
    cache: "no-store",
    includeSession: true,
  });
  const { items, meta } = parseListEnvelope(payload, ["users"]);
  return {
    success: true,
    data: items
      .map((item) => adaptStaffUserWithActive(item))
      .filter((user) => user.id !== ""),
    meta,
  };
}

export async function createUser(payload: {
  name: string;
  email: string;
  password: string;
  role: UserRole;
}): Promise<ApiSuccessResponse<StaffUser>> {
  const response = await apiRequest<unknown>("admin/users", {
    method: "POST",
    body: payload,
    revalidate: false,
    includeSession: true,
  });
  return {
    success: true,
    data: adaptStaffUserWithActive(parseDataRecord(response)),
  };
}

export async function updateUserRole(
  userId: string,
  role: UserRole,
): Promise<ApiSuccessResponse<StaffUser>> {
  const response = await apiRequest<unknown>(
    `admin/users/${encodeURIComponent(userId)}/role`,
    {
      method: "PATCH",
      body: { role },
      revalidate: false,
      includeSession: true,
    },
  );
  return {
    success: true,
    data: adaptStaffUserWithActive(parseDataRecord(response)),
  };
}

/**
 * Activate/deactivate a staff account (Admin only, backend
 * `PATCH admin/users/:id/active`, body `{ isActive }`). Deactivation
 * revokes the account's live tokens server-side; the backend refuses
 * self-deactivation and deactivating the last active Admin with a
 * Bengali `ApiError` the caller surfaces via `userFacingError`.
 */
export async function updateUserActive(
  userId: string,
  isActive: boolean,
): Promise<ApiSuccessResponse<StaffUser>> {
  const response = await apiRequest<unknown>(
    `admin/users/${encodeURIComponent(userId)}/active`,
    {
      method: "PATCH",
      body: { isActive },
      revalidate: false,
      includeSession: true,
    },
  );
  return {
    success: true,
    // Fall back to the requested state, not "active", if a payload
    // ever omits the field after a deactivation.
    data: adaptStaffUserWithActive(parseDataRecord(response), isActive),
  };
}

export type AuditLogListParams = {
  page?: number;
  limit?: number;
  /** Actor's staff user id (backend `userId`; `actorId` is an alias). */
  userId?: string;
  actorId?: string;
  /** Free-text actor match (name/email), when the backend supports it. */
  actor?: string;
  action?: string;
  targetType?: string;
  targetId?: string;
  /** Free-text match over action/summary/actor (backend `search`). */
  search?: string;
  /** ISO date/datetime bounds; `from`/`to` are aliases of dateFrom/dateTo. */
  dateFrom?: string;
  dateTo?: string;
  from?: string;
  to?: string;
};

export async function getAuditLogs(
  params: AuditLogListParams = {},
): Promise<ApiListResponse<AuditLogEntry>> {
  const dateFrom = params.dateFrom ?? params.from;
  const dateTo = params.dateTo ?? params.to;
  const payload = await apiRequest<unknown>("admin/audit-logs", {
    // Alias keys are sent alongside the canonical ones (only when set):
    // the backend reads the query params it knows and ignores the rest,
    // so either naming convention filters correctly.
    query: {
      page: params.page,
      limit: params.limit,
      userId: params.userId ?? params.actorId,
      actorId: params.actorId ?? params.userId,
      actor: params.actor,
      action: params.action,
      targetType: params.targetType,
      targetId: params.targetId,
      search: params.search,
      dateFrom,
      from: dateFrom,
      dateTo,
      to: dateTo,
    },
    revalidate: false,
    cache: "no-store",
    includeSession: true,
  });
  const { items, meta } = parseListEnvelope(payload, ["auditLogs", "logs"]);
  return {
    success: true,
    data: items.map(adaptAuditLog).filter((entry) => entry.id !== ""),
    meta,
  };
}

export async function getModerationQueue(
  params: ModerationListParams = {},
): Promise<ApiListResponse<ModerationReport>> {
  const payload = await apiRequest<unknown>("reports", {
    query: { ...params },
    revalidate: false,
    cache: "no-store",
    includeSession: true,
  });
  const { items, meta } = parseListEnvelope(payload, ["reports"]);
  return {
    success: true,
    data: items
      .map(adaptModerationReport)
      .filter((report) => report.id !== ""),
    meta,
  };
}

export async function getModerationReport(
  id: string,
): Promise<ApiSuccessResponse<ModerationReport> | null> {
  const payload = await apiRequest<unknown>(
    `reports/${encodeURIComponent(id)}`,
    {
      revalidate: false,
      cache: "no-store",
      includeSession: true,
    },
  );
  const record = parseDataRecord(payload);
  if (!record) return null;
  const report = adaptModerationReport(record);
  if (!report.id) return null;
  // The staff detail payload carries each institution response's
  // hide/publish `status`, but adaptInstitutionResponse (lib/api)
  // drops it — merge it back by id so the admin UI can offer
  // hide/publish against the real state. `verified` is likewise
  // taken from the raw boolean when present.
  const rawById = new Map(
    asArray(record.responses)
      .map((entry) => asRecord(entry))
      .filter((entry): entry is NonNullable<typeof entry> => entry !== null)
      .map((entry) => [pickString(entry, "id", "_id") ?? "", entry]),
  );
  if (report.responses && rawById.size > 0) {
    report.responses = report.responses.map((response) => {
      const raw = rawById.get(response.id);
      if (!raw) return response;
      const status: InstitutionResponseStatus | undefined =
        raw.status === "published" || raw.status === "hidden"
          ? raw.status
          : undefined;
      return {
        ...response,
        ...(status ? { status } : {}),
        ...(typeof raw.verified === "boolean"
          ? { verified: raw.verified }
          : {}),
      };
    });
  }
  return { success: true, data: report };
}

export function updateReportStatus<TPayload>(
  reportId: string,
  payload: TPayload,
) {
  return apiRequest<ApiSuccessResponse<ModerationReport>>(
    `reports/${encodeURIComponent(reportId)}/status`,
    {
      method: "PATCH",
      body: payload,
      revalidate: false,
      includeSession: true,
    },
  );
}

/**
 * Standalone staff → reporter inbox message (no status change).
 * Backend blocks this when the reporter opted out of the anonymous
 * inbox; decision messages travel with the status change instead.
 */
export function sendReporterMessage(reportId: string, body: string) {
  return apiRequest<ApiSuccessResponse<ModerationReport>>(
    `reports/${encodeURIComponent(reportId)}/messages`,
    {
      method: "POST",
      body: { body },
      revalidate: false,
      includeSession: true,
    },
  );
}

export function assignReport(reportId: string, moderatorId: string | null) {
  return apiRequest<
    ApiSuccessResponse<{ id: string; assignedTo: { id: string; name: string } }>
  >(`reports/${encodeURIComponent(reportId)}/assign`, {
    method: "POST",
    body: { moderatorId },
    revalidate: false,
    includeSession: true,
  });
}

export function redactReport(
  reportId: string,
  payload: { narrative: string; redactionNotes?: string },
) {
  return apiRequest<ApiSuccessResponse<ModerationReport>>(
    `reports/${encodeURIComponent(reportId)}/redact`,
    {
      method: "PATCH",
      body: payload,
      revalidate: false,
      includeSession: true,
    },
  );
}
