"use server";

import { z } from "zod";

import { FLAG_REASONS } from "@/lib/domain/enums";
import { submitFlag } from "@/services/flags/flags.service";
import { userFacingError } from "@/services/_shared/api-error";

const flagSchema = z.object({
  reportId: z.string().trim().min(1).max(128),
  reportSlug: z.string().trim().min(1).max(200),
  caseId: z.string().trim().min(1).max(64),
  reason: z.enum(FLAG_REASONS, {
    errorMap: () => ({ message: "ফ্ল্যাগের কারণ বেছে নিন" }),
  }),
  detail: z
    .string()
    .trim()
    .max(1000, "বিবরণটি ১০০০ অক্ষরের মধ্যে রাখুন")
    .optional(),
  contactEmail: z
    .string()
    .trim()
    .email("সঠিক ইমেইল প্রদান করুন")
    .optional()
    .or(z.literal("")),
});

export type SubmitFlagInput = z.infer<typeof flagSchema>;

export async function submitFlagAction(input: SubmitFlagInput) {
  const parsed = flagSchema.safeParse(input);
  if (!parsed.success) {
    return {
      success: false,
      error:
        parsed.error.issues[0]?.message ??
        "ফর্মের তথ্য যাচাই করে আবার চেষ্টা করুন।",
    };
  }
  try {
    await submitFlag({
      reportId: parsed.data.reportId,
      reportSlug: parsed.data.reportSlug,
      caseId: parsed.data.caseId,
      reason: parsed.data.reason,
      detail: parsed.data.detail || undefined,
      contactEmail: parsed.data.contactEmail || undefined,
    });
    return {
      success: true,
      message:
        "আপনার আপত্তি মডারেশন টিমের কাছে পৌঁছেছে। গোপনীয়তা-সংক্রান্ত আপত্তি অগ্রাধিকার পায়।",
    };
  } catch (error) {
    console.error("submitFlagAction error:", error);
    return {
      success: false,
      error: userFacingError(
        error,
        "আপত্তি পাঠানো যায়নি। ইন্টারনেট সংযোগ পরীক্ষা করে আবার চেষ্টা করুন।",
      ),
    };
  }
}
