"use client";

import { useState, useTransition } from "react";
import { toast } from "sonner";

import { changeUserRoleAction } from "@/app/(dashboard)/admin/users/actions";
import { USER_ROLES, USER_ROLE_META, type UserRole } from "@/lib/domain/enums";

export function UserRoleSelect({
  userId,
  value,
  disabled = false,
}: {
  userId: string;
  value: UserRole;
  disabled?: boolean;
}) {
  const [pending, startTransition] = useTransition();
  const [current, setCurrent] = useState<UserRole>(value);
  return (
    <select
      aria-label="স্টাফ ভূমিকা"
      className="min-h-11 border-2 border-foreground bg-background px-2 text-sm font-bold disabled:opacity-50"
      value={current}
      disabled={pending || disabled || !userId}
      onChange={(event) => {
        const next = event.target.value as UserRole;
        const previous = current;
        setCurrent(next);
        startTransition(async () => {
          const result = await changeUserRoleAction(userId, next);
          if (result.ok) {
            toast.success("ভূমিকা হালনাগাদ হয়েছে। পরের লগইন থেকে কার্যকর হবে।");
          } else {
            setCurrent(previous);
            toast.error(result.error ?? "ভূমিকা বদলানো যায়নি।");
          }
        });
      }}
    >
      {USER_ROLES.map((role) => (
        <option key={role} value={role}>
          {USER_ROLE_META[role].label}
        </option>
      ))}
    </select>
  );
}
