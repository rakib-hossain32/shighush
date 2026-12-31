"use client";

import { useState, useTransition } from "react";
import { CheckCircle2, Flag, Loader2, Send } from "lucide-react";
import { toast } from "sonner";

import { submitFlagAction } from "@/app/(public)/reports/[slug]/actions";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Textarea } from "@/components/ui/textarea";
import {
  FLAG_REASONS,
  FLAG_REASON_META,
  type FlagReason,
} from "@/lib/domain/enums";
import { formatCaseId } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { PublicReport } from "@/services/_shared/types";
import { MutedText } from "@/components/sections/shared/section-primitives";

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
      <Card className="border-success bg-success px-4 dark:bg-success/30">
        <p className="flex items-start gap-2 text-sm font-bold text-foreground">
          <CheckCircle2
            aria-hidden="true"
            className="mt-0.5 size-4 shrink-0 text-success"
          />
          আপনার আপত্তি মডারেশন টিমের কাছে পৌঁছেছে। গোপনীয়তা-সংক্রান্ত আপত্তি
          অগ্রাধিকার ভিত্তিতে দেখা হয়।
        </p>
      </Card>
    );
  }

  return (
    <Card className="px-4 sm:px-5">
      <div className="flex flex-col gap-3 min-[560px]:flex-row min-[560px]:items-center min-[560px]:justify-between">
        <div className="space-y-0.5">
          <p className="flex items-center gap-1.5 text-sm font-bold text-foreground sm:text-base">
            <Flag aria-hidden="true" className="size-3.5 shrink-0 text-destructive" />
            এই নথিতে ব্যক্তিগত তথ্য বা ভুল কিছু আছে?
          </p>
          <MutedText>
            নাম-পরিচয় ছাড়াই আপত্তি জানাতে পারেন। আনুষ্ঠানিক সংশোধনীর জন্য
            আপিল পোর্টাল ব্যবহার করুন।
          </MutedText>
        </div>
        <Button
          aria-expanded={open}
          className="w-full shrink-0 min-[560px]:w-auto"
          onClick={() => setOpen((value) => !value)}
          type="button"
          variant="outline"
        >
          <Flag aria-hidden="true" />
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
            <legend className="text-sm font-bold">আপত্তির কারণ *</legend>
            <RadioGroup
              aria-label="আপত্তির কারণ"
              className="mt-2 grid gap-2 min-[560px]:grid-cols-2 lg:grid-cols-3"
              disabled={pending}
              name="flag-reason"
              onValueChange={(value) => setReason(value as FlagReason)}
              value={reason}
            >
              {FLAG_REASONS.map((value) => (
                <Label
                  className={cn(
                    "min-h-11 cursor-pointer gap-2.5 border-2 p-3 text-sm leading-snug font-bold transition-colors",
                    reason === value
                      ? "border-primary bg-primary/5 shadow-hard-sm"
                      : "border-border bg-background hover:border-foreground/50",
                  )}
                  htmlFor={`flag-reason-${value}`}
                  key={value}
                >
                  <RadioGroupItem
                    id={`flag-reason-${value}`}
                    value={value}
                  />
                  {FLAG_REASON_META[value].label}
                </Label>
              ))}
            </RadioGroup>
          </fieldset>

          <div className="grid gap-1.5">
            <Label htmlFor="flag-detail">বিস্তারিত (ঐচ্ছিক)</Label>
            <Textarea
              id="flag-detail"
              maxLength={1000}
              onChange={(event) => setDetail(event.target.value)}
              className="leading-relaxed"
              placeholder="কোন অংশে সমস্যা আছে, সংক্ষেপে লিখুন। নিজের ব্যক্তিগত তথ্য লিখবেন না।"
              value={detail}
            />
          </div>

          <div className="grid gap-1.5">
            <Label htmlFor="flag-email">যোগাযোগের ইমেইল (ঐচ্ছিক)</Label>
            <Input
              id="flag-email"
              onChange={(event) => setContactEmail(event.target.value)}
                  placeholder="ফলো-আপের প্রয়োজন হলে যোগাযোগের জন্য"
              type="email"
              value={contactEmail}
            />
            <span className="text-sm text-muted-foreground">
              ইমেইল প্রকাশ্যে দেখানো হবে না।
            </span>
          </div>

          {error && (
            <Alert variant="destructive">
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          <Button className="w-full min-[480px]:w-auto" disabled={pending} type="submit">
            {pending ? (
              <Loader2 aria-hidden="true" className="animate-spin" />
            ) : (
              <Send aria-hidden="true" />
            )}
            আপত্তি পাঠান
          </Button>
        </form>
      )}
    </Card>
  );
}
