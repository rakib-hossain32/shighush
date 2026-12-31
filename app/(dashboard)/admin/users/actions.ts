"use server";

import { revalidatePath } from "next/cache";
import { assertCapability } from "@/lib/auth/dal";
import { createUser, getUsers, updateUserActive, updateUserRole } from "@/services";
import { z } from "zod";
import { userFacingError } from "@/services/_shared/api-error";

const createUserActionSchema = z.object({
  name: z.string().trim().min(2, "নাম কমপক্ষে ২ অক্ষরের হতে হবে").max(100),
  email: z.string().trim().toLowerCase().max(254).email("সঠিক ইমেইল ঠিকানা দিন"),
  // Must match the backend strong-password policy exactly, or the form
  // would accept passwords the API then rejects with a generic error.
  password: z
    .string()
    .min(12, "পাসওয়ার্ড অন্তত ১২ অক্ষরের হতে হবে")
    .max(128, "পাসওয়ার্ড অনেক বড়")
    .regex(/[a-z]/, "পাসওয়ার্ডে ছোট হাতের অক্ষর থাকতে হবে")
    .regex(/[A-Z]/, "পাসওয়ার্ডে বড় হাতের অক্ষর থাকতে হবে")
    .regex(/[0-9]/, "পাসওয়ার্ডে সংখ্যা থাকতে হবে")
    .regex(/[^A-Za-z0-9]/, "পাসওয়ার্ডে বিশেষ চিহ্ন থাকতে হবে"),
  role: z.enum(["Admin", "Moderator"]),
});

export type UserActionState = {
  ok?: boolean;
  error?: string;
  fieldErrors?: Record<string, string>;
  /** Preserved on error so a duplicate-email failure keeps the form. */
  values?: { name: string; email: string; role: string };
  /** Who was created, for an unambiguous success toast. */
  created?: { name: string; email: string; role: "Admin" | "Moderator" };
};

export async function createStaffUserAction(
  _previous: UserActionState,
  formData: FormData,
): Promise<UserActionState> {
  try {
    await assertCapability("user:write");
  } catch {
    return { error: "নতুন স্টাফ অ্যাকাউন্ট তৈরির অনুমতি আপনার নেই।" };
  }

  const raw = {
    name: String(formData.get("name") ?? ""),
    email: String(formData.get("email") ?? ""),
    password: String(formData.get("password") ?? ""),
    role: String(formData.get("role") ?? "Moderator"),
  };

  const parsed = createUserActionSchema.safeParse(raw);
  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      const key = issue.path.join(".") || "form";
      fieldErrors[key] ??= issue.message;
    }
    return {
      error: "ফর্ম পূরণ সঠিকভাবে সম্পন্ন হয়নি",
      fieldErrors,
      values: { name: raw.name, email: raw.email, role: raw.role },
    };
  }

  try {
    await createUser(parsed.data);
  } catch (err: unknown) {
    console.error("createStaffUserAction error:", err);
    return {
      error: userFacingError(
        err,
        "স্টাফ অ্যাকাউন্ট তৈরি করা যায়নি। আবার চেষ্টা করুন।",
      ),
      values: { name: raw.name, email: raw.email, role: raw.role },
    };
  }

  revalidatePath("/admin/users");
  revalidatePath("/admin/audit-logs");
  return {
    ok: true,
    created: {
      name: parsed.data.name,
      email: parsed.data.email,
      role: parsed.data.role,
    },
  };
}

export async function changeUserRoleAction(
  userId: string,
  role: "Admin" | "Moderator",
): Promise<{ ok?: boolean; error?: string }> {
  let session;
  try {
    session = await assertCapability("user:write");
  } catch {
    return { error: "ভূমিকা পরিবর্তনের অনুমতি নেই।" };
  }

  if (!/^[a-f0-9]{24}$/i.test(userId)) {
    return { error: "ব্যবহারকারী পাওয়া যায়নি।" };
  }
  // Never lock the platform out of its own admin: no self-demotion, and
  // the last remaining Admin cannot be demoted (backend must enforce too).
  if (role !== "Admin" && userId === session.userId) {
    return { error: "নিজের অ্যাডমিন ভূমিকা নিজে সরাতে পারবেন না।" };
  }
  if (role !== "Admin") {
    try {
      const admins = await getUsers({ role: "Admin", limit: 100 });
      const targetIsAdmin = admins.data.some((user) => user.id === userId);
      if (targetIsAdmin && admins.data.length <= 1) {
        return { error: "শেষ অ্যাডমিনের ভূমিকা সরানো যাবে না। আগে আরেকজন অ্যাডমিন করুন।" };
      }
    } catch {
      return { error: "ভূমিকা যাচাই করা যায়নি। আবার চেষ্টা করুন।" };
    }
  }

  try {
    await updateUserRole(userId, role);
  } catch (err: unknown) {
    console.error("changeUserRoleAction error:", err);
    return {
      error: userFacingError(err, "ভূমিকা পরিবর্তন করা যায়নি। আবার চেষ্টা করুন।"),
    };
  }

  revalidatePath("/admin/users");
  revalidatePath("/admin/audit-logs");
  return { ok: true };
}

/**
 * Activate/deactivate a staff account (Admin only). Deactivation
 * revokes the account's live sessions server-side, so it takes effect
 * immediately, not at next login. The backend refuses
 * self-deactivation and deactivating the last active Admin; those
 * Bengali guard errors are surfaced verbatim via `userFacingError`.
 */
export async function setUserActiveAction(
  userId: string,
  isActive: boolean,
): Promise<{ ok?: boolean; error?: string }> {
  try {
    await assertCapability("user:write");
  } catch {
    return { error: "অ্যাকাউন্টের অবস্থা বদলানোর অনুমতি নেই।" };
  }

  const parsed = z
    .object({
      userId: z.string().regex(/^[a-f0-9]{24}$/i),
      isActive: z.boolean(),
    })
    .safeParse({ userId, isActive });
  if (!parsed.success) {
    return { error: "ব্যবহারকারী পাওয়া যায়নি।" };
  }

  try {
    await updateUserActive(parsed.data.userId, parsed.data.isActive);
  } catch (err: unknown) {
    console.error("setUserActiveAction error:", err);
    return {
      error: userFacingError(
        err,
        parsed.data.isActive
          ? "অ্যাকাউন্ট আবার সক্রিয় করা যায়নি। আবার চেষ্টা করুন।"
          : "অ্যাকাউন্ট নিষ্ক্রিয় করা যায়নি। আবার চেষ্টা করুন।",
      ),
    };
  }

  revalidatePath("/admin/users");
  revalidatePath("/admin/audit-logs");
  return { ok: true };
}
