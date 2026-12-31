"use client";

import { useState, useTransition } from "react";
import { ShieldCheckIcon, Trash2Icon } from "lucide-react";
import { toast } from "sonner";

import {
  deleteEvidenceAction,
  verifyEvidenceAction,
} from "@/app/(dashboard)/admin/reports/actions";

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
  const [confirmingDelete, setConfirmingDelete] = useState(false);

  return (
    <span className="inline-flex flex-wrap items-center gap-2">
      {visibility === "private" ? (
        <button
          className="inline-flex items-center gap-1 border border-foreground bg-background px-2 py-1 text-[13px] font-bold shadow-hard-sm disabled:opacity-50"
          disabled={pending}
          onClick={() =>
            startTransition(async () => {
              const result = await verifyEvidenceAction(
                reportId,
                evidenceId,
                "redacted_public",
              );
              if (result.ok) toast.success("প্রমাণ যাচাই হয়ে প্রকাশযোগ্য হয়েছে।");
              else toast.error(result.error ?? "যাচাই করা যায়নি।");
            })
          }
          type="button"
        >
          <ShieldCheckIcon className="size-3" /> যাচাই করে প্রকাশযোগ্য করুন
        </button>
      ) : (
        <button
          className="inline-flex items-center gap-1 border border-foreground bg-background px-2 py-1 text-[13px] font-bold shadow-hard-sm disabled:opacity-50"
          disabled={pending}
          onClick={() =>
            startTransition(async () => {
              const result = await verifyEvidenceAction(
                reportId,
                evidenceId,
                "private",
              );
              if (result.ok) toast.success("প্রমাণটি আবার গোপন করা হয়েছে।");
              else toast.error(result.error ?? "পরিবর্তন করা যায়নি।");
            })
          }
          type="button"
        >
          গোপন করুন
        </button>
      )}
      {canDelete &&
        (confirmingDelete ? (
          <>
            <button
              className="text-[13px] font-bold text-destructive underline disabled:opacity-50"
              disabled={pending}
              onClick={() =>
                startTransition(async () => {
                  const result = await deleteEvidenceAction(reportId, evidenceId);
                  if (result.ok) toast.success("প্রমাণ মোছা হয়েছে।");
                  else toast.error(result.error ?? "মোছা যায়নি।");
                  setConfirmingDelete(false);
                })
              }
              type="button"
            >
              নিশ্চিত মুছুন
            </button>
            <button
              className="text-[13px] underline"
              onClick={() => setConfirmingDelete(false)}
              type="button"
            >
              বাতিল
            </button>
          </>
        ) : (
          <button
            className="inline-flex items-center gap-1 text-[13px] font-bold text-destructive underline disabled:opacity-50"
            disabled={pending}
            onClick={() => setConfirmingDelete(true)}
            type="button"
          >
            <Trash2Icon className="size-3" /> মুছুন
          </button>
        ))}
    </span>
  );
}
