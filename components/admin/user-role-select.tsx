"use client";

import { useRef, useState, useTransition } from "react";
import { Loader2Icon, TriangleAlertIcon } from "lucide-react";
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

/**
 * Role change is a privilege change — confirm before applying, never on
 * select. The dialog states the real consequences: the backend bumps
 * `tokenVersion`, so the staffer's live session dies immediately (not
 * "from next login"), and demoting/deactivating the last active Admin
 * would lock the platform out of staff management — the backend
 * refuses it, and the UI warns before staff try.
 *
 * Feedback rule: failure stays inline in the dialog; success is one
 * toast as the dialog closes.
 */
export function UserRoleSelect({
  userId,
  userName,
  value,
  isActive = true,
  disabled = false,
}: {
  userId: string;
  userName?: string;
  value: UserRole;
  isActive?: boolean;
  disabled?: boolean;
}) {
  const [pending, startTransition] = useTransition();
  // Optimistic local role, tagged with the server value it was based
  // on. When the server value moves (revalidation, another Admin's
  // change) the tag stops matching and the server role wins — the
  // select never shows a stale role indefinitely.
  const [local, setLocal] = useState<{ role: UserRole; basedOn: UserRole } | null>(
    null,
  );
  const current = local && local.basedOn === value ? local.role : value;
  const [pendingRole, setPendingRole] = useState<UserRole | null>(null);
  const [error, setError] = useState("");
  const errorRef = useRef<HTMLParagraphElement>(null);

  const name = userName?.trim() ? `“${userName.trim()}”` : "এই স্টাফের";
  const demoting = current === "Admin" && pendingRole === "Moderator";
  const promoting = current === "Moderator" && pendingRole === "Admin";

  const apply = (role: UserRole) => {
    setError("");
    startTransition(async () => {
      const result = await changeUserRoleAction(userId, role);
      if (result.ok) {
        setLocal({ role, basedOn: value });
        setPendingRole(null);
        toast.success(
          `${name} ভূমিকা এখন “${USER_ROLE_META[role].label}”। তাঁর চলমান সেশন বাতিল হয়েছে — নতুন ভূমিকায় আবার লগইন করতে হবে।`,
        );
      } else {
        setLocal(null);
        setError(result.error ?? "ভূমিকা বদলানো যায়নি। আবার চেষ্টা করুন।");
        requestAnimationFrame(() => errorRef.current?.focus());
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
          setError("");
          setPendingRole(next as UserRole);
        }}
        value={current}
      >
        <SelectTrigger
          aria-label={`${name} ভূমিকা বদলান (বর্তমানে ${USER_ROLE_META[current].label})`}
          className="min-w-32"
          size="sm"
        >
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
          if (!open && !pending) {
            setPendingRole(null);
            setError("");
          }
        }}
        open={pendingRole !== null}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {promoting
                ? "অ্যাডমিন হিসেবে উন্নীত করবেন?"
                : demoting
                  ? "মডারেটর হিসেবে নামিয়ে দেবেন?"
                  : "ভূমিকা বদলাবেন?"}
            </DialogTitle>
            <DialogDescription>
              {pendingRole
                ? `${name} ভূমিকা “${USER_ROLE_META[current].label}” থেকে “${USER_ROLE_META[pendingRole].label}” হবে।`
                : ""}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-3 text-sm leading-6">
            {promoting && (
              <p className="border-2 border-destructive/60 bg-destructive/5 p-3">
                অ্যাডমিন পূর্ণ নিয়ন্ত্রণ পান — স্টাফ তৈরি/ভূমিকা বদল, অডিট লগ
                দেখা, প্রকাশিত নথি সরানোসহ সবকিছু। শুধু সম্পূর্ণ বিশ্বস্ত
                ব্যক্তিকেই এই ভূমিকা দিন।
              </p>
            )}
            {demoting && (
              <p className="border-2 border-destructive/60 bg-destructive/5 p-3">
                <TriangleAlertIcon className="mr-1 inline size-4 align-[-2px] text-destructive" />
                <strong>লকআউট সতর্কতা:</strong> তিনি যদি শেষ সক্রিয় অ্যাডমিন
                হন, এই পরিবর্তনে প্ল্যাটফর্মে আর কোনো অ্যাডমিন থাকবে না এবং
                স্টাফ পরিচালনায় ঢোকা যাবে না — সিস্টেম সেক্ষেত্রে পরিবর্তনটি
                আটকে দেবে। আগে নিশ্চিত করুন আরেকজন সক্রিয় অ্যাডমিন আছেন।
                তাঁর দায়িত্বে থাকা খোলা নথি তাঁর কাছেই থেকে যাবে; প্রয়োজনে
                আগে অন্য মডারেটরকে বণ্টন করুন।
              </p>
            )}
            <p className="text-muted-foreground">
              পরিবর্তনটি সঙ্গে সঙ্গে কার্যকর হবে: তাঁর চলমান সেশন বাতিল হয়ে
              যাবে এবং নতুন ভূমিকায় আবার লগইন করতে হবে।
              {!isActive &&
                " অ্যাকাউন্টটি এখন নিষ্ক্রিয় — ভূমিকা বদলালেও তিনি লগইন করতে পারবেন না, যতক্ষণ না আবার সক্রিয় করা হয়।"}{" "}
              ঘটনাটি অডিট লগে থাকবে।
            </p>
            {error && (
              <p
                ref={errorRef}
                role="alert"
                tabIndex={-1}
                className="border-2 border-destructive bg-destructive/10 p-3 font-medium text-destructive outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
              >
                {error}
              </p>
            )}
          </div>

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
