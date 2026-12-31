import "server-only";
import { apiRequest } from "@/services/_shared/server-api-client";
import { ApiError } from "@/services/_shared/api-error";
import {
  asArray,
  asRecord,
  parseDataRecord,
  parseListEnvelope,
  pickString,
} from "@/services/_shared/envelope";
import {
  adaptInstitutionResponse,
  adaptPublicReport,
  adaptTimeline,
} from "@/lib/api/adapters";
import { PUBLIC_REPORT_STATUSES } from "@/lib/domain/enums";
import type {
  ApiListResponse,
  ApiSuccessResponse,
  InstitutionResponse,
  InstitutionResponseStatus,
  PublicReport,
  ReportListParams,
  ReportStatus,
  VerificationLevel,
} from "@/services/_shared/types";

export type CaseTrackResult = {
  caseId: string;
  status: ReportStatus;
  verificationLevel: VerificationLevel;
  enableAnonymousInbox: boolean;
  category: string;
  area: string;
  incidentDate: string | null;
  submittedAt: string;
  updatedAt: string;
  publishedAt: string | null;
  publicTitle: string | null;
  moderatorNote: string | null;
  timeline: Array<{ id: string; status: string; note: string; at: string }>;
  messages: Array<{
    id: string;
    from: "moderator" | "reporter";
    body: string;
    at: string;
  }>;
};

function isPublic(report: PublicReport): boolean {
  return (PUBLIC_REPORT_STATUSES as readonly string[]).includes(report.status);
}

/**
 * Public report list. The status filter is forced AFTER caller params so
 * no caller can override it into an unpublished status on this
 * unauthenticated endpoint, and every record is re-checked client-side:
 * anything not in a public status is dropped before it can render.
 */
export async function getReports(
  params: ReportListParams = {},
): Promise<ApiListResponse<PublicReport>> {
  const payload = await apiRequest<unknown>("reports", {
    query: { ...params, status: "published" },
    tags: ["reports"],
    revalidate: 60,
  });
  const { items, meta } = parseListEnvelope(payload, ["reports"]);
  return {
    success: true,
    data: items.map(adaptPublicReport).filter(isPublic),
    meta,
  };
}

export async function getReportBySlug(
  slug: string,
): Promise<ApiSuccessResponse<PublicReport>> {
  const payload = await apiRequest<unknown>(
    `reports/${encodeURIComponent(slug)}`,
    { tags: ["reports", `report:${slug}`], revalidate: 60 },
  );
  const report = adaptPublicReport(parseDataRecord(payload));
  if (!report.id && !report.slug) {
    throw new ApiError({ status: 404, message: "নথিটি পাওয়া যায়নি।" });
  }
  if (!isPublic(report)) {
    // Fail-closed: an unpublished record is indistinguishable from absent.
    throw new ApiError({ status: 404, message: "নথিটি পাওয়া যায়নি।" });
  }
  return { success: true, data: report };
}

export function submitReport<TPayload, TResult>(payload: TPayload) {
  return apiRequest<ApiSuccessResponse<TResult>>("reports", {
    method: "POST",
    body: payload,
    revalidate: false,
  });
}

/**
 * Private case tracking. The secret token travels in the
 * `X-Report-Token` header — never in the URL query string, where it would
 * persist in browser history, proxy logs and Referer headers.
 */
export async function getReportByCase(
  caseId: string,
  token: string,
): Promise<ApiSuccessResponse<CaseTrackResult>> {
  const payload = await apiRequest<unknown>(
    `reports/track/${encodeURIComponent(caseId)}`,
    {
      headers: { "X-Report-Token": token },
      revalidate: false,
      cache: "no-store",
    },
  );
  const record = parseDataRecord(payload) ?? {};
  const timeline = adaptTimeline(record.timeline).map((entry) => ({
    id: entry.id,
    status: entry.kind ?? entry.status,
    note: entry.label ?? entry.note ?? "",
    at: entry.at,
  }));
  const messages = asArray(record.messages)
    .map((entry) => {
      const item = asRecord(entry);
      const body = pickString(item, "body", "message", "text");
      if (!item || !body) return null;
      const sender = pickString(item, "from", "sender", "authorRole", "role");
      return {
        id: pickString(item, "id", "_id") ?? "",
        from: (sender === "reporter" ? "reporter" : "moderator") as
          | "moderator"
          | "reporter",
        body,
        at: pickString(item, "at", "createdAt") ?? "",
      };
    })
    .filter((item): item is NonNullable<typeof item> => item !== null);
  const statusRaw = pickString(record, "status") ?? "submitted";
  return {
    success: true,
    data: {
      caseId: pickString(record, "caseId") ?? caseId,
      status: (statusRaw === "received"
        ? "submitted"
        : statusRaw) as ReportStatus,
      verificationLevel: (pickString(record, "verificationLevel") ??
        "unverified") as VerificationLevel,
      enableAnonymousInbox: record.enableAnonymousInbox === true,
      category: pickString(record, "category") ?? "",
      area: pickString(record, "area") ?? "",
      incidentDate: pickString(record, "incidentDate") ?? null,
      submittedAt: pickString(record, "submittedAt", "createdAt") ?? "",
      updatedAt: pickString(record, "updatedAt") ?? "",
      publishedAt: pickString(record, "publishedAt") ?? null,
      publicTitle: pickString(record, "publicTitle", "title") ?? null,
      moderatorNote: pickString(record, "moderatorNote") ?? null,
      timeline,
      messages,
    },
  };
}

export type TrackMessage = CaseTrackResult["messages"][number];

/**
 * Reporter reply in the anonymous inbox (audit 08-F1).
 * Contract: POST reports/track/{caseId}/messages, token in the
 * X-Report-Token header (never the URL), body { body }.
 */
export async function sendTrackMessage(
  caseId: string,
  token: string,
  body: string,
): Promise<ApiSuccessResponse<TrackMessage | null>> {
  const payload = await apiRequest<unknown>(
    `reports/track/${encodeURIComponent(caseId)}/messages`,
    {
      method: "POST",
      body: { body },
      headers: { "X-Report-Token": token },
      revalidate: false,
      cache: "no-store",
    },
  );
  const record = parseDataRecord(payload);
  const item = record ? (asRecord(record.message) ?? record) : null;
  const text = item ? pickString(item, "body", "message", "text") : undefined;
  return {
    success: true,
    data:
      item && text
        ? {
            id: pickString(item, "id", "_id") ?? "",
            from: "reporter" as const,
            body: text,
            at: pickString(item, "at", "createdAt") ?? "",
          }
        : null,
  };
}

/**
 * Institution right-to-reply (staff-recorded on the institution's
 * behalf). Canonical contract:
 *   POST reports/{reportId}/institution-responses
 *   body: { body, institutionId?, institutionSlug?, institutionName?,
 *           verified }
 * The response is linked to the report (and its institution) and is
 * returned inside the public report's `responses` array.
 */
export type InstitutionResponsePayload = {
  body: string;
  institutionId?: string;
  institutionSlug?: string;
  institutionName?: string;
  verified: boolean;
};

export async function createInstitutionResponse(
  reportId: string,
  payload: InstitutionResponsePayload,
): Promise<ApiSuccessResponse<InstitutionResponse>> {
  const response = await apiRequest<unknown>(
    `reports/${encodeURIComponent(reportId)}/institution-responses`,
    {
      method: "POST",
      body: payload,
      revalidate: false,
      includeSession: true,
    },
  );
  const record = parseDataRecord(response);
  const adapted = adaptInstitutionResponse(record);
  return {
    success: true,
    data: adapted
      ? withResponseStatus(adapted, record)
      : {
          id: "",
          institutionId: payload.institutionId ?? "",
          institutionSlug: payload.institutionSlug,
          institutionName: payload.institutionName,
          reportId,
          body: payload.body,
          respondedAt: new Date().toISOString(),
          verified: payload.verified,
          // The backend always creates responses as published.
          status: "published" as const,
        },
  };
}

/**
 * `adaptInstitutionResponse` (lib/api) drops the staff-only
 * hide/publish `status` (and infers `verified` from it); overlay both
 * from the raw staff payload so callers see the real state.
 */
function withResponseStatus(
  adapted: InstitutionResponse,
  record: ReturnType<typeof parseDataRecord>,
  fallbackStatus?: InstitutionResponseStatus,
): InstitutionResponse {
  const status: InstitutionResponseStatus | undefined =
    record?.status === "published" || record?.status === "hidden"
      ? record.status
      : fallbackStatus;
  return {
    ...adapted,
    ...(status ? { status } : {}),
    ...(typeof record?.verified === "boolean"
      ? { verified: record.verified }
      : {}),
  };
}

/**
 * Hide or re-publish an institution response (staff, backend
 * `PATCH institution-responses/:id`, body `{ status }`). Hidden
 * responses disappear from every public payload but stay visible to
 * staff on the moderation detail. Backend scope errors (another
 * moderator's report) arrive as Bengali `ApiError`s for
 * `userFacingError`.
 */
export async function setInstitutionResponseVisibility(
  responseId: string,
  status: InstitutionResponseStatus,
): Promise<ApiSuccessResponse<InstitutionResponse>> {
  const response = await apiRequest<unknown>(
    `institution-responses/${encodeURIComponent(responseId)}`,
    {
      method: "PATCH",
      body: { status },
      revalidate: false,
      includeSession: true,
    },
  );
  const record = parseDataRecord(response);
  const adapted = adaptInstitutionResponse(record);
  if (!adapted || !adapted.id) {
    throw new ApiError({
      status: 502,
      message:
        "সার্ভার থেকে সঠিক উত্তর পাওয়া যায়নি। পাতাটি নতুন করে লোড করে আবার চেষ্টা করুন।",
      code: "INSTITUTION_RESPONSE_INVALID",
    });
  }
  return {
    success: true,
    data: withResponseStatus(adapted, record, status),
  };
}
