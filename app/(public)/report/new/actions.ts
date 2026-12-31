"use server";

import { z } from "zod";

import { validateEvidenceFile } from "@/lib/evidence/evidence-file";
import {
  reportSubmitSchema,
  type ReportSubmitInput,
} from "@/lib/domain/schemas";
import { uploadEvidence } from "@/services/evidence/evidence.service";
import { submitReport } from "@/services/reports/reports.service";
import {
  getInstitutionMentions,
  getInstitutions,
} from "@/services/institutions/institutions.service";
import { userFacingError } from "@/services/_shared/api-error";

export type SubmitReportResult = {
  success: boolean;
  caseId?: string;
  secretToken?: string;
  id?: string;
  message?: string;
  error?: string;
};

export async function submitReportAction(
  data: ReportSubmitInput,
): Promise<SubmitReportResult> {
  try {
    const validated = reportSubmitSchema.parse(data);

    const response = await submitReport<
      Omit<ReportSubmitInput, "contactReason">,
      { caseId: string; secretToken: string; id: string; message?: string }
    >({
      title: validated.title,
      institutionName: validated.institutionName || "অজানা প্রতিষ্ঠান",
      institutionNameUnknown: validated.institutionNameUnknown,
      institutionGroup: validated.institutionGroup,
      // Registry link when the reporter picked a canonical institution;
      // the backend resolves institutionId from id/slug/name.
      institutionId: validated.institutionId || undefined,
      institutionSlug: validated.institutionSlug || undefined,
      category: validated.category,
      area: validated.area,
      officeName: validated.officeName,
      incidentDate: validated.incidentDate,
      incidentDatePrecision: validated.incidentDatePrecision,
      narrative: validated.narrative,
      moneyAmount: validated.moneyAmount,
      moneyType: validated.moneyType,
      officialFee: validated.officialFee,
      accusedName: validated.accusedName,
      accusedDesignation: validated.accusedDesignation,
      serviceName: validated.serviceName,
      referenceNumber: validated.referenceNumber,
      enableAnonymousInbox: validated.enableAnonymousInbox ?? false,
      truthAcknowledged: validated.truthAcknowledged,
      policyAcknowledged: validated.policyAcknowledged,
    });

    if (response?.data?.caseId) {
      return {
        success: true,
        caseId: response.data.caseId,
        secretToken: response.data.secretToken,
        id: response.data.id,
        message: "অভিযোগ সফলভাবে গৃহীত হয়েছে",
      };
    }

    return {
      success: false,
      error:
        "সার্ভার থেকে কোনো ট্র্যাকিং কোড পাওয়া যায়নি। অনুগ্রহ করে আবার চেষ্টা করুন।",
    };
  } catch (error) {
    console.error("submitReportAction error:", error);
    if (error instanceof z.ZodError) {
      return {
        success: false,
        error:
          error.issues[0]?.message ??
          "ফর্মের তথ্য যাচাই করে আবার চেষ্টা করুন।",
      };
    }
    return {
      success: false,
      error: userFacingError(
        error,
        "অভিযোগ জমা দেওয়া যায়নি। ইন্টারনেট সংযোগ পরীক্ষা করে আবার চেষ্টা করুন।",
      ),
    };
  }
}

export type UploadEvidenceResult = {
  success: boolean;
  error?: string;
};

const uploadMetaSchema = z.object({
  reportId: z
    .string()
    .trim()
    .min(1)
    .max(128)
    .regex(/^[^/?#\s]+$/, "invalid report id"),
  token: z.string().trim().min(8).max(512),
});

/**
 * Uploads one evidence file for a just-submitted report.
 *
 * The file arrives as multipart FormData, is re-validated on the server
 * (type + 10 MB cap — client validation is only a convenience), and is
 * forwarded to the backend as multipart with the reporter's secret token
 * in the `X-Report-Token` header. The token never appears in a URL.
 */
export async function uploadEvidenceAction(
  formData: FormData,
): Promise<UploadEvidenceResult> {
  const parsed = uploadMetaSchema.safeParse({
    reportId: String(formData.get("reportId") ?? ""),
    token: String(formData.get("token") ?? ""),
  });
  if (!parsed.success) {
    return {
      success: false,
      error: "প্রমাণ আপলোডের অনুমতি যাচাই করা যায়নি। Case ID ও Secret Token সংরক্ষণ করে আবার চেষ্টা করুন।",
    };
  }

  const file = formData.get("file");
  if (!(file instanceof File)) {
    return { success: false, error: "কোনো ফাইল পাওয়া যায়নি। ফাইলটি আবার বেছে নিন।" };
  }

  const rejection = validateEvidenceFile(file);
  if (rejection) {
    return { success: false, error: rejection };
  }

  try {
    await uploadEvidence(parsed.data.reportId, file, {
      kind: "report-token",
      token: parsed.data.token,
    });
    return { success: true };
  } catch (error) {
    console.error("uploadEvidenceAction error:", error);
    return {
      success: false,
      error: userFacingError(
        error,
        "প্রমাণ আপলোড করা যায়নি। ইন্টারনেট সংযোগ পরীক্ষা করে আবার চেষ্টা করুন।",
      ),
    };
  }
}

export type InstitutionOption = {
  name: string;
  area?: string;
  source: "registry" | "mention";
  institutionId?: string;
  slug?: string;
  reportCount?: number;
};

const institutionSearchSchema = z.object({
  query: z.string().trim().max(120).default(""),
  group: z
    .enum(["union_parishad", "government_office", "healthcare", "education", "other"])
    .optional(),
});

/**
 * Institution search for the report form: canonical registry matches
 * first, then names mentioned in published reports. Either source may
 * fail independently; the reporter can always type a free-text name.
 */
export async function searchInstitutionOptionsAction(input: {
  query: string;
  group?: string;
}): Promise<{ options: InstitutionOption[]; error?: string }> {
  const parsed = institutionSearchSchema.safeParse(input);
  if (!parsed.success) return { options: [] };
  const { query, group } = parsed.data;

  const [registryResult, mentionsResult] = await Promise.allSettled([
    getInstitutions({ search: query || undefined, group, limit: 8 }),
    getInstitutionMentions({ search: query || undefined, limit: 8 }),
  ]);

  const options: InstitutionOption[] = [];
  const seen = new Set<string>();
  if (registryResult.status === "fulfilled") {
    for (const institution of registryResult.value.data) {
      const key = institution.nameBn.trim().toLowerCase();
      if (seen.has(key)) continue;
      seen.add(key);
      options.push({
        name: institution.nameBn,
        area: institution.location.area,
        source: "registry",
        institutionId: institution.id || undefined,
        slug: institution.slug || undefined,
        reportCount: institution.metrics?.totalReports,
      });
    }
  }
  if (mentionsResult.status === "fulfilled") {
    for (const mention of mentionsResult.value.data) {
      const key = mention.name.trim().toLowerCase();
      if (seen.has(key)) continue;
      seen.add(key);
      options.push({
        name: mention.name,
        area: mention.area,
        source: "mention",
        institutionId: mention.institutionId,
        slug: mention.slug,
        reportCount: mention.reportCount,
      });
    }
  }

  if (
    registryResult.status === "rejected" &&
    mentionsResult.status === "rejected"
  ) {
    return {
      options,
      error: "প্রতিষ্ঠানের তালিকা এখন লোড হচ্ছে না। নামটি নিজে লিখে জমা দিতে পারবেন।",
    };
  }
  return { options };
}
