import "server-only";
import { apiRequest } from "@/services/_shared/server-api-client";
import {
  asRecord,
  parseDataRecord,
  parseListEnvelope,
  pickString,
  type UnknownRecord,
} from "@/services/_shared/envelope";
import { parseMetrics } from "@/services/_shared/metrics";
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
 * `adaptInstitution` always fabricates a metrics object of zeroes when
 * the backend sent none. Re-parse presence-aware here: absent aggregate
 * stays `undefined` so cards/tiles render "—" instead of false zeroes,
 * and the new breakdowns (byStatus/byVerification/money/trend) survive.
 */
function adaptInstitutionWithMetrics(value: unknown): Institution {
  const institution = adaptInstitution(value);
  const record = asRecord(value);
  return {
    ...institution,
    description:
      pickString(record, "description") ?? institution.description,
    metrics: parseMetrics(record),
  };
}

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
    data: items.map(adaptInstitutionWithMetrics).filter((item) => item.slug !== ""),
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
    query: { ...params, status: params.status ?? "all" },
    includeSession: true,
    revalidate: false,
    cache: "no-store",
  });
  const { items, meta } = parseListEnvelope(payload, ["institutions"]);
  return {
    success: true,
    data: items.map(adaptInstitutionWithMetrics).filter((item) => item.slug !== ""),
    meta,
  };
}

export type InstitutionDetail = Institution & {
  recentReports: PublicReport[];
  responses: InstitutionResponse[];
  /**
   * True when the payload actually carried response data (a responses
   * array or a response count). When false the UI must not claim
   * "কোনো জবাব নেই" — it simply does not know yet.
   */
  responsesKnown: boolean;
};

const HIDDEN_RESPONSE_STATUSES = new Set([
  "hidden",
  "draft",
  "rejected",
  "removed",
  "archived",
  "pending",
]);

/**
 * Published institution responses from a detail payload. Accepts
 * `responses` / `institutionResponses` / `publishedResponses`, drops
 * anything explicitly non-published (the shared adapter does not carry
 * `status`, so filtering must happen on the raw rows), and keeps the
 * report link fields the adapter drops.
 */
function adaptPublishedResponses(raw: unknown): InstitutionResponse[] {
  if (!Array.isArray(raw)) return [];
  const responses: InstitutionResponse[] = [];
  for (const entry of raw) {
    const item = asRecord(entry);
    if (!item) continue;
    const status = pickString(item, "status", "visibility");
    if (status && HIDDEN_RESPONSE_STATUSES.has(status)) continue;
    const adapted = adaptInstitutionResponse(item);
    if (!adapted) continue;
    const report = asRecord(item.report) ?? asRecord(item.reportId);
    responses.push({
      ...adapted,
      // Absent status on a public payload means published (see types);
      // an explicit "published" is kept, anything else was filtered.
      status: status === "published" ? "published" : adapted.status,
      reportSlug:
        pickString(item, "reportSlug") ?? pickString(report, "slug"),
      reportTitle:
        pickString(item, "reportTitle") ?? pickString(report, "title"),
      caseId:
        pickString(item, "caseId") ?? pickString(report, "caseId", "publicId"),
    });
  }
  return responses;
}

function rawResponses(record: UnknownRecord): unknown {
  return record.responses ?? record.institutionResponses ?? record.publishedResponses;
}

/**
 * Institution detail with real recent reports, published responses and
 * presence-aware metrics. Nothing is back-filled from the capped recent
 * sample: a rate the backend did not send stays absent.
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
      data: {
        ...adaptInstitution(null),
        metrics: undefined,
        recentReports: [],
        responses: [],
        responsesKnown: false,
      },
    };
  }
  const institution = adaptInstitutionWithMetrics(record);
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

  const topLevelRaw = rawResponses(record);
  const responsesById = new Map<string, InstitutionResponse>();
  for (const response of [
    ...adaptPublishedResponses(topLevelRaw),
    ...recentReports.flatMap((report) => report.responses ?? []),
  ]) {
    if (response.status === "hidden") continue;
    responsesById.set(
      response.id || `${response.respondedAt}-${response.body}`,
      response,
    );
  }
  const responses = [...responsesById.values()].sort((a, b) =>
    b.respondedAt.localeCompare(a.respondedAt),
  );
  const responsesKnown =
    Array.isArray(topLevelRaw) ||
    institution.metrics?.responseCount !== undefined ||
    institution.metrics?.responseRate !== undefined ||
    responses.length > 0;

  return {
    success: true,
    data: { ...institution, recentReports, responses, responsesKnown },
  };
}

/**
 * Unmatched institution names from reports (staff only). Callers must
 * handle rejection: a missing/failing candidates endpoint degrades to
 * an error panel, never a crashed page.
 */
export async function getInstitutionCandidates(params: {
  search?: string;
  page?: number;
  limit?: number;
} = {}): Promise<ApiListResponse<InstitutionCandidate>> {
  const payload = await apiRequest<unknown>("institutions/candidates", {
    query: params,
    includeSession: true,
    revalidate: false,
    cache: "no-store",
  });
  const { items, meta } = parseListEnvelope(payload, ["candidates", "institutions"]);
  return {
    success: true,
    data: items
      .map(adaptInstitutionCandidate)
      .filter((item): item is InstitutionCandidate => item !== null),
    meta,
  };
}

/** Merge a candidate name into an existing institution (links its reports). */
export async function linkInstitutionCandidate(payload: {
  name: string;
  area?: string;
  institutionId: string;
}): Promise<{ linkedReports: number; institutionName?: string }> {
  const response = await apiRequest<unknown>("institutions/candidates/link", {
    method: "POST",
    body: payload,
    revalidate: false,
    includeSession: true,
  });
  const record = parseDataRecord(response) ?? {};
  return {
    linkedReports:
      typeof record.linkedReports === "number" ? record.linkedReports : 0,
    institutionName: pickString(record, "institutionName"),
  };
}

/** Dismiss a junk candidate name so it leaves the queue permanently. */
export async function dismissInstitutionCandidate(payload: {
  name: string;
  area?: string;
}): Promise<void> {
  await apiRequest<unknown>("institutions/candidates/dismiss", {
    method: "POST",
    body: payload,
    revalidate: false,
    includeSession: true,
  });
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
  description?: string;
  /** Create-from-candidate: original candidate identity, so reports
   * naming it link even when the Admin edits nameBn while creating. */
  candidateName?: string;
  candidateArea?: string;
  candidateCaseIds?: string[];
};

export type CreatedInstitution = ApiSuccessResponse<Institution> & {
  /** Reports the backend linked to the new institution on create. */
  linkedReportCount?: number;
  linkedCaseIds?: string[];
};

export async function createInstitution(
  payload: InstitutionWritePayload,
): Promise<CreatedInstitution> {
  const response = await apiRequest<unknown>("institutions", {
    method: "POST",
    body: payload,
    revalidate: false,
    includeSession: true,
  });
  const record = parseDataRecord(response);
  return {
    success: true,
    data: adaptInstitutionWithMetrics(record),
    linkedReportCount:
      typeof record?.linkedReportCount === "number"
        ? record.linkedReportCount
        : undefined,
    linkedCaseIds: Array.isArray(record?.linkedCaseIds)
      ? record.linkedCaseIds.filter(
          (caseId): caseId is string => typeof caseId === "string",
        )
      : undefined,
  };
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
  return { success: true, data: adaptInstitutionWithMetrics(parseDataRecord(response)) };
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
