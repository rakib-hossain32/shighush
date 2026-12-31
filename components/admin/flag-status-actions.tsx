"use client";

import { useState, useTransition } from "react";
import { Loader2Icon } from "lucide-react";
import { toast } from "sonner";

import { updateFlagStatusAction } from "@/app/(dashboard)/admin/flags/actions";
import {
  REPORT_ACTION_OPTIONS,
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
 * (privacy_leak default) or sends it back to redaction review. That
 * consequence is stated and chosen explicitly in a dialog, with a
 * review note — never applied by one unlabelled click.
 */
export function FlagStatusActions({
  flagId,
  reason,
  status,
}: {
  flagId: string;
  reason: FlagReason;
  status: FlagStatus;
}) {
  const [pending, startTransition] = useTransition();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [reportAction, setReportAction] = useState<ReportAction>(() =>
    defaultFlagReportAction(reason),
  );
  const [note, setNote] = useState("");

  if (status === "actioned" || status === "dismissed") {
    return <span className="text-[13px] text-muted-foreground">সিদ্ধান্ত সম্পন্ন</span>;
  }

  const run = (
    next: "reviewed" | "actioned" | "dismissed",
    resolution?: string,
    action?: ReportAction,
  ) =>
    startTransition(async () => {
      const result = await updateFlagStatusAction(flagId, next, resolution, action);
      if (result.ok) {
        toast.success(result.message ?? "ফ্ল্যাগের অবস্থা হালনাগাদ হয়েছে।");
        setDialogOpen(false);
      } else {
        toast.error(result.error ?? "অবস্থা বদলানো যায়নি।");
      }
    });

  return (
    <span className="inline-flex flex-wrap gap-1.5">
      {status !== "reviewed" && (
        <Button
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
        disabled={pending}
        onClick={() => setDialogOpen(true)}
        size="sm"
        type="button"
        variant="default"
      >
        ব্যবস্থা নিন…
      </Button>
      <Button
        disabled={pending}
        onClick={() => run("dismissed")}
        size="sm"
        type="button"
        variant="ghost"
      >
        খারিজ
      </Button>

      <Dialog onOpenChange={setDialogOpen} open={dialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>ফ্ল্যাগ কার্যকর করলে নথির কী হবে?</DialogTitle>
            <DialogDescription>
              সতর্কতা: “কার্যকর” করলেই নিচের ব্যবস্থা সঙ্গে সঙ্গে প্রকাশিত নথিতে
              প্রয়োগ হবে।
              {reason === "privacy_leak"
                ? " গোপনীয়তা ফাঁসের ফ্ল্যাগে ডিফল্ট ব্যবস্থা নথি সরিয়ে ফেলা।"
                : " এই কারণে ডিফল্ট ব্যবস্থা রিডাকশন পর্যালোচনায় ফেরত পাঠানো।"}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <RadioGroup
              aria-label="নথির ওপর ব্যবস্থা"
              disabled={pending}
              onValueChange={(value) => setReportAction(value as ReportAction)}
              value={reportAction}
            >
              {REPORT_ACTION_OPTIONS.map((option) => (
                <Label
                  className="items-start gap-2 text-sm font-normal"
                  key={option.value}
                >
                  <RadioGroupItem className="mt-0.5" value={option.value} />
                  <span>
                    <span className="font-bold">{option.label}</span>
                    <span className="block text-xs leading-relaxed text-muted-foreground">
                      {option.consequence}
                    </span>
                  </span>
                </Label>
              ))}
            </RadioGroup>
            <div className="space-y-2">
              <Label htmlFor={`flag-note-${flagId}`}>পর্যালোচনার নোট (ঐচ্ছিক)</Label>
              <Textarea
                id={`flag-note-${flagId}`}
                maxLength={1000}
                onChange={(event) => setNote(event.target.value)}
                placeholder="কেন এই ব্যবস্থা নেওয়া হলো — অডিটের জন্য"
                rows={3}
                value={note}
              />
            </div>
          </div>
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
    </span>
  );
}
