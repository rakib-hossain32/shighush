"use client";

import { useState, useTransition } from "react";
import { EraserIcon, Loader2Icon } from "lucide-react";
import { toast } from "sonner";

import { redactReportAction } from "@/app/(dashboard)/admin/reports/actions";
import { Button } from "@/components/ui/button";

/** Standalone redaction save, independent of the publish decision. */
export function RedactReportForm({
  reportId,
  initialNarrative,
}: {
  reportId: string;
  initialNarrative: string;
}) {
  const [narrative, setNarrative] = useState(initialNarrative);
  const [notes, setNotes] = useState("");
  const [error, setError] = useState("");
  const [pending, startTransition] = useTransition();

  return (
    <section className="border-2 border-foreground bg-card p-5 shadow-hard">
      <h3 className="flex items-center gap-2 font-heading text-sm font-bold">
        <EraserIcon className="size-4 text-primary" /> ব্যক্তিগত তথ্য রিডাকশন
      </h3>
      <p className="mt-1 text-xs leading-5 text-muted-foreground">
        প্রকাশের আগেই নাম, ফোন, এনআইডি ইত্যাদি সরিয়ে নিরাপদ বিবরণ সংরক্ষণ করুন।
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
        <label className="grid gap-1 text-xs font-bold" htmlFor="redact-narrative">
          রিডাক্ট করা বিবরণ *
          <textarea
            className="min-h-32 w-full border-2 border-border bg-background px-3 py-2 text-sm font-normal outline-none focus:border-primary"
            id="redact-narrative"
            maxLength={10000}
            onChange={(event) => setNarrative(event.target.value)}
            required
            value={narrative}
          />
        </label>
        <label className="grid gap-1 text-xs font-bold" htmlFor="redact-notes">
          কী সরানো হলো (ঐচ্ছিক)
          <input
            className="h-10 w-full border-2 border-border bg-background px-3 text-sm font-normal outline-none focus:border-primary"
            id="redact-notes"
            maxLength={2000}
            onChange={(event) => setNotes(event.target.value)}
            value={notes}
          />
        </label>
        {error && (
          <p className="text-xs font-bold text-destructive" role="alert">
            {error}
          </p>
        )}
        <Button
          className="border-2 border-foreground"
          disabled={pending || narrative.trim().length < 20}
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
