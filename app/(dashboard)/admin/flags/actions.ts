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
