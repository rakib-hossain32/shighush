"use client";

import { useId, useRef, useState, useTransition } from "react";
import { Loader2Icon } from "lucide-react";
import { toast } from "sonner";

import { updateFlagStatusAction } from "@/app/(dashboard)/admin/flags/actions";
import {
  allowedReportActionOptions,
  clampReportAction,
  defaultFlagReportAction,
  type ReportAction,
} from "@/components/admin/report-action";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Textarea } from "@/components/ui/textarea";
import type { FlagReason, FlagStatus } from "@/lib/domain/enums";

/**
 * Flag decisions. "ব্যবস্থা নেওয়া হয়েছে" (actioned) is NOT a label-only
 * change: the backend immediately removes the published report
 * (privacy_leak suggestion) or sends it back to redaction review. That
 * consequence is stated and chosen explicitly in a dialog, with a
 * review note — never applied by one unlabelled click. Dismissing is
 * equally terminal (final-state lock), so it gets the same confirm
 * dialog with an optional note instead of a one-click ghost button.
 *
 * Feedback rule: failure inside a dialog stays inline in that dialog
 * (focused, role="alert"); success is one toast as the dialog closes.
 * The non-dialog "পর্যালোচিত" action reports by toast only.
 */
export function FlagStatusActions({
  flagId,
  reason,
  status,
  reportTitle,
  canRemoveReport,
  suggestedReportAction,
}: {
  flagId: string;
  reason: FlagReason;
  status: FlagStatus;
  /** For aria-labels/dialog context; falls back to a generic name. */
  reportTitle?: string;
  /** False for Moderators: hide remove, never preselect it. */
  canRemoveReport?: boolean;
  suggestedReportAction?: ReportAction;
}) {
  const [pending, startTransition] = useTransition();
  const [dialog, setDialog] = useState<"actioned" | "dismissed" | null>(null);
  const [chosenReportAction, setChosenReportAction] =
    useState<ReportAction | null>(null);
  const [note, setNote] = useState("");
  const [error, setError] = useState("");
  const errorRef = useRef<HTMLParagraphElement>(null);
  // Desktop table + mobile card both mount this component; ids must
  // not collide between the two instances.
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");
  const suggested = clampReportAction(
    suggestedReportAction ?? defaultFlagReportAction(reason, canRemoveReport),
    canRemoveReport,
  );
  const reportAction = clampReportAction(
    chosenReportAction ?? suggested,
    canRemoveReport,
  );
  const reportActionOptions = allowedReportActionOptions(canRemoveReport);
  const context = reportTitle?.trim() ? `“${reportTitle.trim()}”` : "এই নথির";

  if (status === "actioned" || status === "dismissed") {
    return <span className="text-[13px] text-muted-foreground">সিদ্ধান্ত সম্পন্ন</span>;
  }

  const showError = (message: string) => {
    setError(message);
    requestAnimationFrame(() => errorRef.current?.focus());
  };

  const run = (
    next: "reviewed" | "actioned" | "dismissed",
    resolution?: string,
    action?: ReportAction,
  ) =>
    startTransition(async () => {
      const result = await updateFlagStatusAction(flagId, next, resolution, action);
      if (result.ok) {
        toast.success(result.message ?? "ফ্ল্যাগের অবস্থা হালনাগাদ হয়েছে।");
        setDialog(null);
        setNote("");
        setError("");
      } else if (next === "reviewed") {
        toast.error(result.error ?? "অবস্থা বদলানো যায়নি।");
      } else {
        showError(result.error ?? "অবস্থা বদলানো যায়নি। আবার চেষ্টা করুন।");
      }
    });

  const openDialog = (next: "actioned" | "dismissed") => {
    setError("");
    setDialog(next);
  };

  const errorPanel = error && (
    <p
      ref={errorRef}
      role="alert"
      tabIndex={-1}
      className="border-2 border-destructive bg-destructive/10 p-3 text-sm font-medium text-destructive outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
    >
      {error}
    </p>
  );

  return (
    <span className="inline-flex flex-wrap gap-1.5">
      {status !== "reviewed" && (
        <Button
          aria-label={`${context} ফ্ল্যাগ পর্যালোচিত হিসেবে চিহ্নিত করুন`}
          disabled={pending}
          onClick={() => run("reviewed")}
          size="sm"
          type="button"
          variant="outline"
        >
          পর্যালোচিত
        </Button>
      )}
      <Button
        aria-label={`${context} ফ্ল্যাগে ব্যবস্থা নিন`}
        disabled={pending}
        onClick={() => openDialog("actioned")}
        size="sm"
        type="button"
        variant="default"
      >
        ব্যবস্থা নিন…
      </Button>
      <Button
        aria-label={`${context} ফ্ল্যাগ খারিজ করুন`}
        disabled={pending}
        onClick={() => openDialog("dismissed")}
        size="sm"
        type="button"
        variant="ghost"
      >
        খারিজ…
      </Button>

      <Dialog
        onOpenChange={(open) => {
          if (!open && !pending) setDialog(null);
        }}
        open={dialog === "actioned"}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>ফ্ল্যাগ কার্যকর করলে নথির কী হবে?</DialogTitle>
            <DialogDescription>
              {context} ফ্ল্যাগ কার্যকর করলেই নিচের ব্যবস্থা সঙ্গে সঙ্গে
              প্রকাশিত নথিতে প্রয়োগ হবে। সিস্টেমের পরামর্শ আগে থেকে বেছে
              দেওয়া আছে; প্রয়োজনে বদলে নিন। এই সিদ্ধান্ত চূড়ান্ত।
              {canRemoveReport === false &&
                " নথি সম্পূর্ণ সরানো শুধু অ্যাডমিন করতে পারেন, তাই সেই বিকল্পটি এখানে নেই — প্রয়োজনে রিডাকশন পর্যালোচনায় পাঠান।"}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <RadioGroup
              aria-label="নথির ওপর ব্যবস্থা"
              disabled={pending}
              onValueChange={(value) =>
                setChosenReportAction(value as ReportAction)
              }
              value={reportAction}
            >
              {reportActionOptions.map((option) => (
                <Label
                  className="items-start gap-2 text-sm font-normal"
                  key={option.value}
                >
                  <RadioGroupItem className="mt-0.5" value={option.value} />
                  <span>
                    <span className="font-bold">{option.label}</span>
                    {option.value === suggested && (
                      <span className="ml-2 border border-foreground bg-card px-1.5 py-0.5 text-[11px] font-bold">
                        সিস্টেমের পরামর্শ
                      </span>
                    )}
                    <span className="block text-xs leading-relaxed text-muted-foreground">
                      {option.consequence}
                    </span>
                  </span>
                </Label>
              ))}
            </RadioGroup>
            <div className="space-y-2">
              <Label htmlFor={`flag-note-${uid}`}>পর্যালোচনার নোট (ঐচ্ছিক)</Label>
              <Textarea
                id={`flag-note-${uid}`}
                maxLength={2000}
                onChange={(event) => setNote(event.target.value)}
                placeholder="কেন এই ব্যবস্থা নেওয়া হলো — অডিটের জন্য"
                rows={3}
                value={note}
              />
            </div>
            {errorPanel}
          </div>
          <DialogFooter>
            <Button
              disabled={pending}
              onClick={() => setDialog(null)}
              type="button"
              variant="outline"
            >
              বাতিল
            </Button>
            <Button
              disabled={pending}
              onClick={() => run("actioned", note.trim() || undefined, reportAction)}
              type="button"
              variant="destructive"
            >
              {pending && <Loader2Icon className="animate-spin" />}
              নিশ্চিত — কার্যকর করুন
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog
        onOpenChange={(open) => {
          if (!open && !pending) setDialog(null);
        }}
        open={dialog === "dismissed"}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>ফ্ল্যাগটি খারিজ করবেন?</DialogTitle>
            <DialogDescription>
              {context} ফ্ল্যাগ খারিজ করা হবে এবং নথিটি যেমন প্রকাশিত আছে তেমনই
              থাকবে। এই সিদ্ধান্ত চূড়ান্ত — পরে বদলানো যাবে না।
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor={`flag-dismiss-note-${uid}`}>
                খারিজের কারণ (ঐচ্ছিক, অডিটের জন্য)
              </Label>
              <Textarea
                id={`flag-dismiss-note-${uid}`}
                maxLength={2000}
                onChange={(event) => setNote(event.target.value)}
                placeholder="কেন অভিযোগটি গ্রহণযোগ্য নয়"
                rows={3}
                value={note}
              />
            </div>
            {errorPanel}
          </div>
          <DialogFooter>
            <Button
              disabled={pending}
              onClick={() => setDialog(null)}
              type="button"
              variant="outline"
            >
              বাতিল
            </Button>
            <Button
              disabled={pending}
              onClick={() => run("dismissed", note.trim() || undefined)}
              type="button"
              variant="destructive"
            >
              {pending && <Loader2Icon className="animate-spin" />}
              নিশ্চিত — খারিজ করুন
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </span>
  );
}
