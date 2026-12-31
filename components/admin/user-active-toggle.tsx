"use client";

import { useTransition } from "react";
import { UserCheckIcon, UserXIcon } from "lucide-react";
import { toast } from "sonner";

import { setUserActiveAction } from "@/app/(dashboard)/admin/users/actions";
import type { UserRole } from "@/lib/domain/enums";
import { ConfirmActionDialog } from "@/components/admin/confirm-action-dialog";

/**
 * Deactivate/reactivate a staff account from the Users table. Both
 * directions go through the shared AlertDialog confirmation:
 * deactivation is destructive (live sessions are revoked at once),
 * reactivation restores sign-in access and deserves the same pause.
 * Backend guards (self-deactivation, last active Admin) come back as
 * Bengali errors and are shown as-is.
 */
export function UserActiveToggle({
  userId,
  userName,
  userRole,
  isActive,
}: {
  userId: string;
  userName: string;
  /** Deactivating an Admin carries the last-admin lockout risk. */
  userRole?: UserRole;
  /** Absent on older payloads means active — callers pass `user.isActive !== false`. */
  isActive: boolean;
}) {
  const [pending, startTransition] = useTransition();

  const setActive = (next: boolean) =>
    startTransition(async () => {
      const result = await setUserActiveAction(userId, next);
      if (result.ok) {
        toast.success(
          next
            ? `${userName}-এর অ্যাকাউন্ট আবার সক্রিয় হয়েছে। তিনি লগইন করতে পারবেন।`
            : `${userName}-এর অ্যাকাউন্ট নিষ্ক্রিয় হয়েছে। তাঁর চলমান সেশন বাতিল হয়েছে।`,
        );
      } else {
        toast.error(
          result.error ??
            (next
              ? "অ্যাকাউন্ট আবার সক্রিয় করা যায়নি।"
              : "অ্যাকাউন্ট নিষ্ক্রিয় করা যায়নি।"),
        );
      }
    });

  if (isActive) {
    return (
      <ConfirmActionDialog
        confirmLabel="নিষ্ক্রিয় করুন"
        description={`“${userName}” আর লগইন করতে পারবেন না এবং তাঁর চলমান সেশন সঙ্গে সঙ্গে বাতিল হবে। অ্যাকাউন্ট ও তাঁর আগের কাজ মুছবে না — পরে আবার সক্রিয় করা যাবে।${userRole === "Admin" ? " লকআউট সতর্কতা: তিনি শেষ সক্রিয় অ্যাডমিন হলে প্ল্যাটফর্মে আর কোনো অ্যাডমিন থাকবে না — সিস্টেম সেক্ষেত্রে নিষ্ক্রিয় করা আটকে দেবে; আগে নিশ্চিত করুন আরেকজন সক্রিয় অ্যাডমিন আছেন।" : ""} সতর্কতা: তাঁর দায়িত্বে থাকা খোলা নথি তাঁর কাছেই থেকে যাবে — আগে কিউ থেকে অন্য মডারেটরকে বণ্টন করে নিন, নইলে সেগুলো আটকে থাকতে পারে। ঘটনাটি অডিট লগে থাকবে।`}
        onConfirm={() => setActive(false)}
        pending={pending}
        title="অ্যাকাউন্টটি নিষ্ক্রিয় করবেন?"
        triggerAriaLabel={`${userName}-এর অ্যাকাউন্ট নিষ্ক্রিয় করুন`}
        triggerIcon={<UserXIcon />}
        triggerLabel="নিষ্ক্রিয় করুন"
        triggerVariant="outline"
      />
    );
  }

  return (
    <ConfirmActionDialog
      confirmLabel="সক্রিয় করুন"
      confirmVariant="default"
      description={`“${userName}” আবার আগের ভূমিকা ও অনুমতি নিয়ে লগইন করতে পারবেন। ঘটনাটি অডিট লগে থাকবে।`}
      onConfirm={() => setActive(true)}
      pending={pending}
      title="অ্যাকাউন্টটি আবার সক্রিয় করবেন?"
      triggerAriaLabel={`${userName}-এর অ্যাকাউন্ট আবার সক্রিয় করুন`}
      triggerIcon={<UserCheckIcon />}
      triggerLabel="সক্রিয় করুন"
      triggerVariant="outline"
    />
  );
}
