"use client";

import { useActionState, useEffect, useRef } from "react";
import {
  CheckCircle2Icon,
  KeyRoundIcon,
  Loader2Icon,
} from "lucide-react";

import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  changePasswordAction,
  type ChangePasswordState,
} from "@/lib/auth/actions";

/**
 * Change-password dialog for the signed-in staff member, opened from
 * the admin user menu. It must submit through `changePasswordAction`
 * (not a client fetch): the backend revokes every token on success
 * and that action rotates the session cookie, so this session stays
 * signed in while all others are signed out. No redirect — the
 * success message shows in place, and the form (inside
 * `DialogContent`, which unmounts on close) starts fresh next open.
 */
export function ChangePasswordDialog({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  return (
    <Dialog onOpenChange={onOpenChange} open={open}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <KeyRoundIcon className="size-5 text-primary" />
            পাসওয়ার্ড বদলান
          </DialogTitle>
          <DialogDescription>
            বর্তমান পাসওয়ার্ড দিয়ে নতুন পাসওয়ার্ড দিন। বদলানো হলে অন্য সব
            ডিভাইস ও সেশন থেকে লগআউট হয়ে যাবেন; এই সেশনটি চালু থাকবে।
          </DialogDescription>
        </DialogHeader>
        <ChangePasswordForm onClose={() => onOpenChange(false)} />
      </DialogContent>
    </Dialog>
  );
}

function ChangePasswordForm({ onClose }: { onClose: () => void }) {
  const [state, formAction, isPending] = useActionState<
    ChangePasswordState,
    FormData
  >(changePasswordAction, {});
  const formRef = useRef<HTMLFormElement>(null);

  // Clear the typed passwords as soon as the change succeeds; the
  // success message itself stays visible in place.
  useEffect(() => {
    if (state.success) formRef.current?.reset();
  }, [state.success]);

  const fields = [
    {
      name: "currentPassword",
      label: "বর্তমান পাসওয়ার্ড",
      autoComplete: "current-password",
      placeholder: "বর্তমান পাসওয়ার্ড লিখুন",
      hint: undefined,
    },
    {
      name: "newPassword",
      label: "নতুন পাসওয়ার্ড",
      autoComplete: "new-password",
      placeholder: "নতুন পাসওয়ার্ড লিখুন",
      hint: "অন্তত ১২ অক্ষর — বড় ও ছোট হাতের অক্ষর, সংখ্যা এবং বিশেষ চিহ্ন থাকতে হবে।",
    },
    {
      name: "confirmPassword",
      label: "নতুন পাসওয়ার্ড আবার লিখুন",
      autoComplete: "new-password",
      placeholder: "নতুন পাসওয়ার্ডটি আবার লিখুন",
      hint: undefined,
    },
  ] as const;

  return (
    <form action={formAction} className="space-y-4" ref={formRef}>
      {state.success && (
        <Alert variant="success">
          <CheckCircle2Icon />
          <AlertTitle>পাসওয়ার্ড বদলানো হয়েছে</AlertTitle>
          <AlertDescription>{state.success}</AlertDescription>
        </Alert>
      )}
      {state.error && (
        <Alert variant="destructive">
          <AlertTitle>পাসওয়ার্ড বদলানো যায়নি</AlertTitle>
          <AlertDescription>{state.error}</AlertDescription>
        </Alert>
      )}

      {fields.map((field) => {
        const fieldError = state.fieldErrors?.[field.name];
        const inputId = `change-password-${field.name}`;
        const describedBy = fieldError
          ? `${inputId}-error`
          : field.hint
            ? `${inputId}-hint`
            : undefined;
        return (
          <div className="space-y-1.5" key={field.name}>
            <Label htmlFor={inputId}>{field.label}</Label>
            <Input
              aria-describedby={describedBy}
              aria-invalid={Boolean(fieldError)}
              autoComplete={field.autoComplete}
              disabled={isPending}
              id={inputId}
              name={field.name}
              placeholder={field.placeholder}
              required
              type="password"
            />
            {field.hint && !fieldError && (
              <p className="text-xs leading-5 text-muted-foreground" id={`${inputId}-hint`}>
                {field.hint}
              </p>
            )}
            {fieldError && (
              <p className="text-sm text-destructive" id={`${inputId}-error`}>
                {fieldError}
              </p>
            )}
          </div>
        );
      })}

      <DialogFooter>
        <Button
          disabled={isPending}
          onClick={onClose}
          type="button"
          variant="outline"
        >
          {state.success ? "বন্ধ করুন" : "বাতিল"}
        </Button>
        <Button disabled={isPending} type="submit">
          {isPending ? (
            <>
              <Loader2Icon className="animate-spin" />
              বদলানো হচ্ছে...
            </>
          ) : (
            <>
              <KeyRoundIcon />
              পাসওয়ার্ড বদলান
            </>
          )}
        </Button>
      </DialogFooter>
    </form>
  );
}
