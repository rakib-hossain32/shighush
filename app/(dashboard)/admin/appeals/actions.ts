"use server";

import { revalidatePath, revalidateTag } from "next/cache";
import { z } from "zod";
import { getAppealById, updateAppealStatus, type Appeal } from "@/services";
import { userFacingError } from "@/services/_shared/api-error";
import { assertCapability } from "@/lib/auth/dal";

export type AppealDecisionStatus = "in_review" | "upheld" | "rejected";

const appealDecisionSchema = z.object({
  appealId: z.string().trim().min(1).max(128),
  status: z.enum(["in_review", "upheld", "rejected"]),
  resolution: z.string().trim().max(2000).optional(),
});

export async function updateAppealStatusAction(
  appealId: string,
  status: AppealDecisionStatus,
  resolution?: string
) {
  const parsed = appealDecisionSchema.safeParse({ appealId, status, resolution });
  if (!parsed.success) {
    return { success: false, error: "সিদ্ধান্তটি সঠিক নয়। তথ্য যাচাই করে আবার চেষ্টা করুন।" };
  }
  try {
    await assertCapability("appeal:handle");
    await updateAppealStatus(parsed.data.appealId, {
      status: parsed.data.status,
      resolution: parsed.data.resolution,
    });

    revalidatePath("/admin/appeals");
    revalidateTag("appeals", { expire: 0 });

    return {
      success: true,
      message: "স্ট্যাটাস আপডেট হয়েছে",
    };
  } catch (error) {
    console.error("Appeal status update error:", error);

    return {
      success: false,
      error: userFacingError(
        error,
        "স্ট্যাটাস আপডেট করা যায়নি। আবার চেষ্টা করুন।",
      ),
    };
  }
}

/** Fresh appeal detail (incl. contactEmail) when the sheet opens. */
export async function getAppealDetailAction(
  appealId: string,
): Promise<{ success: boolean; data?: Appeal; error?: string }> {
  const parsed = z.string().trim().min(1).max(128).safeParse(appealId);
  if (!parsed.success) return { success: false, error: "আপিলটি পাওয়া যায়নি।" };
  try {
    await assertCapability("appeal:handle");
    const response = await getAppealById(parsed.data);
    return { success: true, data: response.data };
  } catch (error) {
    console.error("getAppealDetailAction error:", error);
    return {
      success: false,
      error: userFacingError(error, "আপিলের বিস্তারিত লোড করা যায়নি।"),
    };
  }
}
