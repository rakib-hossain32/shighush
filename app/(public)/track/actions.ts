"use server";

import { redirect } from "next/navigation";
import { z } from "zod";

import { clearTrackToken, storeTrackToken } from "@/lib/track/track-session";

const trackInputSchema = z.object({
  caseId: z
    .string()
    .trim()
    .min(1, "অনুগ্রহ করে আপনার Case ID লিখুন")
    .max(64, "Case ID সঠিক নয় — যাচাই করে আবার লিখুন"),
  token: z
    .string()
    .trim()
    .min(8, "অনুগ্রহ করে জমা দেওয়ার সময় প্রাপ্ত Secret Token লিখুন")
    .max(512, "Secret Token সঠিক নয় — যাচাই করে আবার লিখুন"),
});

export type BeginTrackingResult = { error?: string };

/**
 * Stores the secret token in an httpOnly cookie and redirects to the
 * token-free tracking URL. The token is never placed in the URL.
 */
export async function beginTrackingAction(input: {
  caseId: string;
  token: string;
}): Promise<BeginTrackingResult> {
  const parsed = trackInputSchema.safeParse(input);
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "তথ্য যাচাই করে আবার চেষ্টা করুন।" };
  }
  await storeTrackToken(parsed.data.caseId, parsed.data.token);
  redirect(`/track/${encodeURIComponent(parsed.data.caseId)}`);
}

/** Form-action variant for the token prompt on the tracking detail page. */
export async function beginTrackingFormAction(formData: FormData): Promise<void> {
  const caseId = String(formData.get("caseId") ?? "");
  const token = String(formData.get("token") ?? "");
  const parsed = trackInputSchema.safeParse({ caseId, token });
  if (!parsed.success) {
    redirect(`/track/${encodeURIComponent(caseId.trim() || "unknown")}`);
  }
  await storeTrackToken(parsed.data.caseId, parsed.data.token);
  redirect(`/track/${encodeURIComponent(parsed.data.caseId)}`);
}

export async function clearTrackingAction(caseId: string): Promise<void> {
  await clearTrackToken(caseId);
  redirect("/track");
}
