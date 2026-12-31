"use client";

import { useState, useTransition } from "react";
import { CopyIcon, EraserIcon, Loader2Icon } from "lucide-react";
import { toast } from "sonner";

import { redactReportAction } from "@/app/(dashboard)/admin/reports/actions";
import { FormField } from "@/components/admin/admin-controls";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";

/**
 * Standalone redaction save, independent of the publish decision.
 *
 * The editor is prefilled ONLY with a previously saved redaction —
 * never with the raw submission, so saving can never silently
 * overwrite a live public narrative with raw-derived text. Starting
 * from the raw text is a deliberate, labelled action, and the server
 * action refuses to save the raw narrative back unchanged.
 */
export function RedactReportForm({
  reportId,
  initialNarrative,
  initialNotes = "",
  rawNarrative = "",
}: {
  reportId: string;
  /** Saved redaction, or "" when none has been saved yet. */
  initialNarrative: string;
  initialNotes?: string;
  rawNarrative?: string;
}) {
  const [narrative, setNarrative] = useState(initialNarrative);
  const [notes, setNotes] = useState(initialNotes);
  const [error, setError] = useState("");
  const [pending, startTransition] = useTransition();
  const hasSavedRedaction = initialNarrative.trim().length > 0;
  const isUnchangedRaw =
    rawNarrative.trim().length > 0 &&
    narrative.trim() === rawNarrative.trim();

  return (
    <section className="border-2 border-foreground bg-card p-5 shadow-hard">
      <h3 className="flex items-center gap-2 font-heading text-sm font-bold">
        <EraserIcon className="size-4 text-primary" /> ব্যক্তিগত তথ্য রিডাকশন
      </h3>
      <p className="mt-1 text-xs leading-5 text-muted-foreground">
        প্রকাশের আগেই নাম, ফোন, এনআইডি ইত্যাদি সরিয়ে নিরাপদ বিবরণ সংরক্ষণ করুন।
        সংরক্ষিত রিডাকশন সিদ্ধান্ত ফর্মের প্রকাশযোগ্য বিবরণেও বসবে।
      </p>
      <p className="mt-2 border border-border bg-muted/40 p-2.5 text-xs leading-5 text-muted-foreground">
        {hasSavedRedaction
          ? "আগে সংরক্ষিত রিডাকশন দেখানো হচ্ছে। মূল বিবরণ এখানে স্বয়ংক্রিয়ভাবে বসানো হয় না।"
          : "এখনো কোনো রিডাকশন সংরক্ষিত হয়নি, তাই বাক্সটি খালি রাখা হয়েছে — মূল বিবরণ স্বয়ংক্রিয়ভাবে বসানো হয় না, যাতে অপরিশোধিত লেখা ভুলে সংরক্ষিত না হয়।"}
      </p>
      <form
        className="mt-3 space-y-3"
        onSubmit={(event) => {
          event.preventDefault();
          setError("");
          startTransition(async () => {
            const result = await redactReportAction(
              reportId,
              narrative.trim(),
              notes.trim() || undefined,
            );
            if (result.ok) toast.success("রিডাকশন সংরক্ষিত হয়েছে।");
            else {
              setError(result.error ?? "রিডাকশন সংরক্ষণ করা যায়নি।");
              toast.error(result.error ?? "রিডাকশন সংরক্ষণ করা যায়নি।");
            }
          });
        }}
      >
        <FormField htmlFor="redact-narrative" label="রিডাক্ট করা বিবরণ *">
          <Textarea
            className="min-h-32 leading-relaxed"
            id="redact-narrative"
            maxLength={20000}
            onChange={(event) => setNarrative(event.target.value)}
            placeholder="ব্যক্তিগত তথ্য সরিয়ে নিরাপদ বিবরণ নিজে লিখুন…"
            required
            value={narrative}
          />
        </FormField>
        {rawNarrative && !isUnchangedRaw && (
          <Button
            onClick={() => setNarrative(rawNarrative)}
            size="sm"
            type="button"
            variant="outline"
          >
            <CopyIcon /> মূল বিবরণ থেকে শুরু করুন (সম্পাদনা আবশ্যক)
          </Button>
        )}
        {isUnchangedRaw && (
          <p className="text-xs font-bold text-destructive" role="alert">
            এটি এখনো মূল বিবরণ হুবহু আছে — নাম, ফোন, এনআইডি ইত্যাদি সরিয়ে
            সম্পাদনা না করলে সংরক্ষণ করা যাবে না।
          </p>
        )}
        <FormField htmlFor="redact-notes" label="কী সরানো হলো (ঐচ্ছিক)">
          <Textarea
            className="leading-relaxed"
            id="redact-notes"
            maxLength={2000}
            onChange={(event) => setNotes(event.target.value)}
            rows={2}
            value={notes}
          />
        </FormField>
        {error && (
          <p className="text-xs font-bold text-destructive" role="alert">
            {error}
          </p>
        )}
        <Button
          disabled={pending || narrative.trim().length < 20 || isUnchangedRaw}
          type="submit"
          variant="outline"
        >
          {pending && <Loader2Icon className="animate-spin" />}
          রিডাকশন সংরক্ষণ করুন
        </Button>
      </form>
    </section>
  );
}
