import "server-only";
import { apiRequest } from "@/services/_shared/server-api-client";
import { parseDataRecord, parseListEnvelope } from "@/services/_shared/envelope";
import { adaptAppeal } from "@/lib/api/adapters";
import type { AppealReason, AppealStatus } from "@/lib/domain/enums";
import type {
  ApiListResponse,
  ApiSuccessResponse,
  Appeal,
} from "@/services/_shared/types";

/**
 * Canonical appeal contract (frontend enum values — the backend must
 * accept exactly these):
 *   reason: incorrect_info | privacy_risk | institution_response | other
 *   status: received | in_review | upheld | rejected
 *   create body: { caseId, reason, description, contactEmail? }
 *   decision body: { status: in_review|upheld|rejected, resolution? }
 * Legacy backend spellings in responses are normalised by adaptAppeal.
 */
export type AppealListParams = {
  page?: number;
  limit?: number;
  status?: AppealStatus | AppealStatus[];
  reason?: AppealReason | AppealReason[];
  search?: string;
};

export type AppealSubmitPayload = {
  caseId: string;
  reason: AppealReason;
  description: string;
  contactEmail?: string;
};

export async function getAppeals(
  params: AppealListParams = {},
): Promise<ApiListResponse<Appeal>> {
  const payload = await apiRequest<unknown>("appeals", {
    query: params,
    tags: ["appeals"],
    revalidate: false,
    cache: "no-store",
    includeSession: true,
  });
  const { items, meta } = parseListEnvelope(payload, ["appeals"]);
  return {
    success: true,
    data: items.map(adaptAppeal).filter((appeal) => appeal.id !== ""),
    meta,
  };
}

export async function getAppealById(
  id: string,
): Promise<ApiSuccessResponse<Appeal>> {
  const payload = await apiRequest<unknown>(
    `appeals/${encodeURIComponent(id)}`,
    { revalidate: false, cache: "no-store", includeSession: true },
  );
  return { success: true, data: adaptAppeal(parseDataRecord(payload)) };
}

export async function submitAppeal(
  payload: AppealSubmitPayload,
): Promise<ApiSuccessResponse<Appeal>> {
  const response = await apiRequest<unknown>("appeals", {
    method: "POST",
    body: payload,
    revalidate: false,
  });
  return { success: true, data: adaptAppeal(parseDataRecord(response)) };
}

export async function updateAppealStatus(
  appealId: string,
  payload: { status: "in_review" | "upheld" | "rejected"; resolution?: string },
): Promise<ApiSuccessResponse<Appeal>> {
  const response = await apiRequest<unknown>(
    `appeals/${encodeURIComponent(appealId)}/status`,
    { method: "PATCH", body: payload, revalidate: false, includeSession: true },
  );
  return { success: true, data: adaptAppeal(parseDataRecord(response)) };
}
