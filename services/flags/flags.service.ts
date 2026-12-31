import "server-only";
import { apiRequest } from "@/services/_shared/server-api-client";
import { asRecord, parseDataRecord, parseListEnvelope, pickString } from "@/services/_shared/envelope";
import { adaptFlag } from "@/lib/api/adapters";
import type { FlagReason, FlagStatus } from "@/lib/domain/enums";
import type {
  ApiListResponse,
  ApiSuccessResponse,
  Flag,
} from "@/services/_shared/types";

/**
 * Canonical flag contract (frontend enum values — the backend must
 * accept exactly these):
 *   reason: privacy_leak | misinformation | threat | harassment |
 *           copyright | other
 *   status: open | reviewed | actioned | dismissed
 *   create body: { reportId, reportSlug, caseId, reason, detail?,
 *                  contactEmail? }
 *   decision body: { status: reviewed|actioned|dismissed, resolution? }
 * Legacy backend spellings in responses are normalised by adaptFlag.
 */
export type FlagListParams = {
  page?: number;
  limit?: number;
  status?: FlagStatus;
  reason?: FlagReason;
  search?: string;
};

export type FlagSubmitPayload = {
  reportId: string;
  reportSlug: string;
  caseId: string;
  reason: FlagReason;
  detail?: string;
  contactEmail?: string;
};

export async function getFlags(
  params: FlagListParams = {},
): Promise<ApiListResponse<Flag>> {
  const payload = await apiRequest<unknown>("flags", {
    query: params,
    tags: ["flags"],
    revalidate: false,
    cache: "no-store",
    includeSession: true,
  });
  const { items, meta } = parseListEnvelope(payload, ["flags"]);
  return {
    success: true,
    data: items.map(adaptFlag).filter((flag) => flag.id !== ""),
    meta,
  };
}

export async function submitFlag(
  payload: FlagSubmitPayload,
): Promise<ApiSuccessResponse<Flag>> {
  const response = await apiRequest<unknown>("flags", {
    method: "POST",
    body: payload,
    revalidate: false,
  });
  return { success: true, data: adaptFlag(parseDataRecord(response)) };
}

export type FlagDecisionResult = Flag & {
  reportEffect?: { from: string; to: string } | null;
};

export async function updateFlagStatus(
  flagId: string,
  payload: {
    status: "reviewed" | "actioned" | "dismissed";
    resolution?: string;
    /** Only with actioned; backend rejects it otherwise. */
    reportAction?: "remove" | "redact_review" | "none";
  },
): Promise<ApiSuccessResponse<FlagDecisionResult>> {
  const response = await apiRequest<unknown>(
    `flags/${encodeURIComponent(flagId)}/status`,
    { method: "PATCH", body: payload, revalidate: false, includeSession: true },
  );
  const record = parseDataRecord(response);
  const effect = asRecord(record?.reportEffect);
  return {
    success: true,
    data: {
      ...adaptFlag(record),
      reportEffect: effect
        ? { from: pickString(effect, "from") ?? "", to: pickString(effect, "to") ?? "" }
        : null,
    },
  };
}
