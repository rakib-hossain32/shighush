import "server-only";
import { apiRequest } from "@/services/_shared/server-api-client";
import { parseDataRecord, parseListEnvelope } from "@/services/_shared/envelope";
import { adaptEvidenceRecord } from "@/lib/api/adapters";
import type {
  ApiListResponse,
  ApiSuccessResponse,
  EvidenceRecord,
} from "@/services/_shared/types";

/**
 * Evidence access is never anonymous:
 *  - staff calls carry the session JWT (`includeSession`),
 *  - reporter uploads carry the one-time secret token in the
 *    `X-Report-Token` header (never in the URL).
 * All calls go through the shared server API client (timeout, typed
 * errors, canonical base URL) — no direct browser-to-backend fetch.
 */

export type EvidenceUploadAuth =
  | { kind: "report-token"; token: string }
  | { kind: "staff" };

export async function getReportEvidence(
  reportId: string,
): Promise<ApiListResponse<EvidenceRecord>> {
  const payload = await apiRequest<unknown>(
    `reports/${encodeURIComponent(reportId)}/evidence`,
    {
      includeSession: true,
      revalidate: false,
      cache: "no-store",
    },
  );
  const { items, meta } = parseListEnvelope(payload, ["evidence"]);
  return {
    success: true,
    data: items
      .map(adaptEvidenceRecord)
      .filter((item): item is EvidenceRecord => item !== null),
    meta,
  };
}

export function uploadEvidence(
  reportId: string,
  file: File,
  auth: EvidenceUploadAuth,
) {
  const formData = new FormData();
  formData.append("file", file, file.name);
  return apiRequest<ApiSuccessResponse<EvidenceRecord>>(
    `reports/${encodeURIComponent(reportId)}/evidence`,
    {
      method: "POST",
      body: formData,
      revalidate: false,
      // Uploads of up to 10 MB need a longer budget than a JSON read.
      timeoutMs: 60_000,
      ...(auth.kind === "staff"
        ? { includeSession: true }
        : { headers: { "X-Report-Token": auth.token } }),
    },
  );
}

export type EvidenceVerifyPayload = {
  verified: boolean;
  visibility?: "private" | "redacted_public";
  note?: string;
};

export async function verifyEvidence(
  evidenceId: string,
  payload: EvidenceVerifyPayload,
): Promise<ApiSuccessResponse<EvidenceRecord | null>> {
  const response = await apiRequest<unknown>(
    `evidence/${encodeURIComponent(evidenceId)}/verify`,
    {
      method: "PATCH",
      body: payload,
      revalidate: false,
      includeSession: true,
    },
  );
  return {
    success: true,
    data: adaptEvidenceRecord(parseDataRecord(response)),
  };
}

export function deleteEvidence(evidenceId: string) {
  return apiRequest<ApiSuccessResponse<void>>(
    `evidence/${encodeURIComponent(evidenceId)}`,
    {
      method: "DELETE",
      revalidate: false,
      includeSession: true,
    },
  );
}
