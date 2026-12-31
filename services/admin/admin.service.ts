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
  ModerationListParams,
} from "@/services/_shared/types";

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

export type DashboardStats = {
  metrics: DashboardMetric[];
  piiAlerts: ModerationReport[];
};

const METRIC_LABELS: Record<string, string> = {
  total: "মোট রিপোর্ট",
  queue: "পর্যালোচনার অপেক্ষায়",
  pending: "অপেক্ষমাণ",
  published: "প্রকাশিত",
  today: "আজ জমা",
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

  return { success: true, data: { metrics, piiAlerts } };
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
  return adaptStaffUser(userRecord);
}

export type UserListParams = {
  page?: number;
  limit?: number;
  role?: UserRole;
  search?: string;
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
    data: items.map(adaptStaffUser).filter((user) => user.id !== ""),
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
  return { success: true, data: adaptStaffUser(parseDataRecord(response)) };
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
  return { success: true, data: adaptStaffUser(parseDataRecord(response)) };
}

export type AuditLogListParams = {
  page?: number;
  limit?: number;
  userId?: string;
  action?: string;
  targetType?: string;
};

export async function getAuditLogs(
  params: AuditLogListParams = {},
): Promise<ApiListResponse<AuditLogEntry>> {
  const payload = await apiRequest<unknown>("admin/audit-logs", {
    query: params,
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
  return report.id ? { success: true, data: report } : null;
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
