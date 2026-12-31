"use server";

import { redirect } from "next/navigation";
import { z } from "zod";

import { createSession, destroySession } from "@/lib/auth/session";
import { loginSchema } from "@/lib/domain/schemas";
import { isApiError, userFacingError } from "@/services/_shared/api-error";
import {
  changePassword,
  loginRequest,
  logoutRequest,
} from "@/services/auth/auth.service";

/**
 * Session Server Actions.
 *
 * Deliberately NOT under a route folder: `loginAction` is used by `(auth)/admin/login`
 * and `logoutAction` by the header inside `(dashboard)/admin`. Two route trees, one
 * implementation.
 */

export type LoginState = {
  /** Message shown above the form. */
  error?: string;
  /** Per-field messages, keyed by input name. */
  fieldErrors?: Partial<Record<"email" | "password", string>>;
  /** Preserved so the email input is not cleared on a failed attempt. */
  values?: { email: string };
};

/** Only same-site dashboard paths are accepted, so `?next=` cannot become an open redirect. */
function safeReturnTo(raw: FormDataEntryValue | null): string {
  const value = typeof raw === "string" ? raw : "";
  // Reject protocol-relative (`//evil.com`) and non-dashboard targets.
  if (!/^\/admin(?:[/?#]|$)/.test(value)) return "/admin";
  if (value.includes("\\") || value.startsWith("/admin/login")) return "/admin";
  return value;
}

export async function loginAction(
  _previous: LoginState,
  formData: FormData,
): Promise<LoginState> {
  const email = String(formData.get("email") ?? "");
  const password = String(formData.get("password") ?? "");
  const returnTo = safeReturnTo(formData.get("next"));

  const parsed = loginSchema.safeParse({ email, password });
  if (!parsed.success) {
    const fieldErrors = parsed.error.flatten().fieldErrors;
    return {
      fieldErrors: {
        email: fieldErrors.email?.[0],
        password: fieldErrors.password?.[0],
      },
      values: { email },
    };
  }

  try {
    const { token } = await loginRequest(parsed.data.email, parsed.data.password);
    await createSession(token);
  } catch (error) {
    if (isApiError(error)) {
      // 401 stays generic: distinguishing "no such account" from "wrong password" tells
      // an attacker which staff emails are real.
      const message =
        error.status === 401
          ? "ইমেইল বা পাসওয়ার্ড সঠিক নয়"
          : userFacingError(
              error,
              "লগইন সম্পন্ন করা যায়নি। আবার চেষ্টা করুন।",
            );
      return { error: message, values: { email } };
    }
    return { error: "লগইন সম্পন্ন করা যায়নি। আবার চেষ্টা করুন।", values: { email } };
  }

  // Outside the try: `redirect()` signals by throwing, and catching it here would turn a
  // successful login into an error message.
  redirect(returnTo);
}

export async function logoutAction() {
  try {
    await logoutRequest();
  } catch {
    // Backend unreachable: still clear the cookie. The token then
    // remains valid until expiry — a known, logged degradation.
    console.error("logout revocation failed; cookie cleared only");
  }
  await destroySession();
  redirect("/admin/login");
}

/* ------------------------------------------------------------------ *
 * Change password (signed-in staff)
 * ------------------------------------------------------------------ */

export type ChangePasswordState = {
  /** Message shown above the form. */
  error?: string;
  /** Bengali success message; the form stays on the page. */
  success?: string;
  /** Per-field messages, keyed by input name. */
  fieldErrors?: Partial<
    Record<"currentPassword" | "newPassword" | "confirmPassword", string>
  >;
};

/**
 * Mirrors the backend strong-password policy (`PATCH auth/password`)
 * so weak passwords fail here with field-level Bengali copy instead
 * of a round-trip. The backend remains the authority.
 */
const changePasswordSchema = z
  .object({
    currentPassword: z
      .string()
      .min(1, "বর্তমান পাসওয়ার্ড দিন")
      .max(128, "পাসওয়ার্ড অনেক বড়"),
    newPassword: z
      .string()
      .min(12, "নতুন পাসওয়ার্ড অন্তত ১২ অক্ষরের হতে হবে")
      .max(128, "পাসওয়ার্ড অনেক বড়")
      .regex(/[a-z]/, "পাসওয়ার্ডে ছোট হাতের অক্ষর থাকতে হবে")
      .regex(/[A-Z]/, "পাসওয়ার্ডে বড় হাতের অক্ষর থাকতে হবে")
      .regex(/[0-9]/, "পাসওয়ার্ডে সংখ্যা থাকতে হবে")
      .regex(/[^A-Za-z0-9]/, "পাসওয়ার্ডে বিশেষ চিহ্ন থাকতে হবে"),
    // Optional: forms without a confirm field may omit it; when sent
    // it must match.
    confirmPassword: z.string().max(128, "পাসওয়ার্ড অনেক বড়").optional(),
  })
  .superRefine((value, ctx) => {
    if (value.currentPassword === value.newPassword) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["newPassword"],
        message: "নতুন পাসওয়ার্ড আগেরটির থেকে আলাদা হতে হবে",
      });
    }
    if (
      value.confirmPassword !== undefined &&
      value.confirmPassword !== value.newPassword
    ) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["confirmPassword"],
        message: "নতুন পাসওয়ার্ড দুইবার একইভাবে লিখুন",
      });
    }
  });

/**
 * Change the signed-in staff member's password. Form fields:
 * `currentPassword`, `newPassword`, optional `confirmPassword`.
 *
 * The backend revokes every existing token on success and returns a
 * fresh one, so the session cookie is replaced here — without that
 * the very next request would bounce to the login page. No redirect:
 * the settings form shows `success` in place.
 */
export async function changePasswordAction(
  _previous: ChangePasswordState,
  formData: FormData,
): Promise<ChangePasswordState> {
  const confirmRaw = formData.get("confirmPassword");
  const parsed = changePasswordSchema.safeParse({
    currentPassword: String(formData.get("currentPassword") ?? ""),
    newPassword: String(formData.get("newPassword") ?? ""),
    ...(typeof confirmRaw === "string"
      ? { confirmPassword: confirmRaw }
      : {}),
  });
  if (!parsed.success) {
    const fieldErrors = parsed.error.flatten().fieldErrors;
    return {
      fieldErrors: {
        currentPassword: fieldErrors.currentPassword?.[0],
        newPassword: fieldErrors.newPassword?.[0],
        confirmPassword: fieldErrors.confirmPassword?.[0],
      },
    };
  }

  try {
    const { token, message } = await changePassword(
      parsed.data.currentPassword,
      parsed.data.newPassword,
    );
    await createSession(token);
    return {
      success:
        message ?? "পাসওয়ার্ড বদলানো হয়েছে। অন্য সব সেশন বাতিল হয়েছে।",
    };
  } catch (error) {
    if (isApiError(error) && error.code === "INVALID_CREDENTIALS") {
      // Here 401 means "current password wrong", not an expired
      // session — pin it to the field instead of a session message.
      return {
        fieldErrors: { currentPassword: "বর্তমান পাসওয়ার্ড সঠিক নয়।" },
      };
    }
    return {
      error: userFacingError(
        error,
        "পাসওয়ার্ড বদলানো যায়নি। আবার চেষ্টা করুন।",
      ),
    };
  }
}
