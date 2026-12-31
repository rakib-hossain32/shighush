"use client";

import { useTransition } from "react";
import { toast } from "sonner";

import { updateFlagStatusAction } from "@/app/(dashboard)/admin/flags/actions";
import { Button } from "@/components/ui/button";
import type { FlagStatus } from "@/lib/domain/enums";

const ACTIONS: Array<{
  status: "reviewed" | "actioned" | "dismissed";
  label: string;
  variant: "outline" | "default" | "ghost";
}> = [
  { status: "reviewed", label: "পর্যালোচিত", variant: "outline" },
  { status: "actioned", label: "ব্যবস্থা নেওয়া হয়েছে", variant: "default" },
  { status: "dismissed", label: "খারিজ", variant: "ghost" },
];

export function FlagStatusActions({
  flagId,
  status,
}: {
  flagId: string;
  status: FlagStatus;
}) {
  const [pending, startTransition] = useTransition();
  if (status === "actioned" || status === "dismissed") {
    return <span className="text-[13px] text-muted-foreground">সিদ্ধান্ত সম্পন্ন</span>;
  }
  return (
    <span className="inline-flex flex-wrap gap-1.5">
      {ACTIONS.filter((action) => action.status !== status).map((action) => (
        <Button
          disabled={pending}
          key={action.status}
          onClick={() =>
            startTransition(async () => {
              const result = await updateFlagStatusAction(flagId, action.status);
              if (result.ok) toast.success("ফ্ল্যাগের অবস্থা হালনাগাদ হয়েছে।");
              else toast.error(result.error ?? "অবস্থা বদলানো যায়নি।");
            })
          }
          size="sm"
          type="button"
          variant={action.variant}
        >
          {action.label}
        </Button>
      ))}
    </span>
  );
}
