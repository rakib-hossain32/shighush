"use client";

import { useState, useTransition } from "react";
import { CheckCircle2, Flag, Loader2, Send } from "lucide-react";
import { toast } from "sonner";

import { submitFlagAction } from "@/app/(public)/reports/[slug]/actions";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  FLAG_REASONS,
  FLAG_REASON_META,
  type FlagReason,
} from "@/lib/domain/enums";
import { formatCaseId } from "@/lib/format";
import type { PublicReport } from "@/services/_shared/types";

/**
 * Public flagging from the report detail page. Anonymous by default;
 * the optional email is stored for follow-up only and is never shown
 * publicly. Rate-limit (429) and other backend failures surface as
 * Bengali messages from the server action.
 */
export function ReportFlagForm({ report }: { report: PublicReport }) {
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState<FlagReason>("privacy_leak");
  const [detail, setDetail] = useState("");
  const [contactEmail, setContactEmail] = useState("");
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);
  const [pending, startTransition] = useTransition();

  if (done) {
    return (
      <Card className="border-2 border-success bg-success p-4 shadow-hard-sm dark:bg-success/30">
        <p className="flex items-start gap-2 text-sm font-bold text-foreground">
          <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-success" />
          আপনার আপত্তি মডারেশন টিমের কাছে পৌঁছেছে। গোপনীয়তা-সংক্রান্ত আপত্তি
          অগ্রাধিকার ভিত্তিতে দেখা হয়।
        </p>
      </Card>
    );
  }

  return (
    <Card className="border-2 border-foreground bg-card p-3 shadow-hard-sm sm:p-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-0.5">
          <p className="flex items-center gap-1.5 text-xs font-bold text-foreground">
            <Flag className="size-3.5 shrink-0 text-destructive" />
            এই নথিতে ব্যক্তিগত তথ্য বা ভুল কিছু আছে?
          </p>
          <p className="text-[13px] leading-relaxed text-muted-foreground">
            নাম-পরিচয় ছাড়াই আপত্তি জানাতে পারেন। আনুষ্ঠানিক সংশোধনীর জন্য
            আপিল পোর্টাল ব্যবহার করুন।
          </p>
        </div>
        <Button
          aria-expanded={open}
          className="h-8 shrink-0 border-2 border-foreground bg-background text-xs font-bold shadow-hard-sm"
          onClick={() => setOpen((value) => !value)}
          type="button"
          variant="outline"
        >
          <Flag className="size-3" />
          {open ? "ফর্ম বন্ধ করুন" : "আপত্তি জানান"}
        </Button>
      </div>

      {open && (
        <form
          className="mt-4 space-y-4 border-t-2 border-border pt-4"
          onSubmit={(event) => {
            event.preventDefault();
            setError("");
            startTransition(async () => {
              const result = await submitFlagAction({
                reportId: report.id,
                reportSlug: report.slug,
                caseId: formatCaseId(report.publicId),
                reason,
                detail: detail.trim() || undefined,
                contactEmail: contactEmail.trim() || undefined,
              });
              if (result.success) {
                setDone(true);
                toast.success(result.message ?? "আপত্তি পাঠানো হয়েছে।");
              } else {
                setError(result.error ?? "আপত্তি পাঠানো যায়নি।");
                toast.error(result.error ?? "আপত্তি পাঠানো যায়নি।");
              }
            });
          }}
        >
          <fieldset>
            <legend className="text-xs font-bold">আপত্তির কারণ *</legend>
            <div className="mt-2 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
              {FLAG_REASONS.map((value) => (
                <button
                  aria-pressed={reason === value}
                  className={`border-2 p-3 text-left text-xs font-bold transition-all ${
                    reason === value
                      ? "border-primary bg-primary/5 shadow-[2px_2px_0_var(--primary)]"
                      : "border-border bg-background hover:border-foreground/50"
                  }`}
                  disabled={pending}
                  key={value}
                  onClick={() => setReason(value)}
                  type="button"
                >
                  {FLAG_REASON_META[value].label}
                </button>
              ))}
            </div>
          </fieldset>

          <label className="grid gap-1 text-xs font-bold" htmlFor="flag-detail">
            বিস্তারিত (ঐচ্ছিক)
            <textarea
              className="min-h-24 w-full border-2 border-border bg-background px-3 py-2 text-sm font-normal outline-none focus:border-primary"
              id="flag-detail"
              maxLength={1000}
              onChange={(event) => setDetail(event.target.value)}
              placeholder="কোন অংশে সমস্যা আছে, সংক্ষেপে লিখুন। নিজের ব্যক্তিগত তথ্য লিখবেন না।"
              value={detail}
            />
          </label>

          <label className="grid gap-1 text-xs font-bold" htmlFor="flag-email">
            যোগাযোগের ইমেইল (ঐচ্ছিক)
            <input
              className="h-10 w-full border-2 border-border bg-background px-3 text-sm font-normal outline-none focus:border-primary"
              id="flag-email"
              onChange={(event) => setContactEmail(event.target.value)}
              placeholder="ফলো-আপের প্রয়োজন হলে যোগাযোগের জন্য"
              type="email"
              value={contactEmail}
            />
            <span className="text-[13px] font-normal text-muted-foreground">
              ইমেইল প্রকাশ্যে দেখানো হবে না।
            </span>
          </label>

          {error && (
            <p className="text-xs font-bold text-destructive" role="alert">
              {error}
            </p>
          )}

          <Button
            className="border-2 border-foreground"
            disabled={pending}
            type="submit"
          >
            {pending ? <Loader2 className="animate-spin" /> : <Send />}
            আপত্তি পাঠান
          </Button>
        </form>
      )}
    </Card>
  );
}
