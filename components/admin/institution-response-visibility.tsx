"use client";

import { useTransition } from "react";
import { EyeIcon, EyeOffIcon, Loader2Icon } from "lucide-react";
import { toast } from "sonner";

import { setInstitutionResponseVisibilityAction } from "@/app/(dashboard)/admin/reports/actions";
import { ConfirmActionDialog } from "@/components/admin/confirm-action-dialog";
import { Button } from "@/components/ui/button";
import { StatusBadge } from "@/components/ui/status-badge";
import type { InstitutionResponseStatus } from "@/services/_shared/types";

/**
 * Hide/publish toggle for one institution response on the moderation
 * detail. Hiding removes a public right-to-reply from every public
 * page, so it goes through the shared AlertDialog confirmation;
 * re-publishing only restores visibility and is a plain button, the
 * same split as evidence visibility. The badge always shows the
 * current state — staff keep seeing hidden responses here.
 */
export function InstitutionResponseVisibility({
  reportId,
  responseId,
  status,
  institutionSlug,
}: {
  reportId: string;
  responseId: string;
  /** Staff payloads carry it; absent must not be read as hidden. */
  status?: InstitutionResponseStatus;
  institutionSlug?: string;
}) {
  const [pending, startTransition] = useTransition();
  const isHidden = status === "hidden";

  const setVisibility = (next: InstitutionResponseStatus) =>
    startTransition(async () => {
      const result = await setInstitutionResponseVisibilityAction({
        reportId,
        responseId,
        status: next,
        institutionSlug: institutionSlug || undefined,
      });
      if (result.ok) {
        toast.success(
          next === "hidden"
            ? "জবাবটি লুকানো হয়েছে। পাবলিক পাতায় আর দেখা যাবে না।"
            : "জবাবটি আবার প্রকাশিত হয়েছে।",
        );
      } else {
        toast.error(
          result.error ??
            (next === "hidden"
              ? "জবাবটি লুকানো যায়নি।"
              : "জবাবটি আবার প্রকাশ করা যায়নি।"),
        );
      }
    });

  return (
    <span className="inline-flex flex-wrap items-center gap-2">
      <StatusBadge size="sm" tone={isHidden ? "warning" : "success"}>
        {isHidden ? "লুকানো" : "প্রকাশিত"}
      </StatusBadge>
      {isHidden ? (
        <Button
          disabled={pending}
          onClick={() => setVisibility("published")}
          size="sm"
          type="button"
          variant="outline"
        >
          {pending ? <Loader2Icon className="animate-spin" /> : <EyeIcon />}
          আবার প্রকাশ করুন
        </Button>
      ) : (
        <ConfirmActionDialog
          confirmLabel="লুকিয়ে ফেলুন"
          description="এই জবাবটি পাবলিক নথি ও প্রতিষ্ঠানের পাতা থেকে সরিয়ে ফেলা হবে। জবাবটি মুছবে না — স্টাফরা এই পাতায় দেখতে পাবেন এবং পরে আবার প্রকাশ করা যাবে।"
          onConfirm={() => setVisibility("hidden")}
          pending={pending}
          title="জবাবটি লুকিয়ে ফেলবেন?"
          triggerAriaLabel="প্রতিষ্ঠানের জবাব লুকিয়ে ফেলুন"
          triggerIcon={<EyeOffIcon />}
          triggerLabel="লুকিয়ে ফেলুন"
          triggerVariant="outline"
        />
      )}
    </span>
  );
}
