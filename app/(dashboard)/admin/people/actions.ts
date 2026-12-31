"use server";

import { revalidatePath, revalidateTag } from "next/cache";
import { z } from "zod";

import { assertCapability } from "@/lib/auth/dal";
import { NAME_VISIBILITIES } from "@/lib/domain/enums";
import { createPerson, updatePersonVisibility } from "@/services";
import { userFacingError } from "@/services/_shared/api-error";

export type PersonActionState = { ok?: boolean; error?: string };

const personSchema = z.object({
  fullName: z.string().trim().min(3, "নাম অন্তত ৩ অক্ষরে লিখুন").max(120),
  designation: z.string().trim().max(120).optional(),
  institutionSlug: z.string().trim().max(200).optional(),
  nameVisibility: z.enum(NAME_VISIBILITIES).default("hidden"),
});

function revalidatePeople() {
  revalidatePath("/admin/people");
  revalidateTag("people", { expire: 0 });
}

export async function createPersonAction(
  _previous: PersonActionState,
  formData: FormData,
): Promise<PersonActionState> {
  try {
    await assertCapability("person:write");
  } catch {
    return { error: "ব্যক্তি-রেকর্ড তৈরির অনুমতি আপনার নেই।" };
  }
  const parsed = personSchema.safeParse({
    fullName: String(formData.get("fullName") ?? ""),
    designation: String(formData.get("designation") ?? "") || undefined,
    institutionSlug: String(formData.get("institutionSlug") ?? "") || undefined,
    nameVisibility: String(formData.get("nameVisibility") ?? "hidden"),
  });
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "তথ্য যাচাই করে আবার চেষ্টা করুন।" };
  }
  try {
    await createPerson(parsed.data);
  } catch (error) {
    console.error("createPersonAction error:", error);
    return {
      error: userFacingError(error, "ব্যক্তি-রেকর্ড তৈরি করা যায়নি। আবার চেষ্টা করুন।"),
    };
  }
  revalidatePeople();
  return { ok: true };
}

export async function updatePersonVisibilityAction(
  personId: string,
  nameVisibility: string,
): Promise<PersonActionState> {
  const parsed = z.enum(NAME_VISIBILITIES).safeParse(nameVisibility);
  if (!parsed.success) return { error: "প্রকাশের স্তরটি সঠিক নয়।" };
  try {
    await assertCapability("person:write");
    await updatePersonVisibility(personId, parsed.data);
  } catch (error) {
    console.error("updatePersonVisibilityAction error:", error);
    return {
      error: userFacingError(error, "প্রকাশের স্তর বদলানো যায়নি। আবার চেষ্টা করুন।"),
    };
  }
  revalidatePeople();
  return { ok: true };
}
