"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { Link2Icon, PlusIcon, Trash2Icon } from "lucide-react";
import { toast } from "sonner";

import { ConfirmActionDialog } from "@/components/admin/confirm-action-dialog";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export type CandidateActionResult = {
  ok?: boolean;
  error?: string;
  message?: string;
};

/**
 * Actions for one candidate-queue row (institution or person):
 * create a new registry record (prefilled), merge/link into an existing
 * record, or dismiss the name as junk. Same shadcn control language as
 * the rest of the admin console.
 */
export function CandidateActions({
  candidateName,
  createHref,
  createLabel,
  linkOptions,
  linkPlaceholder,
  onLink,
  onDismiss,
}: {
  candidateName: string;
  createHref: string;
  createLabel: string;
  linkOptions: Array<{ id: string; label: string }>;
  linkPlaceholder: string;
  onLink: (existingId: string) => Promise<CandidateActionResult>;
  onDismiss: () => Promise<CandidateActionResult>;
}) {
  const [selected, setSelected] = useState("");
  const [pending, startTransition] = useTransition();

  const run = (action: () => Promise<CandidateActionResult>) => {
    startTransition(async () => {
      const result = await action();
      if (result.ok) toast.success(result.message ?? "সম্পন্ন হয়েছে।");
      else toast.error(result.error ?? "কাজটি করা যায়নি। আবার চেষ্টা করুন।");
    });
  };

  return (
    <span className="flex flex-wrap items-center gap-2">
      <Button asChild size="sm" variant="outline">
        <Link href={createHref}>
          <PlusIcon />
          {createLabel}
        </Link>
      </Button>
      {linkOptions.length > 0 && (
        <>
          <Select
            items={linkOptions.map((option) => ({
              value: option.id,
              label: option.label,
            }))}
            onValueChange={(value) => setSelected(value ?? "")}
            value={selected}
          >
            <SelectTrigger
              aria-label={`“${candidateName}” কোন বিদ্যমান রেকর্ডে যুক্ত হবে`}
              className="min-w-44"
              size="sm"
            >
              <SelectValue placeholder={linkPlaceholder} />
            </SelectTrigger>
            <SelectContent>
              {linkOptions.map((option) => (
                <SelectItem key={option.id} value={option.id}>
                  {option.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Button
            disabled={!selected || pending}
            onClick={() => run(() => onLink(selected))}
            size="sm"
            type="button"
            variant="outline"
          >
            <Link2Icon />
            বিদ্যমানে যুক্ত করুন
          </Button>
        </>
      )}
      <ConfirmActionDialog
        confirmLabel="বাতিল করুন"
        description={`“${candidateName}” candidate queue থেকে সরিয়ে দেওয়া হবে। মূল রিপোর্টগুলো অপরিবর্তিত থাকবে।`}
        onConfirm={() => run(onDismiss)}
        pending={pending}
        title="candidate নাম বাতিল করবেন?"
        triggerIcon={<Trash2Icon />}
        triggerLabel="বাতিল"
        triggerVariant="ghost"
      />
    </span>
  );
}
