"use client";

import { useState, useActionState } from "react";
import { PlusIcon, Loader2Icon, UserCheckIcon, ShieldCheckIcon } from "lucide-react";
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
import { createStaffUserAction, type UserActionState } from "@/app/(dashboard)/admin/users/actions";

export function CreateUserDialog() {
  const [isOpen, setIsOpen] = useState(false);
  const [state, formAction, isPending] = useActionState<UserActionState, FormData>(
    async (prev, formData) => {
      const res = await createStaffUserAction(prev, formData);
      if (res.ok) {
        setIsOpen(false);
        toast.success("নতুন স্টাফ অ্যাকাউন্ট তৈরি হয়েছে!", {
          description: "নতুন সদস্য লগইন করে কাজ শুরু করতে পারবেন।",
        });
      } else if (res.error && !res.fieldErrors) {
        toast.error("অ্যাকাউন্ট তৈরি ব্যর্থ হয়েছে", { description: res.error });
      }
      return res;
    },
    {}
  );

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger render={<Button />}>
        <PlusIcon className="h-4 w-4" />
        নতুন স্টাফ
      </DialogTrigger>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <ShieldCheckIcon className="h-5 w-5 text-primary" />
            নতুন স্টাফ অ্যাকাউন্ট
          </DialogTitle>
          <DialogDescription>
            নতুন সদস্যের নাম, ইমেইল, পাসওয়ার্ড ও দায়িত্ব দিন। তৈরি হলে তিনি এই
            তথ্য দিয়ে লগইন করতে পারবেন।
          </DialogDescription>
        </DialogHeader>

        <form action={formAction} className="space-y-4">
          {state.error && !state.fieldErrors && (
            <div
              role="alert"
              className="border-2 border-destructive bg-destructive/10 p-3 text-sm font-medium text-destructive"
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
              placeholder="যেমন: রাশেদ মাহমুদ"
              required
              disabled={isPending}
              aria-invalid={Boolean(state.fieldErrors?.name)}
              aria-describedby={state.fieldErrors?.name ? "create-user-name-error" : undefined}
            />
            {state.fieldErrors?.name && (
              <p id="create-user-name-error" className="text-sm text-destructive">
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
              placeholder="staff@example.com"
              required
              disabled={isPending}
              aria-invalid={Boolean(state.fieldErrors?.email)}
              aria-describedby={state.fieldErrors?.email ? "create-user-email-error" : undefined}
            />
            {state.fieldErrors?.email && (
              <p id="create-user-email-error" className="text-sm text-destructive">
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
              minLength={10}
              disabled={isPending}
              aria-invalid={Boolean(state.fieldErrors?.password)}
              aria-describedby={
                state.fieldErrors?.password ? "create-user-password-error" : undefined
              }
            />
            {state.fieldErrors?.password && (
              <p id="create-user-password-error" className="text-sm text-destructive">
                {state.fieldErrors.password}
              </p>
            )}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="create-user-role">দায়িত্ব / ভূমিকা</Label>
            <select
              id="create-user-role"
              name="role"
              defaultValue="Moderator"
              disabled={isPending}
              className="min-h-11 w-full border-2 border-foreground bg-background px-3 py-2 text-sm"
            >
              <option value="Moderator">মডারেটর (পর্যালোচনা ও রিডাকশন)</option>
              <option value="Admin">অ্যাডমিন (পূর্ণ নিয়ন্ত্রণ ও স্টাফ পরিচালনা)</option>
            </select>
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => setIsOpen(false)}
              disabled={isPending}
            >
              বাতিল
            </Button>
            <Button type="submit" disabled={isPending}>
              {isPending ? (
                <>
                  <Loader2Icon className="h-4 w-4 animate-spin" />
                  তৈরি হচ্ছে...
                </>
              ) : (
                <>
                  <UserCheckIcon className="h-4 w-4" />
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
