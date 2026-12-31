"use client";

import { useEffect, useRef, useState, useActionState } from "react";
import {
  PlusIcon,
  Loader2Icon,
  UserCheckIcon,
  ShieldCheckIcon,
  TriangleAlertIcon,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  createStaffUserAction,
  type UserActionState,
} from "@/app/(dashboard)/admin/users/actions";
import { FormSelect } from "@/components/admin/admin-controls";
import { USER_ROLE_META } from "@/lib/domain/enums";

const ROLE_OPTIONS = [
  { value: "Moderator", label: "মডারেটর (পর্যালোচনা ও রিডাকশন)" },
  { value: "Admin", label: "অ্যাডমিন (পূর্ণ নিয়ন্ত্রণ ও স্টাফ পরিচালনা)" },
];

/**
 * Create staff. Granting Admin is a privilege grant, so it takes an
 * explicit second step: selecting Admin shows what the role can do,
 * and the first submit only arms the confirmation — the account is
 * created on the second, clearly labelled submit.
 *
 * Feedback rule: errors stay inline in the dialog (field errors under
 * fields, form error in a focused alert); success is one toast naming
 * the created account as the dialog closes. Never both channels.
 */
export function CreateUserDialog() {
  const [isOpen, setIsOpen] = useState(false);
  const [role, setRole] = useState("Moderator");
  const [adminArmed, setAdminArmed] = useState(false);
  const errorRef = useRef<HTMLDivElement>(null);
  const [state, formAction, isPending] = useActionState<UserActionState, FormData>(
    async (prev, formData) => {
      const res = await createStaffUserAction(prev, formData);
      if (res.ok) {
        setIsOpen(false);
        setRole("Moderator");
        setAdminArmed(false);
        toast.success(
          res.created
            ? `“${res.created.name}” (${res.created.email}) ${USER_ROLE_META[res.created.role].label} হিসেবে তৈরি হয়েছে।`
            : "নতুন স্টাফ অ্যাকাউন্ট তৈরি হয়েছে।",
          { description: "নতুন সদস্য লগইন করে কাজ শুরু করতে পারবেন।" },
        );
      }
      return res;
    },
    {},
  );

  // Focus the form-level error when it appears (keyboard/SR users).
  useEffect(() => {
    if (state.error && !state.fieldErrors) errorRef.current?.focus();
  }, [state]);

  const close = (open: boolean) => {
    if (isPending) return;
    setIsOpen(open);
    if (!open) setAdminArmed(false);
  };

  return (
    <Dialog open={isOpen} onOpenChange={close}>
      <DialogTrigger render={<Button />}>
        <PlusIcon />
        নতুন স্টাফ
      </DialogTrigger>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <ShieldCheckIcon className="size-5 text-primary" />
            নতুন স্টাফ অ্যাকাউন্ট
          </DialogTitle>
          <DialogDescription>
            নতুন সদস্যের নাম, ইমেইল, পাসওয়ার্ড ও দায়িত্ব দিন। তৈরি হলে তিনি এই
            তথ্য দিয়ে লগইন করতে পারবেন।
          </DialogDescription>
        </DialogHeader>

        <form
          action={formAction}
          className="space-y-4"
          onSubmit={(event) => {
            // First submit with Admin selected only arms the confirm
            // step; nothing is sent until staff confirm explicitly.
            if (role === "Admin" && !adminArmed) {
              event.preventDefault();
              setAdminArmed(true);
            }
          }}
        >
          {state.error && !state.fieldErrors && (
            <div
              ref={errorRef}
              role="alert"
              tabIndex={-1}
              className="border-2 border-destructive bg-destructive/10 p-3 text-sm font-medium text-destructive outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
            >
              {state.error}
            </div>
          )}

          <div className="space-y-1.5">
            <Label htmlFor="create-user-name">পুরো নাম</Label>
            <Input
              id="create-user-name"
              name="name"
              autoComplete="name"
              defaultValue={state.values?.name}
              placeholder="যেমন: রাশেদ মাহমুদ"
              required
              disabled={isPending}
              aria-invalid={Boolean(state.fieldErrors?.name)}
              aria-describedby={state.fieldErrors?.name ? "create-user-name-error" : undefined}
            />
            {state.fieldErrors?.name && (
              <p id="create-user-name-error" role="alert" className="text-sm text-destructive">
                {state.fieldErrors.name}
              </p>
            )}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="create-user-email">ইমেইল ঠিকানা</Label>
            <Input
              id="create-user-email"
              name="email"
              type="email"
              autoComplete="email"
              defaultValue={state.values?.email}
              placeholder="staff@example.com"
              required
              disabled={isPending}
              aria-invalid={Boolean(state.fieldErrors?.email)}
              aria-describedby={state.fieldErrors?.email ? "create-user-email-error" : undefined}
            />
            {state.fieldErrors?.email && (
              <p id="create-user-email-error" role="alert" className="text-sm text-destructive">
                {state.fieldErrors.email}
              </p>
            )}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="create-user-password">পাসওয়ার্ড</Label>
            <Input
              id="create-user-password"
              name="password"
              type="password"
              autoComplete="new-password"
              placeholder="কমপক্ষে ১২ অক্ষর, বড়/ছোট হাতের অক্ষর, সংখ্যা ও চিহ্নসহ"
              required
              minLength={12}
              disabled={isPending}
              aria-invalid={Boolean(state.fieldErrors?.password)}
              aria-describedby={
                state.fieldErrors?.password
                  ? "create-user-password-error"
                  : "create-user-password-help"
              }
            />
            <p id="create-user-password-help" className="text-xs text-muted-foreground">
              অন্তত ১২ অক্ষর, বড় ও ছোট হাতের অক্ষর, সংখ্যা এবং বিশেষ চিহ্ন থাকতে
              হবে। পাসওয়ার্ডটি নিরাপদ উপায়ে নতুন সদস্যকে পৌঁছে দিন।
            </p>
            {state.fieldErrors?.password && (
              <p id="create-user-password-error" role="alert" className="text-sm text-destructive">
                {state.fieldErrors.password}
              </p>
            )}
          </div>

          <FormSelect
            disabled={isPending}
            label="দায়িত্ব / ভূমিকা"
            name="role"
            onValueChange={(value) => {
              setRole(value);
              setAdminArmed(false);
            }}
            options={ROLE_OPTIONS}
            value={role}
          />

          {role === "Admin" && (
            <div
              role={adminArmed ? "alert" : undefined}
              className="border-2 border-destructive/60 bg-destructive/5 p-3 text-sm leading-6"
            >
              <TriangleAlertIcon className="mr-1 inline size-4 align-[-2px] text-destructive" />
              <strong>অ্যাডমিন মানে পূর্ণ নিয়ন্ত্রণ</strong> — স্টাফ তৈরি ও
              ভূমিকা বদল, অডিট লগ, প্রকাশিত নথি সরানোসহ সবকিছু। শুধু সম্পূর্ণ
              বিশ্বস্ত ব্যক্তিকেই এই ভূমিকা দিন।
              {adminArmed &&
                " নিশ্চিত হলে আবার “অ্যাডমিন হিসেবে তৈরি করুন” চাপুন; ভূমিকা বদলাতে উপরের তালিকা থেকে মডারেটর বেছে নিন।"}
            </div>
          )}

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => close(false)}
              disabled={isPending}
            >
              বাতিল
            </Button>
            <Button
              type="submit"
              variant={role === "Admin" && adminArmed ? "destructive" : "default"}
              disabled={isPending}
            >
              {isPending ? (
                <>
                  <Loader2Icon className="animate-spin" />
                  তৈরি হচ্ছে...
                </>
              ) : role === "Admin" && !adminArmed ? (
                <>
                  <ShieldCheckIcon />
                  অ্যাডমিন হিসেবে তৈরি যাচাই করুন…
                </>
              ) : role === "Admin" ? (
                <>
                  <UserCheckIcon />
                  নিশ্চিত — অ্যাডমিন হিসেবে তৈরি করুন
                </>
              ) : (
                <>
                  <UserCheckIcon />
                  অ্যাকাউন্ট তৈরি করুন
                </>
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
