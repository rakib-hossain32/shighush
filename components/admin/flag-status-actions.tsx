"use client";

import { useTransition } from "react";
import { toast } from "sonner";

import { updateFlagStatusAction } from "@/app/(dashboard)/admin/flags/actions";
import type { FlagStatus } from "@/lib/domain/enums";

const ACTIONS: Array<{ status: "reviewed" | "actioned" | "dismissed"; label: string }> = [
  { status: "reviewed", label: "পর্যালোচিত" },
  { status: "actioned", label: "ব্যবস্থা নেওয়া হয়েছে" },
  { status: "dismissed", label: "খারিজ" },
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
        <button
          className="border border-foreground bg-background px-2 py-1 text-[13px] font-bold shadow-hard-sm transition-all hover:translate-x-0.5 hover:translate-y-0.5 hover:shadow-none disabled:opacity-50"
          disabled={pending}
          key={action.status}
          onClick={() =>
            startTransition(async () => {
              const result = await updateFlagStatusAction(flagId, action.status);
              if (result.ok) toast.success("ফ্ল্যাগের অবস্থা হালনাগাদ হয়েছে।");
              else toast.error(result.error ?? "অবস্থা বদলানো যায়নি।");
            })
          }
          type="button"
        >
          {action.label}
        </button>
      ))}
    </span>
  );
}
