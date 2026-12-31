"use client";

import { useState, useTransition } from "react";
import {
  EyeIcon,
  EyeOffIcon,
  Loader2Icon,
  ShieldCheckIcon,
  ShieldOffIcon,
  Trash2Icon,
} from "lucide-react";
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
import type { EvidenceType } from "@/lib/domain/enums";

/**
 * Evidence verification and publication are separate decisions:
 *
 *  - "যাচাই করুন (গোপন থাকবে)" records that staff checked the file;
 *    it stays private. This is what `official_record` needs, and it
 *    works for PDF/document/audio/video too.
 *  - "প্রকাশযোগ্য করুন" additionally makes a metadata-stripped copy
 *    public (images only — the backend refuses other types and never
 *    serves the original publicly). Visible content is unchanged, so
 *    faces/signatures/numbers in the image remain the moderator's
 *    responsibility, hence the attestation.
 *  - Hiding keeps the verification; un-verifying forces the file
 *    private and removes the public copy.
 */
export function EvidenceActions({
  reportId,
  evidenceId,
  visibility,
  verified,
  type,
  canDelete,
}: {
  reportId: string;
  evidenceId: string;
  visibility: "private" | "redacted_public";
  verified?: boolean;
  type: EvidenceType;
  canDelete: boolean;
}) {
  const [pending, startTransition] = useTransition();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [attested, setAttested] = useState(false);
  const isPublic = visibility === "redacted_public";
  const publishable = type === "image";

  const apply = (
    change: { verified: boolean; visibility: "private" | "redacted_public" },
    successMessage: string,
  ) =>
    startTransition(async () => {
      const result = await verifyEvidenceAction(reportId, evidenceId, change);
      if (result.ok) {
        toast.success(successMessage);
        setDialogOpen(false);
        setAttested(false);
      } else {
        toast.error(result.error ?? "পরিবর্তন করা যায়নি।");
      }
    });

  return (
    <span className="inline-flex flex-wrap items-center gap-2">
      {!verified && (
        <Button
          disabled={pending}
          onClick={() =>
            apply(
              { verified: true, visibility: "private" },
              "প্রমাণ যাচাইকৃত হিসেবে চিহ্নিত হয়েছে — গোপনই থাকবে, প্রকাশিত হয়নি।",
            )
          }
          size="sm"
          type="button"
          variant="outline"
        >
          {pending ? <Loader2Icon className="animate-spin" /> : <ShieldCheckIcon />}
          যাচাই করুন (গোপন থাকবে)
        </Button>
      )}
      {!isPublic &&
        (publishable ? (
          <Button
            disabled={pending}
            onClick={() => setDialogOpen(true)}
            size="sm"
            type="button"
            variant="outline"
          >
            <EyeIcon /> প্রকাশযোগ্য করুন…
          </Button>
        ) : (
          <span className="text-xs leading-5 text-muted-foreground">
            PDF/নথি/অডিও/ভিডিওর মেটাডেটা-মুক্ত প্রকাশযোগ্য কপি তৈরি হয় না —
            যাচাই করে গোপন রাখুন।
          </span>
        ))}
      {isPublic && (
        <Button
          disabled={pending}
          onClick={() =>
            apply(
              { verified: true, visibility: "private" },
              "প্রমাণ আবার গোপন করা হয়েছে — যাচাইকৃত অবস্থা বহাল আছে।",
            )
          }
          size="sm"
          type="button"
          variant="outline"
        >
          <EyeOffIcon /> গোপন করুন (যাচাই থাকবে)
        </Button>
      )}
      {verified && (
        <ConfirmActionDialog
          confirmLabel="যাচাই বাতিল করুন"
          description={
            isPublic
              ? "যাচাই বাতিল করলে প্রমাণটি গোপন হয়ে যাবে এবং প্রকাশযোগ্য কপিটি সরিয়ে ফেলা হবে।"
              : "যাচাই বাতিল করলে প্রমাণটি আবার অযাচাইকৃত হিসেবে চিহ্নিত হবে।"
          }
          onConfirm={() =>
            apply(
              { verified: false, visibility: "private" },
              "যাচাই বাতিল হয়েছে — প্রমাণটি গোপন ও অযাচাইকৃত।",
            )
          }
          pending={pending}
          title="প্রমাণের যাচাই বাতিল করবেন?"
          triggerIcon={<ShieldOffIcon />}
          triggerLabel="যাচাই বাতিল"
          triggerVariant="outline"
        />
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
            <DialogTitle>প্রমাণটি প্রকাশযোগ্য করবেন?</DialogTitle>
            <DialogDescription>
              মূল ফাইল প্রকাশিত হবে না — EXIF/GPSসহ মেটাডেটা সরানো একটি আলাদা
              কপি তৈরি হবে এবং নথি প্রকাশিত থাকলে পাবলিক ডাউনলোডে শুধু সেই
              কপিটিই যাবে। কিন্তু ছবির দৃশ্যমান অংশ বদলাবে না: মুখ, স্বাক্ষর,
              ফোন/NID বা অন্য ব্যক্তিগত তথ্য ছবিতে থাকলে তা প্রকাশ্যেই থেকে
              যাবে। প্রকাশযোগ্য করলে প্রমাণটি যাচাইকৃতও চিহ্নিত হবে।
            </DialogDescription>
          </DialogHeader>
          <Label className="items-start gap-2 text-sm leading-6 font-normal">
            <Checkbox
              checked={attested}
              className="mt-1"
              onChange={(event) => setAttested(event.target.checked)}
            />
            <span>
              আমি ফাইলটি খুলে দেখেছি: দৃশ্যমান অংশে মুখ, স্বাক্ষর, ফোন/NID বা
              অন্য ব্যক্তিগত তথ্য নেই যা প্রকাশে ঝুঁকি তৈরি করবে।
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
              onClick={() =>
                apply(
                  { verified: true, visibility: "redacted_public" },
                  "মেটাডেটা-মুক্ত কপি প্রকাশযোগ্য করা হয়েছে।",
                )
              }
              type="button"
              variant="destructive"
            >
              {pending && <Loader2Icon className="animate-spin" />}
              নিশ্চিত — প্রকাশযোগ্য করুন
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </span>
  );
}
