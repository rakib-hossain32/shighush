"use client";

import { useState, useTransition } from "react";
import { EyeOffIcon, Loader2Icon, ShieldCheckIcon, Trash2Icon } from "lucide-react";
import { toast } from "sonner";

import {
  deleteEvidenceAction,
  verifyEvidenceAction,
} from "@/app/(dashboard)/admin/reports/actions";
import { ConfirmActionDialog } from "@/components/admin/confirm-action-dialog";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";

/**
 * Evidence visibility. Honest mechanics: there is no redacted copy and
 * no EXIF stripping — "redacted_public" publishes the ORIGINAL file.
 * The publish action therefore requires an explicit attestation that
 * face/signature/EXIF were checked, mirroring the publish PII gate.
 */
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
  const [dialogOpen, setDialogOpen] = useState(false);
  const [attested, setAttested] = useState(false);

  const setVisibility = (next: "private" | "redacted_public") =>
    startTransition(async () => {
      const result = await verifyEvidenceAction(reportId, evidenceId, next);
      if (result.ok) {
        toast.success(
          next === "redacted_public"
            ? "মূল ফাইলটি প্রকাশযোগ্য করা হয়েছে।"
            : "প্রমাণটি আবার গোপন করা হয়েছে।",
        );
        setDialogOpen(false);
        setAttested(false);
      } else {
        toast.error(result.error ?? "পরিবর্তন করা যায়নি।");
      }
    });

  return (
    <span className="inline-flex flex-wrap items-center gap-2">
      {visibility === "private" ? (
        <Button
          disabled={pending}
          onClick={() => setDialogOpen(true)}
          size="sm"
          type="button"
          variant="outline"
        >
          <ShieldCheckIcon /> মূল ফাইল প্রকাশযোগ্য করুন…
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

      <Dialog
        onOpenChange={(open) => {
          setDialogOpen(open);
          if (!open) setAttested(false);
        }}
        open={dialogOpen}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>মূল ফাইলটি প্রকাশযোগ্য করবেন?</DialogTitle>
            <DialogDescription>
              সতর্কতা: কোনো রিডাক্টেড কপি তৈরি হয় না এবং EXIF/GPS মোছা হয় না —
              প্রকাশযোগ্য করলে মূল ফাইলটিই (মেটাডাটাসহ) পাবলিক ডাউনলোডের জন্য
              উন্মুক্ত হবে, নথি প্রকাশিত থাকলে।
            </DialogDescription>
          </DialogHeader>
          <Label className="items-start gap-2 text-sm leading-6 font-normal">
            <Checkbox
              checked={attested}
              className="mt-1"
              onChange={(event) => setAttested(event.target.checked)}
            />
            <span>
              আমি ফাইলটি খুলে দেখেছি: মুখ, স্বাক্ষর, ফোন/NID বা অন্য ব্যক্তিগত
              তথ্য নেই, এবং EXIF/GPS থাকলেও তা প্রকাশে ঝুঁকি তৈরি করবে না।
            </span>
          </Label>
          <DialogFooter>
            <Button
              disabled={pending}
              onClick={() => setDialogOpen(false)}
              type="button"
              variant="outline"
            >
              বাতিল
            </Button>
            <Button
              disabled={pending || !attested}
              onClick={() => setVisibility("redacted_public")}
              type="button"
              variant="destructive"
            >
              {pending && <Loader2Icon className="animate-spin" />}
              নিশ্চিত — মূল ফাইল প্রকাশযোগ্য করুন
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </span>
  );
}
