"use server";

import { revalidatePath, revalidateTag } from "next/cache";
import { z } from "zod";

import { assertCapability } from "@/lib/auth/dal";
import { updateFlagStatus } from "@/services";
import { userFacingError } from "@/services/_shared/api-error";

export type FlagActionState = { ok?: boolean; error?: string };

const flagDecisionSchema = z.object({
  flagId: z.string().trim().min(1).max(128),
  status: z.enum(["reviewed", "actioned", "dismissed"]),
  resolution: z.string().trim().max(1000).optional(),
});

export async function updateFlagStatusAction(
  flagId: string,
  status: string,
  resolution?: string,
): Promise<FlagActionState> {
  const parsed = flagDecisionSchema.safeParse({ flagId, status, resolution });
  if (!parsed.success) return { error: "সিদ্ধান্তটি সঠিক নয়।" };
  try {
    await assertCapability("flag:handle");
    await updateFlagStatus(parsed.data.flagId, {
      status: parsed.data.status,
      resolution: parsed.data.resolution,
    });
  } catch (error) {
    console.error("updateFlagStatusAction error:", error);
    return {
      error: userFacingError(error, "ফ্ল্যাগের অবস্থা বদলানো যায়নি। আবার চেষ্টা করুন।"),
    };
  }
  revalidatePath("/admin/flags");
  revalidateTag("flags", { expire: 0 });
  return { ok: true };
}

export type BulkFlagActionState = {
  ok?: boolean;
  error?: string;
  /** How many flags actually changed / failed, for honest partial reporting. */
  succeeded?: number;
  failed?: number;
};

const bulkFlagDecisionSchema = z.object({
  flagIds: z.array(z.string().trim().min(1).max(128)).min(1).max(50),
  status: z.enum(["reviewed", "dismissed"]),
});

/**
 * Bulk flag decision without a bulk backend endpoint: the existing
 * per-flag PATCH is looped sequentially server-side (never in parallel, so
 * a partial failure cannot race itself), and the caller is told exactly
 * how many succeeded and how many failed.
 */
export async function bulkUpdateFlagStatusAction(
  flagIds: string[],
  status: string,
): Promise<BulkFlagActionState> {
  const parsed = bulkFlagDecisionSchema.safeParse({
    flagIds: [...new Set(flagIds)],
    status,
  });
  if (!parsed.success) return { error: "সিদ্ধান্তটি সঠিক নয়।" };
  try {
    await assertCapability("flag:handle");
  } catch (error) {
    console.error("bulkUpdateFlagStatusAction error:", error);
    return {
      error: userFacingError(error, "ফ্ল্যাগের অবস্থা বদলানো যায়নি। আবার চেষ্টা করুন।"),
    };
  }

  let succeeded = 0;
  let failed = 0;
  for (const flagId of parsed.data.flagIds) {
    try {
      await updateFlagStatus(flagId, { status: parsed.data.status });
      succeeded += 1;
    } catch (error) {
      console.error(`bulkUpdateFlagStatusAction flag ${flagId} error:`, error);
      failed += 1;
    }
  }

  revalidatePath("/admin/flags");
  revalidateTag("flags", { expire: 0 });
  return { ok: failed === 0, succeeded, failed };
}
