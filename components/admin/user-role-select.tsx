"use client";

import { useState, useTransition } from "react";
import { Loader2Icon } from "lucide-react";
import { toast } from "sonner";

import { changeUserRoleAction } from "@/app/(dashboard)/admin/users/actions";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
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

/** Role change is a privilege change — confirm before applying, never on select. */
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
  const [pendingRole, setPendingRole] = useState<UserRole | null>(null);

  const apply = (role: UserRole) => {
    const previous = current;
    setCurrent(role);
    startTransition(async () => {
      const result = await changeUserRoleAction(userId, role);
      if (result.ok) {
        toast.success("ভূমিকা হালনাগাদ হয়েছে। পরের লগইন থেকে কার্যকর হবে।");
        setPendingRole(null);
      } else {
        setCurrent(previous);
        toast.error(result.error ?? "ভূমিকা বদলানো যায়নি।");
      }
    });
  };

  return (
    <>
      <Select
        disabled={pending || disabled || !userId}
        items={ROLE_OPTIONS}
        onValueChange={(next) => {
          if (!next || next === current) return;
          setPendingRole(next as UserRole);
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

      <Dialog
        onOpenChange={(open) => {
          if (!open) setPendingRole(null);
        }}
        open={pendingRole !== null}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>ভূমিকা বদলাবেন?</DialogTitle>
            <DialogDescription>
              {pendingRole
                ? `ভূমিকা “${USER_ROLE_META[current].label}” থেকে “${USER_ROLE_META[pendingRole].label}” হবে। অনুমতির পরিধি সঙ্গে সঙ্গে বদলে যাবে এবং ঘটনাটি অডিট লগে থাকবে।`
                : ""}
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              disabled={pending}
              onClick={() => setPendingRole(null)}
              type="button"
              variant="outline"
            >
              বাতিল
            </Button>
            <Button
              disabled={pending || !pendingRole}
              onClick={() => pendingRole && apply(pendingRole)}
              type="button"
              variant="destructive"
            >
              {pending && <Loader2Icon className="animate-spin" />}
              নিশ্চিত — ভূমিকা বদলান
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
