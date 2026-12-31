import "server-only";
import { apiRequest } from "@/services/_shared/server-api-client";
import { parseDataRecord, parseListEnvelope } from "@/services/_shared/envelope";
import {
  adaptInstitution,
  adaptInstitutionCandidate,
  adaptInstitutionResponse,
  adaptPublicReport,
} from "@/lib/api/adapters";
import { PUBLIC_REPORT_STATUSES } from "@/lib/domain/enums";
import type {
  ApiListResponse,
  ApiSuccessResponse,
  Institution,
  InstitutionCandidate,
  InstitutionListParams,
  InstitutionMention,
  InstitutionResponse,
  PublicReport,
} from "@/services/_shared/types";

/**
 * Institutions list. Canonical envelope is `{ success, data:[...], meta }`;
 * the legacy nested `{ data:{ institutions:[...], pagination } }` shape is
 * also accepted defensively so a shape drift can never crash the public
 * directory page or the sitemap again.
 */
export async function getInstitutions(
  params: InstitutionListParams = {},
): Promise<ApiListResponse<Institution>> {
  const payload = await apiRequest<unknown>("institutions", {
    query: params,
    tags: ["institutions"],
    revalidate: 300,
  });
  const { items, meta } = parseListEnvelope(payload, ["institutions"]);
  return {
    success: true,
    data: items.map(adaptInstitution).filter((item) => item.slug !== ""),
    meta,
  };
}

/**
 * Admin registry list: includes archived institutions (backend only
 * honours status=all for Admins). Authenticated and never cached in
 * the shared data cache.
 */
export async function getAdminInstitutions(
  params: InstitutionListParams = {},
): Promise<ApiListResponse<Institution>> {
  const payload = await apiRequest<unknown>("institutions", {
    query: { ...params, status: "all" },
    includeSession: true,
    revalidate: false,
    cache: "no-store",
  });
  const { items, meta } = parseListEnvelope(payload, ["institutions"]);
  return {
    success: true,
    data: items.map(adaptInstitution).filter((item) => item.slug !== ""),
    meta,
  };
}

export type InstitutionDetail = Institution & {
  recentReports: PublicReport[];
  responses: InstitutionResponse[];
};

/**
 * Institution detail with real recent reports and counts. Backend
 * metrics are preferred, but a stale counter must not contradict the
 * reports actually returned: totals are floored at the number of real
 * published reports in the payload, the 90-day count and the
 * evidence/response rates fall back to values computed from those
 * reports when the backend sends zeroes.
 */
export async function getInstitutionBySlug(
  slug: string,
): Promise<ApiSuccessResponse<InstitutionDetail>> {
  const payload = await apiRequest<unknown>(
    `institutions/${encodeURIComponent(slug)}`,
    { tags: ["institutions", `institution:${slug}`], revalidate: 300 },
  );
  const record = parseDataRecord(payload);
  if (!record) {
    return {
      success: true,
      data: { ...adaptInstitution(null), recentReports: [], responses: [] },
    };
  }
  const institution = adaptInstitution(record);
  const recentRaw = Array.isArray(record.recentReports)
    ? record.recentReports
    : Array.isArray(record.reports)
      ? record.reports
      : [];
  const recentReports = recentRaw
    .map(adaptPublicReport)
    .filter((report) =>
      (PUBLIC_REPORT_STATUSES as readonly string[]).includes(report.status),
    )
    .sort((a, b) => b.publishedAt.localeCompare(a.publishedAt));

  const topLevelResponses = (
    Array.isArray(record.responses) ? record.responses : []
  )
    .map(adaptInstitutionResponse)
    .filter((item): item is InstitutionResponse => item !== null);
  const reportResponses = recentReports.flatMap(
    (report) => report.responses ?? [],
  );
  const responsesById = new Map<string, InstitutionResponse>();
  for (const response of [...topLevelResponses, ...reportResponses]) {
    responsesById.set(response.id || `${response.respondedAt}-${response.body}`, response);
  }
  const responses = [...responsesById.values()].sort((a, b) =>
    b.respondedAt.localeCompare(a.respondedAt),
  );

  const ninetyDaysAgo = Date.now() - 90 * 24 * 60 * 60 * 1000;
  const recent90 = recentReports.filter((report) => {
    const at = new Date(report.publishedAt).getTime();
    return Number.isFinite(at) && at >= ninetyDaysAgo;
  }).length;
  const withEvidence = recentReports.filter(
    (report) => (report.evidence?.length ?? 0) > 0,
  ).length;
  const withResponse = recentReports.filter(
    (report) => (report.responses?.length ?? 0) > 0,
  ).length;

  const metrics = institution.metrics
    ? {
        ...institution.metrics,
        totalReports: Math.max(
          institution.metrics.totalReports,
          recentReports.length,
        ),
        recentReports: Math.max(institution.metrics.recentReports, recent90),
        evidenceRate:
          institution.metrics.evidenceRate > 0 || recentReports.length === 0
            ? institution.metrics.evidenceRate
            : withEvidence / recentReports.length,
        responseRate:
          institution.metrics.responseRate > 0 || recentReports.length === 0
            ? institution.metrics.responseRate
            : withResponse / recentReports.length,
      }
    : institution.metrics;

  return {
    success: true,
    data: { ...institution, metrics, recentReports, responses },
  };
}

/**
 * Unmatched institution names from reports (staff only). Callers must
 * handle rejection: a missing/failing candidates endpoint degrades to
 * an error panel, never a crashed page.
 */
export async function getInstitutionCandidates(params: {
  search?: string;
  limit?: number;
} = {}): Promise<{ data: InstitutionCandidate[] }> {
  const payload = await apiRequest<unknown>("institutions/candidates", {
    query: params,
    includeSession: true,
    revalidate: false,
    cache: "no-store",
  });
  const { items } = parseListEnvelope(payload, ["candidates", "institutions"]);
  return {
    data: items
      .map(adaptInstitutionCandidate)
      .filter((item): item is InstitutionCandidate => item !== null),
  };
}

/**
 * Institution names mentioned in published reports — used by the report
 * form's institution search alongside the canonical registry. Public,
 * aggregate-only (name + count), no reporter data.
 */
export async function getInstitutionMentions(params: {
  search?: string;
  limit?: number;
} = {}): Promise<{ data: InstitutionMention[] }> {
  const payload = await apiRequest<unknown>("institutions/mentions", {
    query: params,
    tags: ["institution-mentions"],
    revalidate: 60,
  });
  const { items } = parseListEnvelope(payload, ["mentions", "institutions"]);
  return {
    data: items
      .map(adaptInstitutionCandidate)
      .filter((item): item is InstitutionMention => item !== null),
  };
}

export type InstitutionWritePayload = {
  nameBn: string;
  nameEn?: string;
  category?: string;
  type?: string;
  officeLevel?: string;
  area?: string;
  address?: string;
  website?: string;
};

export async function createInstitution(
  payload: InstitutionWritePayload,
): Promise<ApiSuccessResponse<Institution>> {
  const response = await apiRequest<unknown>("institutions", {
    method: "POST",
    body: payload,
    revalidate: false,
    includeSession: true,
  });
  return { success: true, data: adaptInstitution(parseDataRecord(response)) };
}

export async function updateInstitution(
  institutionId: string,
  payload: Partial<InstitutionWritePayload> & { status?: "active" | "archived" },
): Promise<ApiSuccessResponse<Institution>> {
  const response = await apiRequest<unknown>(
    `institutions/${encodeURIComponent(institutionId)}`,
    {
      method: "PATCH",
      body: payload,
      revalidate: false,
      includeSession: true,
    },
  );
  return { success: true, data: adaptInstitution(parseDataRecord(response)) };
}

export async function deleteInstitution(
  institutionId: string,
): Promise<ApiSuccessResponse<{ id: string }>> {
  await apiRequest<unknown>(
    `institutions/${encodeURIComponent(institutionId)}`,
    { method: "DELETE", revalidate: false, includeSession: true },
  );
  return { success: true, data: { id: institutionId } };
}
