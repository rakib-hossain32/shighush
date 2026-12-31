"use client";

import { useState, useTransition } from "react";
import { toast } from "sonner";

import { changeUserRoleAction } from "@/app/(dashboard)/admin/users/actions";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { USER_ROLES, USER_ROLE_META, type UserRole } from "@/lib/domain/enums";

const ROLE_OPTIONS = USER_ROLES.map((role) => ({
  value: role,
  label: USER_ROLE_META[role].label,
}));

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
    <Select
      disabled={pending || disabled || !userId}
      items={ROLE_OPTIONS}
      onValueChange={(next) => {
        if (!next) return;
        const role = next as UserRole;
        const previous = current;
        setCurrent(role);
        startTransition(async () => {
          const result = await changeUserRoleAction(userId, role);
          if (result.ok) {
            toast.success("ভূমিকা হালনাগাদ হয়েছে। পরের লগইন থেকে কার্যকর হবে।");
          } else {
            setCurrent(previous);
            toast.error(result.error ?? "ভূমিকা বদলানো যায়নি।");
          }
        });
      }}
      value={current}
    >
      <SelectTrigger aria-label="স্টাফ ভূমিকা" size="sm">
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        {ROLE_OPTIONS.map((option) => (
          <SelectItem key={option.value} value={option.value}>
            {option.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
