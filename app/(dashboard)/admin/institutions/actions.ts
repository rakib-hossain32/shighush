"use server";

import { revalidatePath, revalidateTag } from "next/cache";
import { z } from "zod";

import { assertCapability } from "@/lib/auth/dal";
import {
  INSTITUTION_CATEGORIES,
  INSTITUTION_TYPES,
  OFFICE_LEVELS,
} from "@/lib/domain/enums";
import { AREAS } from "@/lib/domain/geo";
import {
  createInstitution,
  deleteInstitution,
  updateInstitution,
} from "@/services";
import { userFacingError } from "@/services/_shared/api-error";

export type InstitutionActionState = { ok?: boolean; error?: string };

const institutionSchema = z.object({
  nameBn: z.string().trim().min(3, "প্রতিষ্ঠানের নাম অন্তত ৩ অক্ষরে লিখুন").max(200),
  category: z.enum(INSTITUTION_CATEGORIES).optional(),
  type: z.enum(INSTITUTION_TYPES).optional(),
  officeLevel: z.enum(OFFICE_LEVELS).optional(),
  area: z
    .string()
    .refine(
      (value) => AREAS.some((area) => area.slug === value),
      "সঠিক এলাকা বেছে নিন",
    )
    .optional(),
});

function revalidateInstitutions() {
  revalidatePath("/admin/institutions");
  revalidatePath("/institutions");
  revalidateTag("institutions", { expire: 0 });
}

export async function createInstitutionAction(
  _previous: InstitutionActionState,
  formData: FormData,
): Promise<InstitutionActionState> {
  try {
    await assertCapability("institution:write");
  } catch {
    return { error: "প্রতিষ্ঠান যোগ করার অনুমতি আপনার নেই।" };
  }
  const parsed = institutionSchema.safeParse({
    nameBn: String(formData.get("nameBn") ?? ""),
    category: String(formData.get("category") ?? "") || undefined,
    type: String(formData.get("type") ?? "") || undefined,
    officeLevel: String(formData.get("officeLevel") ?? "") || undefined,
    area: String(formData.get("area") ?? "") || undefined,
  });
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "তথ্য যাচাই করে আবার চেষ্টা করুন।" };
  }
  try {
    await createInstitution(parsed.data);
  } catch (error) {
    console.error("createInstitutionAction error:", error);
    return {
      error: userFacingError(error, "প্রতিষ্ঠান যোগ করা যায়নি। আবার চেষ্টা করুন।"),
    };
  }
  revalidateInstitutions();
  return { ok: true };
}

export async function archiveInstitutionAction(
  institutionId: string,
): Promise<InstitutionActionState> {
  try {
    await assertCapability("institution:write");
    await updateInstitution(institutionId, { status: "archived" });
  } catch (error) {
    console.error("archiveInstitutionAction error:", error);
    return {
      error: userFacingError(error, "প্রতিষ্ঠান সংরক্ষিত করা যায়নি। আবার চেষ্টা করুন।"),
    };
  }
  revalidateInstitutions();
  return { ok: true };
}

export async function deleteInstitutionAction(
  institutionId: string,
): Promise<InstitutionActionState> {
  try {
    await assertCapability("institution:write");
    await deleteInstitution(institutionId);
  } catch (error) {
    console.error("deleteInstitutionAction error:", error);
    return {
      error: userFacingError(
        error,
        "প্রতিষ্ঠান মোছা যায়নি। সংযুক্ত রিপোর্ট থাকলে আগে সেগুলো অন্য প্রতিষ্ঠানে সরান।",
      ),
    };
  }
  revalidateInstitutions();
  return { ok: true };
}
