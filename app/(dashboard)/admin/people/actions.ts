"use server";

import { revalidatePath, revalidateTag } from "next/cache";
import { z } from "zod";

import { assertCapability } from "@/lib/auth/dal";
import { NAME_VISIBILITIES } from "@/lib/domain/enums";
import {
  createPerson,
  dismissPersonCandidate,
  linkPersonCandidate,
  updatePersonVisibility,
} from "@/services";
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
  publishAttested = false,
): Promise<PersonActionState> {
  const parsed = z.enum(NAME_VISIBILITIES).safeParse(nameVisibility);
  if (!parsed.success) return { error: "প্রকাশের স্তরটি সঠিক নয়।" };
  if (parsed.data !== "hidden" && publishAttested !== true) {
    return {
      error:
        "নাম প্রকাশের আগে নিশ্চয়তা দিতে হবে: যাচাই, আপিলের সুযোগ ও ব্যক্তিগত তথ্য পরীক্ষা সম্পন্ন হয়েছে।",
    };
  }
  try {
    await assertCapability("person:write");
    await updatePersonVisibility(personId, parsed.data, { publishAttested });
  } catch (error) {
    console.error("updatePersonVisibilityAction error:", error);
    return {
      error: userFacingError(error, "প্রকাশের স্তর বদলানো যায়নি। আবার চেষ্টা করুন।"),
    };
  }
  revalidatePeople();
  return { ok: true };
}

export type CandidateActionState = {
  ok?: boolean;
  error?: string;
  message?: string;
};

/** Merge a candidate name variant into an existing person record. */
export async function linkPersonCandidateAction(
  candidate: { name: string; designation?: string },
  personId: string,
): Promise<CandidateActionState> {
  try {
    await assertCapability("person:write");
    const result = await linkPersonCandidate({
      name: candidate.name,
      designation: candidate.designation,
      personId,
    });
    revalidatePeople();
    return {
      ok: true,
      message:
        result.linkedReports > 0
          ? `${result.linkedReports}টি রিপোর্ট ব্যক্তি-রেকর্ডটির সঙ্গে যুক্ত হয়েছে।`
          : "এই নামে যুক্ত করার মতো রিপোর্ট পাওয়া যায়নি।",
    };
  } catch (error) {
    console.error("linkPersonCandidateAction error:", error);
    return {
      error: userFacingError(error, "candidate নামটি যুক্ত করা যায়নি। আবার চেষ্টা করুন।"),
    };
  }
}

/** Dismiss a junk candidate name; underlying reports are untouched. */
export async function dismissPersonCandidateAction(candidate: {
  name: string;
  designation?: string;
}): Promise<CandidateActionState> {
  try {
    await assertCapability("person:write");
    await dismissPersonCandidate(candidate);
    revalidatePeople();
    return { ok: true, message: "candidate নামটি বাতিল করা হয়েছে।" };
  } catch (error) {
    console.error("dismissPersonCandidateAction error:", error);
    return {
      error: userFacingError(error, "candidate নামটি বাতিল করা যায়নি। আবার চেষ্টা করুন।"),
    };
  }
}
