"use client";

import { useRef, useState, useTransition } from "react";
import { CheckCircle2, ClipboardCheck, Loader2, XCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "@/components/ui/select";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { MetaBadge } from "@/components/ui/status-badge";
import {
  allowedReportActionOptions,
  clampReportAction,
  defaultAppealReportAction,
  reportActionConsequence,
  reportActionLabel,
  type ReportAction,
} from "@/components/admin/report-action";
import { REPORT_STATUS_META, type ReportStatus } from "@/lib/domain/enums";
import type { Appeal } from "@/services";
import { isAppealPending, type AppealStatusUpdater } from "./appeal-utils";

/**
 * Appeal decision. Both outcomes are terminal (the backend 409s a
 * re-decide), and upholding can unpublish the report immediately, so:
 *  - no decision is preselected — staff choose upheld/rejected;
 *  - the report-effect radio preselects the *backend suggestion*
 *    (`suggestedReportAction`), never a locally invented default;
 *  - submitting opens a confirmation naming the case and the exact
 *    effect before anything is applied.
 * Feedback: validation/failure inline (role="alert", focused);
 * success is the caller's toast as the sheet closes. Never both.
 */
export function AppealDecisionForm({
  appeal,
  onStatusUpdate,
  onDone,
}: {
  appeal: Appeal;
  onStatusUpdate: AppealStatusUpdater;
  onDone: () => void;
}) {
  const canRemoveReport = appeal.canRemoveReport;
  // Moderators (canRemoveReport:false) never see or preselect remove,
  // even when the backend suggestion for a privacy appeal is remove.
  const suggested = clampReportAction(
    appeal.suggestedReportAction ??
      defaultAppealReportAction(appeal.reason, canRemoveReport),
    canRemoveReport,
  );
  const reportActionOptions = allowedReportActionOptions(canRemoveReport);
  const [decision, setDecision] = useState<"upheld" | "rejected" | null>(null);
  // Null until staff choose: the effective value follows the backend
  // suggestion, including when fresh detail lands after the sheet
  // opens. Once chosen, the staff choice wins.
  const [chosenReportAction, setChosenReportAction] =
    useState<ReportAction | null>(null);
  const reportAction = clampReportAction(
    chosenReportAction ?? suggested,
    canRemoveReport,
  );
  const [note, setNote] = useState("");
  const [error, setError] = useState("");
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [pending, startTransition] = useTransition();
  const errorRef = useRef<HTMLParagraphElement>(null);

  if (!isAppealPending(appeal)) return null;

  const showError = (message: string) => {
    setError(message);
    // Move focus to the error so keyboard/screen-reader users land on
    // it instead of hunting for what changed.
    requestAnimationFrame(() => errorRef.current?.focus());
  };

  const startReview = () =>
    startTransition(async () => {
      const result = await onStatusUpdate(appeal.id, "in_review");
      if (!result.ok) {
        showError(result.error ?? "পর্যালোচনা শুরু করা যায়নি। আবার চেষ্টা করুন।");
      } else {
        setError("");
      }
    });

  const validate = (): boolean => {
    if (!decision) {
      showError("আগে সিদ্ধান্ত বেছে নিন — আপিল গ্রহণ নাকি খারিজ।");
      return false;
    }
    if (!note.trim()) {
      showError("গ্রহণ বা খারিজের কারণ লিখুন।");
      return false;
    }
    setError("");
    return true;
  };

  const applyDecision = () => {
    if (!decision) return;
    startTransition(async () => {
      const result = await onStatusUpdate(
        appeal.id,
        decision,
        note.trim(),
        decision === "upheld" ? reportAction : undefined,
      );
      setConfirmOpen(false);
      if (result.ok) {
        onDone();
      } else {
        showError(result.error ?? "সিদ্ধান্ত সংরক্ষণ করা যায়নি। আবার চেষ্টা করুন।");
      }
    });
  };

  const reportStatusMeta = appeal.reportStatus
    ? REPORT_STATUS_META[appeal.reportStatus as ReportStatus]
    : undefined;

  return (
    <section className="space-y-4">
      <h3 className="flex items-center gap-2 text-sm font-bold">
        <ClipboardCheck className="size-4" /> পর্যালোচনার সিদ্ধান্ত
      </h3>
      {appeal.status === "received" && (
        <Button variant="outline" disabled={pending} onClick={startReview}>
          <ClipboardCheck /> পর্যালোচনা শুরু করুন
        </Button>
      )}
      <form
        className="space-y-4"
        onSubmit={(event) => {
          event.preventDefault();
          if (validate()) setConfirmOpen(true);
        }}
      >
        <div className="space-y-2">
          <Label htmlFor="appeal-decision">সিদ্ধান্ত *</Label>
          <Select
            value={decision ?? undefined}
            onValueChange={(value) => {
              if (value === "upheld" || value === "rejected") {
                setDecision(value);
                setError("");
              }
            }}
            disabled={pending}
          >
            <SelectTrigger id="appeal-decision" className="w-full">
              <SelectValue placeholder="সিদ্ধান্ত বেছে নিন">
                {decision === "upheld"
                  ? "আপিল গ্রহণ"
                  : decision === "rejected"
                    ? "আপিল খারিজ"
                    : undefined}
              </SelectValue>
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="upheld">
                <CheckCircle2 /> আপিল গ্রহণ
              </SelectItem>
              <SelectItem value="rejected">
                <XCircle /> আপিল খারিজ
              </SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2">
          <Label htmlFor="appeal-resolution">
            {decision === "rejected"
              ? "কেন খারিজ করা হচ্ছে?"
              : "কী ব্যবস্থা নেওয়া হয়েছে?"}{" "}
            <span className="text-destructive">*</span>
          </Label>
          <Textarea
            id="appeal-resolution"
            value={note}
            onChange={(event) => {
              setNote(event.target.value);
              setError("");
            }}
            maxLength={2000}
            rows={4}
            disabled={pending}
            aria-invalid={!!error}
            aria-describedby="appeal-note-help"
            className="resize-y"
          />
          <p id="appeal-note-help" className="text-xs text-muted-foreground">
            ইমেইল সেবা চালু থাকলে এই নোট আবেদনকারীর সিদ্ধান্তের ইমেইলে যাবে।
            ব্যক্তিগত বা অভ্যন্তরীণ স্টাফ তথ্য লিখবেন না।
          </p>
        </div>

        {decision === "upheld" && (
          <div className="space-y-2 border-2 border-destructive/60 bg-destructive/5 p-3">
            <p id="appeal-report-action-label" className="text-sm font-bold">
              আপিল গ্রহণে প্রকাশিত নথির কী হবে? *
            </p>
            <p className="text-xs leading-relaxed text-muted-foreground">
              সতর্কতা: আপিল গ্রহণ করলেই নিচের ব্যবস্থা সঙ্গে সঙ্গে নথিতে প্রয়োগ
              হবে — এটি আলাদা ধাপ নয়। সিস্টেমের পরামর্শ আগে থেকে বেছে দেওয়া
              আছে; প্রয়োজনে বদলে নিন।
              {appeal.reason === "institution_response" &&
                " প্রতিষ্ঠানের জবাবটি নথির রিভিউ পেজ থেকে আলাদাভাবে যুক্ত করতে হবে।"}
              {canRemoveReport === false &&
                " নথি সম্পূর্ণ সরানো শুধু অ্যাডমিন করতে পারেন, তাই সেই বিকল্পটি এখানে নেই — প্রয়োজনে রিডাকশন পর্যালোচনায় পাঠান।"}
            </p>
            {reportStatusMeta && (
              <p className="flex flex-wrap items-center gap-2 text-xs">
                <span className="text-muted-foreground">নথির বর্তমান অবস্থা:</span>
                <MetaBadge meta={reportStatusMeta} size="sm" />
              </p>
            )}
            <RadioGroup
              aria-labelledby="appeal-report-action-label"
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
          </div>
        )}

        {error && (
          <p
            ref={errorRef}
            role="alert"
            tabIndex={-1}
            className="border-2 border-destructive bg-destructive/10 p-3 text-sm font-medium text-destructive outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
          >
            {error}
          </p>
        )}

        <Button
          type="submit"
          variant={decision === "rejected" ? "destructive" : "default"}
          disabled={pending}
          className="w-full"
        >
          {pending ? <Loader2 className="animate-spin" /> : <ClipboardCheck />}
          {pending ? "সংরক্ষণ হচ্ছে..." : "সিদ্ধান্ত যাচাই করে সংরক্ষণ করুন…"}
        </Button>
      </form>

      <Dialog
        open={confirmOpen}
        onOpenChange={(open) => {
          if (!pending) setConfirmOpen(open);
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {decision === "upheld"
                ? "আপিল গ্রহণ নিশ্চিত করবেন?"
                : "আপিল খারিজ নিশ্চিত করবেন?"}
            </DialogTitle>
            <DialogDescription>
              {appeal.caseId ? `নথি ${appeal.caseId}` : "এই নথির"} আপিল{" "}
              {decision === "upheld" ? "গ্রহণ" : "খারিজ"} করা হবে।
              {decision === "upheld" &&
                ` নথির ওপর ব্যবস্থা: “${reportActionLabel(reportAction)}” — ${reportActionConsequence(reportAction)}`}{" "}
              এই সিদ্ধান্ত চূড়ান্ত; পরে বদলানো যাবে না। আবেদনকারীকে সিদ্ধান্তের
              নোটসহ জানানো হবে (ইমেইল সেবা চালু থাকলে)।
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              disabled={pending}
              onClick={() => setConfirmOpen(false)}
              type="button"
              variant="outline"
            >
              বাতিল
            </Button>
            <Button
              disabled={pending}
              onClick={applyDecision}
              type="button"
              variant={
                decision === "rejected" || reportAction === "remove"
                  ? "destructive"
                  : "default"
              }
            >
              {pending && <Loader2 className="animate-spin" />}
              নিশ্চিত — সিদ্ধান্ত সংরক্ষণ করুন
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </section>
  );
}
