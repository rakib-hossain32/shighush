"use server";

import { revalidatePath, revalidateTag } from "next/cache";
import { redirect } from "next/navigation";
import { isReviewable } from "@/lib/domain/moderation";

import { assertCapability } from "@/lib/auth/dal";
import { moderationDecisionSchema } from "@/lib/domain/schemas";
import type { Capability } from "@/lib/auth/permissions";
import {
  updateReportStatus,
  assignReport,
  redactReport,
  getModerationReport,
  createInstitutionResponse,
  setInstitutionResponseVisibility,
  verifyEvidence,
  deleteEvidence,
} from "@/services";
import { z } from "zod";
import { userFacingError } from "@/services/_shared/api-error";

export type ModerationState = {
  ok?: boolean;
  error?: string;
  fieldErrors?: Record<string, string>;
};

/** `report:remove` is Admin-only; the others are open to Moderators. See `permissions.ts`. */
const CAPABILITY_BY_DECISION: Record<string, Capability> = {
  publish: "report:publish",
  request_info: "report:review",
  reject: "report:review",
  remove: "report:remove",
  // Published-report transitions are Admin-only in the backend policy.
  resolve: "report:remove",
  archive: "report:remove",
};

export async function submitModerationDecision(
  _previous: ModerationState,
  formData: FormData,
): Promise<ModerationState> {
  const raw = {
    reportId: String(formData.get("reportId") ?? ""),
    decision: String(formData.get("decision") ?? ""),
    publicNarrative: String(formData.get("publicNarrative") ?? "") || undefined,
    expectedUpdatedAt: String(formData.get("expectedUpdatedAt") ?? "") || undefined,
    verificationLevel: formData.get("verificationLevel")
      ? String(formData.get("verificationLevel"))
      : undefined,
    publicTitle: formData.get("publicTitle")
      ? String(formData.get("publicTitle"))
      : undefined,
    publicSummary: formData.get("publicSummary")
      ? String(formData.get("publicSummary"))
      : undefined,
    redactionNotes: formData.get("redactionNotes")
      ? String(formData.get("redactionNotes"))
      : undefined,
    moderatorNote: formData.get("moderatorNote")
      ? String(formData.get("moderatorNote"))
      : undefined,
    piiAttested: formData.get("piiAttested") === "on",
    piiOverrideReason:
      String(formData.get("piiOverrideReason") ?? "").trim() || undefined,
    institutionId: (() => {
      const value = String(formData.get("institutionId") ?? "");
      if (value === "__keep__" || value === "") return undefined;
      if (value === "__none__") return null;
      return value;
    })(),
  };

  const parsed = moderationDecisionSchema.safeParse(raw);
  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      const key = issue.path.join(".") || "form";
      fieldErrors[key] ??= issue.message;
    }
    return { error: "সিদ্ধান্তটি সংরক্ষণ করা যায়নি", fieldErrors };
  }

  const capability = CAPABILITY_BY_DECISION[parsed.data.decision];
  try {
    const session = await assertCapability(capability);
    const current = await getModerationReport(parsed.data.reportId);
    if (!current?.data) return { error: "নথিটি পাওয়া যায়নি।" };
    if (session.role !== "Admin" && current.data.assignedTo?.id !== session.userId) return { error: "এই নথির দায়িত্ব আপনার কাছে নেই।" };
    if (
      !["remove", "resolve", "archive"].includes(parsed.data.decision) &&
      !isReviewable(current.data)
    )
      return { error: "এই নথির পর্যালোচনা শেষ হয়েছে। আবার প্রকাশ করা যাবে না।" };
    if (
      ["resolve", "archive"].includes(parsed.data.decision) &&
      current.data.status !== "published"
    )
      return { error: "শুধু প্রকাশিত নথি সমাধানকৃত বা আর্কাইভ করা যাবে।" };
  } catch (error) {
    const message = error instanceof Error ? error.message : "";
    return {
      error: message.startsWith("FORBIDDEN")
        ? "এই সিদ্ধান্ত নেওয়ার অনুমতি আপনার নেই। একজন অ্যাডমিনের সঙ্গে যোগাযোগ করুন।"
        : "সেশনের মেয়াদ শেষ হয়েছে। আবার লগইন করুন।",
    };
  }

  try {
    await updateReportStatus(parsed.data.reportId, {
      decision: parsed.data.decision,
      publicNarrative: parsed.data.publicNarrative,
      expectedUpdatedAt: parsed.data.expectedUpdatedAt,
      verificationLevel: parsed.data.verificationLevel,
      publicTitle: parsed.data.publicTitle,
      publicSummary: parsed.data.publicSummary,
      redactionNotes: parsed.data.redactionNotes,
      moderatorNote: parsed.data.moderatorNote,
      piiAttested: parsed.data.piiAttested === true,
      piiOverrideReason: parsed.data.piiOverrideReason,
      institutionId: parsed.data.institutionId,
    });
  } catch (err: unknown) {
    console.error("submitModerationDecision error:", err);
    return {
      error: userFacingError(
        err,
        "সার্ভারে সিদ্ধান্ত সংরক্ষণ করা যায়নি। আবার চেষ্টা করুন।",
      ),
    };
  }

  revalidatePath("/admin/reports");
  revalidatePath(`/admin/reports/${parsed.data.reportId}`);
  revalidatePath("/admin");
  revalidatePath("/reports");

  revalidateTag("reports", { expire: 0 });
  revalidateTag(`report:${parsed.data.reportId}`, { expire: 0 });
  redirect(`/admin/reports?notice=${parsed.data.decision}`);
}

/** Only an admin may choose or clear a report's assigned moderator. */
export async function assignModerator(_previous: ModerationState, formData: FormData): Promise<ModerationState> {
  try {
    await assertCapability("user:write");
    const reportId = String(formData.get("reportId") ?? "");
    const moderatorId = String(formData.get("moderatorId") ?? "");
    if (!/^[a-f0-9]{24}$/i.test(reportId)) return { error: "নথিটি পাওয়া যায়নি।" };
    await assignReport(reportId, moderatorId || null);
    revalidatePath("/admin/reports");
    revalidatePath(`/admin/reports/${reportId}`);
    revalidateTag("moderation-queue", { expire: 0 });
    revalidateTag(`report:${reportId}`, { expire: 0 });
    return { ok: true };
  } catch (error) {
    console.error("assignModerator error:", error);
    return {
      error:
        error instanceof Error && error.message.startsWith("FORBIDDEN")
          ? "শুধু অ্যাডমিন মডারেটর নির্বাচন করতে পারবেন।"
          : userFacingError(
              error,
              "মডারেটর নির্বাচন করা যায়নি। আবার চেষ্টা করুন।",
            ),
    };
  }
}

/** Redacts sensitive information from narrative (assigned moderator or Admin). */
export async function redactReportAction(
  reportId: string,
  narrative: string,
  redactionNotes?: string,
): Promise<ModerationState> {
  const parsed = z
    .object({
      reportId: z.string().trim().min(1).max(128),
      narrative: z.string().trim().min(20, "রিডাক্ট করা বিবরণ অন্তত ২০ অক্ষরে লিখুন").max(10000),
      redactionNotes: z.string().trim().max(2000).optional(),
    })
    .safeParse({ reportId, narrative, redactionNotes });
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "তথ্য যাচাই করে আবার চেষ্টা করুন।" };
  }
  try {
    const session = await assertCapability("report:redact");
    const current = await getModerationReport(parsed.data.reportId);
    if (!current?.data) return { error: "নথিটি পাওয়া যায়নি।" };
    if (session.role !== "Admin" && current.data.assignedTo?.id !== session.userId) {
      return { error: "এই নথির দায়িত্ব আপনার কাছে নেই।" };
    }
    await redactReport(parsed.data.reportId, {
      narrative: parsed.data.narrative,
      redactionNotes: parsed.data.redactionNotes,
    });
  } catch (err: unknown) {
    console.error("redactReportAction error:", err);
    return {
      error:
        err instanceof Error && err.message.startsWith("FORBIDDEN")
          ? "ব্যক্তিগত তথ্য রিডাক্ট করার অনুমতি নেই।"
          : userFacingError(err, "রিডাকশন সংরক্ষণ করা যায়নি। আবার চেষ্টা করুন।"),
    };
  }

  revalidatePath(`/admin/reports/${parsed.data.reportId}`);
  revalidateTag("reports", { expire: 0 });
  return { ok: true };
}

const institutionResponseSchema = z.object({
  reportId: z.string().trim().min(1).max(128),
  body: z
    .string()
    .trim()
    .min(20, "প্রতিষ্ঠানের জবাব অন্তত ২০ অক্ষরে লিখুন")
    .max(5000, "জবাবটি ৫০০০ অক্ষরের মধ্যে রাখুন"),
  institutionId: z.string().trim().max(128).optional(),
  institutionSlug: z.string().trim().max(200).optional(),
  institutionName: z.string().trim().max(200).optional(),
  verified: z.boolean().default(false),
});

/**
 * Records an institution's right-to-reply against a report. The
 * response is linked to the report's institution and shown on the
 * public timeline; the original report body is never altered.
 */
export async function addInstitutionResponseAction(input: {
  reportId: string;
  body: string;
  institutionId?: string;
  institutionSlug?: string;
  institutionName?: string;
  verified: boolean;
}): Promise<ModerationState> {
  const parsed = institutionResponseSchema.safeParse(input);
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "তথ্য যাচাই করে আবার চেষ্টা করুন।" };
  }
  try {
    await assertCapability("report:review");
    await createInstitutionResponse(parsed.data.reportId, {
      body: parsed.data.body,
      institutionId: parsed.data.institutionId || undefined,
      institutionSlug: parsed.data.institutionSlug || undefined,
      institutionName: parsed.data.institutionName || undefined,
      verified: parsed.data.verified,
    });
  } catch (err: unknown) {
    console.error("addInstitutionResponseAction error:", err);
    return {
      error:
        err instanceof Error && err.message.startsWith("FORBIDDEN")
          ? "জবাব যোগ করার অনুমতি আপনার নেই।"
          : userFacingError(err, "প্রতিষ্ঠানের জবাব সংরক্ষণ করা যায়নি। আবার চেষ্টা করুন।"),
    };
  }
  revalidatePath(`/admin/reports/${parsed.data.reportId}`);
  revalidatePath("/reports");
  revalidateTag("reports", { expire: 0 });
  revalidateTag(`report:${parsed.data.reportId}`, { expire: 0 });
  if (parsed.data.institutionSlug) {
    revalidatePath(`/institutions/${parsed.data.institutionSlug}`);
    revalidateTag(`institution:${parsed.data.institutionSlug}`, { expire: 0 });
  }
  return { ok: true };
}

const institutionResponseVisibilitySchema = z.object({
  reportId: z.string().trim().min(1).max(128),
  responseId: z.string().trim().min(1).max(128),
  status: z.enum(["published", "hidden"]),
  institutionSlug: z.string().trim().max(200).optional(),
});

/**
 * Hide or re-publish an institution's right-to-reply. A hidden
 * response disappears from every public payload but stays visible to
 * staff on this detail page, so the decision is reversible and the
 * record is never erased. Same `report:review` gate as recording a
 * response; backend scope errors (another moderator's report) arrive
 * as Bengali messages for `userFacingError`.
 */
export async function setInstitutionResponseVisibilityAction(input: {
  reportId: string;
  responseId: string;
  status: "published" | "hidden";
  institutionSlug?: string;
}): Promise<ModerationState> {
  const parsed = institutionResponseVisibilitySchema.safeParse(input);
  if (!parsed.success) return { error: "অনুরোধটি সঠিক নয়।" };
  try {
    await assertCapability("report:review");
    await setInstitutionResponseVisibility(
      parsed.data.responseId,
      parsed.data.status,
    );
  } catch (err: unknown) {
    console.error("setInstitutionResponseVisibilityAction error:", err);
    return {
      error:
        err instanceof Error && err.message.startsWith("FORBIDDEN")
          ? "জবাবের দৃশ্যমানতা বদলানোর অনুমতি আপনার নেই।"
          : userFacingError(
              err,
              parsed.data.status === "hidden"
                ? "জবাবটি লুকানো যায়নি। আবার চেষ্টা করুন।"
                : "জবাবটি আবার প্রকাশ করা যায়নি। আবার চেষ্টা করুন।",
            ),
    };
  }
  revalidatePath(`/admin/reports/${parsed.data.reportId}`);
  revalidatePath("/reports");
  revalidateTag("reports", { expire: 0 });
  revalidateTag(`report:${parsed.data.reportId}`, { expire: 0 });
  if (parsed.data.institutionSlug) {
    revalidatePath(`/institutions/${parsed.data.institutionSlug}`);
    revalidateTag(`institution:${parsed.data.institutionSlug}`, { expire: 0 });
  }
  return { ok: true };
}

export async function verifyEvidenceAction(
  reportId: string,
  evidenceId: string,
  visibility: "private" | "redacted_public",
): Promise<ModerationState> {
  const parsed = z
    .object({
      reportId: z.string().trim().min(1).max(128),
      evidenceId: z.string().trim().min(1).max(128),
      visibility: z.enum(["private", "redacted_public"]),
    })
    .safeParse({ reportId, evidenceId, visibility });
  if (!parsed.success) return { error: "অনুরোধটি সঠিক নয়।" };
  try {
    await assertCapability("report:review");
    await verifyEvidence(parsed.data.evidenceId, {
      verified: true,
      visibility: parsed.data.visibility,
    });
  } catch (err: unknown) {
    console.error("verifyEvidenceAction error:", err);
    return {
      error: userFacingError(err, "প্রমাণ যাচাই করা যায়নি। আবার চেষ্টা করুন।"),
    };
  }
  revalidatePath(`/admin/reports/${parsed.data.reportId}`);
  revalidateTag("reports", { expire: 0 });
  return { ok: true };
}

export async function deleteEvidenceAction(
  reportId: string,
  evidenceId: string,
): Promise<ModerationState> {
  const parsed = z
    .object({
      reportId: z.string().trim().min(1).max(128),
      evidenceId: z.string().trim().min(1).max(128),
    })
    .safeParse({ reportId, evidenceId });
  if (!parsed.success) return { error: "অনুরোধটি সঠিক নয়।" };
  try {
    await assertCapability("report:remove");
    await deleteEvidence(parsed.data.evidenceId);
  } catch (err: unknown) {
    console.error("deleteEvidenceAction error:", err);
    return {
      error:
        err instanceof Error && err.message.startsWith("FORBIDDEN")
          ? "প্রমাণ মোছার অনুমতি শুধু অ্যাডমিনের।"
          : userFacingError(err, "প্রমাণ মোছা যায়নি। আবার চেষ্টা করুন।"),
    };
  }
  revalidatePath(`/admin/reports/${parsed.data.reportId}`);
  revalidateTag("reports", { expire: 0 });
  return { ok: true };
}

export type BulkAssignState = {
  ok?: boolean;
  error?: string;
  /** How many reports actually changed / failed, for honest partial reporting. */
  succeeded?: number;
  failed?: number;
};

const bulkAssignSchema = z.object({
  reportIds: z
    .array(z.string().regex(/^[a-f0-9]{24}$/i))
    .min(1)
    .max(50),
  // A moderator id, "auto" for round-robin, or "" to clear assignment.
  moderatorId: z.string().trim().max(128),
});

/**
 * Bulk assignment without a bulk backend endpoint: the existing per-report
 * assign call is looped sequentially server-side under the same
 * `user:write` (Admin-only) gate as single assignment, and the caller is
 * told exactly how many succeeded and how many failed. Round-robin
 * ("auto") advances once per report, which is the desired spread.
 */
export async function bulkAssignModeratorAction(
  reportIds: string[],
  moderatorId: string,
): Promise<BulkAssignState> {
  const parsed = bulkAssignSchema.safeParse({
    reportIds: [...new Set(reportIds)],
    moderatorId,
  });
  if (!parsed.success) return { error: "নির্বাচনটি সঠিক নয়।" };
  try {
    await assertCapability("user:write");
  } catch (error) {
    console.error("bulkAssignModeratorAction error:", error);
    return {
      error:
        error instanceof Error && error.message.startsWith("FORBIDDEN")
          ? "শুধু অ্যাডমিন মডারেটর নির্বাচন করতে পারবেন।"
          : userFacingError(error, "মডারেটর নির্বাচন করা যায়নি। আবার চেষ্টা করুন।"),
    };
  }

  let succeeded = 0;
  let failed = 0;
  for (const reportId of parsed.data.reportIds) {
    try {
      await assignReport(reportId, parsed.data.moderatorId || null);
      succeeded += 1;
    } catch (error) {
      console.error(`bulkAssignModeratorAction report ${reportId} error:`, error);
      failed += 1;
    }
  }

  revalidatePath("/admin/reports");
  revalidateTag("moderation-queue", { expire: 0 });
  return { ok: failed === 0, succeeded, failed };
}
