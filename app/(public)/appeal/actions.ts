"use server";

import { z } from "zod";
import { submitAppeal } from "@/services";
import { userFacingError } from "@/services/_shared/api-error";

/**
 * Appeal submission schema with validation
 */
const appealSchema = z.object({
  caseId: z.string().min(1, "Case ID প্রয়োজন"),
  reason: z.enum([
    "incorrect_info",
    "privacy_risk",
    "institution_response",
    "other",
  ]),
  description: z
    .string()
    .min(20, "কমপক্ষে ২০টি অক্ষর লিখুন")
    .max(2000, "সর্বোচ্চ ২০০০ অক্ষর"),
  contactEmail: z.string().email("সঠিক ইমেইল প্রদান করুন").optional().or(z.literal("")),
});

export type AppealFormInput = z.infer<typeof appealSchema>;

/**
 * Server action to submit appeal
 */
export async function submitAppealAction(input: AppealFormInput) {
  try {
    // Validate input
    const validated = appealSchema.parse(input);

    // contactEmail is sent explicitly so the backend stores it for the
    // decision notification; it is never shown publicly.
    const response = await submitAppeal({
      caseId: validated.caseId.trim(),
      reason: validated.reason,
      description: validated.description,
      contactEmail: validated.contactEmail?.trim() || undefined,
    });

    return {
      success: true,
      data: {
        id: response.data.id,
        caseId: response.data.caseId || validated.caseId,
        status: response.data.status,
        contactEmailStored: Boolean(validated.contactEmail?.trim()),
      },
      message: "আপিল সফলভাবে জমা হয়েছে",
    };
  } catch (error) {
    console.error("Appeal submission error:", error);

    if (error instanceof z.ZodError) {
      return {
        success: false,
        error: error.issues[0]?.message || "ফর্মের তথ্য যাচাই করে আবার চেষ্টা করুন।",
      };
    }

    return {
      success: false,
      error: userFacingError(
        error,
        "আপিল জমা দেওয়া যায়নি। ইন্টারনেট সংযোগ পরীক্ষা করে আবার চেষ্টা করুন।",
      ),
    };
  }
}
