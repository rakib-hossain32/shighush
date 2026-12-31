"use client";

import { useTransition } from "react";
import { EyeOffIcon, ShieldCheckIcon, Trash2Icon } from "lucide-react";
import { toast } from "sonner";

import {
  deleteEvidenceAction,
  verifyEvidenceAction,
} from "@/app/(dashboard)/admin/reports/actions";
import { ConfirmActionDialog } from "@/components/admin/confirm-action-dialog";
import { Button } from "@/components/ui/button";

export function EvidenceActions({
  reportId,
  evidenceId,
  visibility,
  canDelete,
}: {
  reportId: string;
  evidenceId: string;
  visibility: "private" | "redacted_public";
  canDelete: boolean;
}) {
  const [pending, startTransition] = useTransition();

  const setVisibility = (next: "private" | "redacted_public") =>
    startTransition(async () => {
      const result = await verifyEvidenceAction(reportId, evidenceId, next);
      if (result.ok) {
        toast.success(
          next === "redacted_public"
            ? "প্রমাণ যাচাই হয়ে প্রকাশযোগ্য হয়েছে।"
            : "প্রমাণটি আবার গোপন করা হয়েছে।",
        );
      } else {
        toast.error(result.error ?? "পরিবর্তন করা যায়নি।");
      }
    });

  return (
    <span className="inline-flex flex-wrap items-center gap-2">
      {visibility === "private" ? (
        <Button
          disabled={pending}
          onClick={() => setVisibility("redacted_public")}
          size="sm"
          type="button"
          variant="outline"
        >
          <ShieldCheckIcon /> যাচাই করে প্রকাশযোগ্য করুন
        </Button>
      ) : (
        <Button
          disabled={pending}
          onClick={() => setVisibility("private")}
          size="sm"
          type="button"
          variant="outline"
        >
          <EyeOffIcon /> গোপন করুন
        </Button>
      )}
      {canDelete && (
        <ConfirmActionDialog
          confirmLabel="মুছে ফেলুন"
          description="এই প্রমাণ ফাইলটি স্থায়ীভাবে মোছা হবে। এই কাজ ফেরানো যাবে না, এবং ঘটনাটি অডিট লগে থাকবে।"
          onConfirm={() =>
            startTransition(async () => {
              const result = await deleteEvidenceAction(reportId, evidenceId);
              if (result.ok) toast.success("প্রমাণ মোছা হয়েছে।");
              else toast.error(result.error ?? "মোছা যায়নি।");
            })
          }
          pending={pending}
          title="প্রমাণটি মুছে ফেলবেন?"
          triggerIcon={<Trash2Icon />}
          triggerLabel="মুছুন"
          triggerVariant="destructive"
        />
      )}
    </span>
  );
}
