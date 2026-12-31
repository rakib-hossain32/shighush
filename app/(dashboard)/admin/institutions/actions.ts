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
  nameEn: z.string().trim().max(200).optional(),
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
  address: z.string().trim().max(500).optional(),
  website: z
    .string()
    .trim()
    .max(500)
    .refine(
      (value) => /^https?:\/\//.test(value),
      "ওয়েবসাইট http:// বা https:// দিয়ে শুরু করুন",
    )
    .optional(),
  description: z.string().trim().max(2000).optional(),
});

function parseInstitutionForm(formData: FormData) {
  const field = (name: string) =>
    String(formData.get(name) ?? "").trim() || undefined;
  return institutionSchema.safeParse({
    nameBn: String(formData.get("nameBn") ?? ""),
    nameEn: field("nameEn"),
    category: field("category"),
    type: field("type"),
    officeLevel: field("officeLevel"),
    area: field("area"),
    address: field("address"),
    website: field("website"),
    description: field("description"),
  });
}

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
  const parsed = parseInstitutionForm(formData);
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

/** Edit an existing registry institution (backend PATCH institutions/:id). */
export async function updateInstitutionAction(
  institutionId: string,
  _previous: InstitutionActionState,
  formData: FormData,
): Promise<InstitutionActionState> {
  try {
    await assertCapability("institution:write");
  } catch {
    return { error: "প্রতিষ্ঠান সম্পাদনার অনুমতি আপনার নেই।" };
  }
  if (!institutionId.trim()) return { error: "প্রতিষ্ঠানটি পাওয়া যায়নি।" };
  const parsed = parseInstitutionForm(formData);
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "তথ্য যাচাই করে আবার চেষ্টা করুন।" };
  }
  try {
    await updateInstitution(institutionId, parsed.data);
  } catch (error) {
    console.error("updateInstitutionAction error:", error);
    return {
      error: userFacingError(error, "প্রতিষ্ঠান হালনাগাদ করা যায়নি। আবার চেষ্টা করুন।"),
    };
  }
  revalidateInstitutions();
  return { ok: true };
}

export async function unarchiveInstitutionAction(
  institutionId: string,
): Promise<InstitutionActionState> {
  try {
    await assertCapability("institution:write");
    await updateInstitution(institutionId, { status: "active" });
  } catch (error) {
    console.error("unarchiveInstitutionAction error:", error);
    return {
      error: userFacingError(error, "প্রতিষ্ঠান আবার সক্রিয় করা যায়নি। আবার চেষ্টা করুন।"),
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
