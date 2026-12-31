"use server";

import { revalidatePath, revalidateTag } from "next/cache";
import { z } from "zod";
import { getAppealById, updateAppealStatus, type Appeal } from "@/services";
import { userFacingError } from "@/services/_shared/api-error";
import { assertCapability } from "@/lib/auth/dal";
import { REPORT_STATUS_META, type ReportStatus } from "@/lib/domain/enums";

export type AppealDecisionStatus = "in_review" | "upheld" | "rejected";

const appealDecisionSchema = z.object({
  appealId: z.string().trim().min(1).max(128),
  status: z.enum(["in_review", "upheld", "rejected"]),
  resolution: z.string().trim().max(2000).optional(),
  reportAction: z.enum(["remove", "redact_review", "none"]).optional(),
});

export async function updateAppealStatusAction(
  appealId: string,
  status: AppealDecisionStatus,
  resolution?: string,
  reportAction?: "remove" | "redact_review" | "none"
) {
  const parsed = appealDecisionSchema.safeParse({ appealId, status, resolution, reportAction });
  if (parsed.success && parsed.data.status === "upheld" && !parsed.data.reportAction) {
    return {
      success: false,
      error: "আপিল গ্রহণে নথির কী হবে তা বেছে নিন।",
    };
  }
  if (!parsed.success) {
    return { success: false, error: "সিদ্ধান্তটি সঠিক নয়। তথ্য যাচাই করে আবার চেষ্টা করুন।" };
  }
  try {
    await assertCapability("appeal:handle");
    const result = await updateAppealStatus(parsed.data.appealId, {
      status: parsed.data.status,
      resolution: parsed.data.resolution,
      // Backend rejects reportAction unless upheld — only forward it then.
      reportAction:
        parsed.data.status === "upheld" ? parsed.data.reportAction : undefined,
    });

    revalidatePath("/admin/appeals");
    revalidateTag("appeals", { expire: 0 });

    const effect = result.data.reportEffect;
    const effectLabel = effect
      ? REPORT_STATUS_META[effect.to as ReportStatus]?.label
      : undefined;
    const effectNote =
      parsed.data.status === "upheld" && effect && effect.from !== effect.to
        ? ` নথিটি এখন “${effectLabel ?? "নতুন"}” অবস্থায়।`
        : "";
    const mailNote =
      result.data.notification === "sent"
        ? " সিদ্ধান্তের ইমেইল পাঠানো হয়েছে।"
        : result.data.notification === "not_configured"
          ? " ইমেইল সেবা চালু নেই — আবেদনকারীকে ইমেইলে জানানো যায়নি।"
          : result.data.notification === "failed"
            ? " সিদ্ধান্তের ইমেইল পাঠানো ব্যর্থ হয়েছে।"
            : result.data.notification === "skipped_no_recipient"
              ? " আবেদনকারীর ইমেইল নেই — ইমেইলে জানানো যায়নি।"
              : "";
    return {
      success: true,
      message: `স্ট্যাটাস আপডেট হয়েছে।${effectNote}${mailNote}`,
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
