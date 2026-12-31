"use server";

import { redirect } from "next/navigation";
import { z } from "zod";

import {
  clearTrackToken,
  readTrackToken,
  storeTrackToken,
} from "@/lib/track/track-session";
import { sendTrackMessage } from "@/services/reports/reports.service";
import { userFacingError } from "@/services/_shared/api-error";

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

export async function clearTrackingAction(caseId: string): Promise<void> {
  await clearTrackToken(caseId);
  redirect("/track");
}

const trackMessageSchema = z.object({
  caseId: z.string().trim().min(1).max(64),
  body: z
    .string()
    .trim()
    .min(5, "উত্তরটি অন্তত ৫ অক্ষরে লিখুন।")
    .max(3000, "উত্তরটি ৩০০০ অক্ষরের মধ্যে রাখুন।"),
});

export type SendTrackMessageResult = { error?: string; success?: boolean };

/**
 * Sends the reporter's inbox reply. The secret token is read from the
 * httpOnly cookie server-side; the browser never handles it.
 */
export async function sendTrackMessageAction(input: {
  caseId: string;
  body: string;
}): Promise<SendTrackMessageResult> {
  const parsed = trackMessageSchema.safeParse(input);
  if (!parsed.success) {
    return {
      error:
        parsed.error.issues[0]?.message ??
        "উত্তরটি যাচাই করে আবার পাঠান।",
    };
  }
  const token = await readTrackToken(parsed.data.caseId);
  if (!token) {
    return {
      error:
        "এই ডিভাইসে সংরক্ষিত টোকেন পাওয়া যায়নি। Case ID ও Secret Token দিয়ে আবার প্রবেশ করুন।",
    };
  }
  try {
    await sendTrackMessage(parsed.data.caseId, token, parsed.data.body);
    return { success: true };
  } catch (error) {
    return {
      error: userFacingError(
        error,
        "উত্তরটি পাঠানো যায়নি। ইন্টারনেট সংযোগ পরীক্ষা করে আবার চেষ্টা করুন।",
      ),
    };
  }
}
