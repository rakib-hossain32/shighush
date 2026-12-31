"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { InboxIcon, Loader2Icon, LockIcon, SendIcon } from "lucide-react";
import { toast } from "sonner";

import { sendReporterMessageAction } from "@/app/(dashboard)/admin/reports/actions";
import { DetailCard } from "@/components/admin/admin-primitives";
import { FormField } from "@/components/admin/admin-controls";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { formatBnDateTime, formatBnNumber } from "@/lib/format";
import type { ModerationReport } from "@/services/_shared/types";

const KIND_LABEL: Record<string, string> = {
  needs_info: "অতিরিক্ত তথ্য চাওয়া হয়েছে",
  status_decision: "সিদ্ধান্তের কারণ",
  moderator_message: "মডারেটরের বার্তা",
  reporter_reply: "অভিযোগকারীর উত্তর",
  appeal_decision: "আপিলের সিদ্ধান্ত",
};

/**
 * Staff view of the reporter-facing inbox thread — the same messages
 * the token holder sees on /track. Internal moderator notes live in
 * their own panel and never appear here. When the reporter opted out
 * of the anonymous inbox the composer is replaced with an honest
 * explanation: general contact is blocked (UI, server action and
 * backend), while a needs_info/reject/remove decision message is
 * still recorded with the decision and shown on the tracking page.
 */
export function ReportReporterThread({ report }: { report: ModerationReport }) {
  const router = useRouter();
  const [body, setBody] = useState("");
  const [error, setError] = useState("");
  const [pending, startTransition] = useTransition();
  const messages = report.reporterMessages ?? [];
  const inboxOn = report.enableAnonymousInbox;

  return (
    <DetailCard
      action={
        <Badge variant={inboxOn ? "outline" : "secondary"}>
          {inboxOn ? "গোপন ইনবক্স চালু" : "গোপন ইনবক্স বন্ধ"}
        </Badge>
      }
      description="অভিযোগকারীর সঙ্গে গোপন বার্তা আদান-প্রদান — অভ্যন্তরীণ নোট থেকে সম্পূর্ণ আলাদা"
      icon={InboxIcon}
      title={`অভিযোগকারীর ইনবক্স (${formatBnNumber(messages.length)})`}
    >
      <div className="space-y-4 p-5 sm:p-6">
        {messages.length > 0 ? (
          <ol className="space-y-3">
            {messages.map((message) => {
              const fromReporter = message.from === "reporter";
              return (
                <li
                  className={
                    fromReporter
                      ? "border-2 border-border border-l-4 border-l-primary bg-background p-3.5"
                      : "border-2 border-border border-l-4 border-l-foreground bg-secondary/30 p-3.5"
                  }
                  key={message.id}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <span className="font-bold text-foreground">
                      {fromReporter ? "অভিযোগকারী" : "মডারেটর"}
                      <span className="ml-2 font-normal text-muted-foreground">
                        {KIND_LABEL[message.kind] ?? "বার্তা"}
                      </span>
                    </span>
                    <span className="text-muted-foreground">
                      {formatBnDateTime(message.at)}
                    </span>
                  </div>
                  <p className="mt-2 text-sm leading-relaxed whitespace-pre-wrap text-foreground/90">
                    {message.body}
                  </p>
                </li>
              );
            })}
          </ol>
        ) : (
          <p className="border border-dashed border-border bg-muted/20 p-4 text-xs leading-6 text-muted-foreground">
            {inboxOn
              ? "এখনো কোনো বার্তা আদান-প্রদান হয়নি। তথ্য চাইলে সিদ্ধান্ত ফর্ম থেকে, আর সাধারণ বার্তা নিচের বাক্স থেকে পাঠানো যাবে।"
              : "এখনো কোনো সিদ্ধান্তের বার্তা রেকর্ড হয়নি।"}
          </p>
        )}

        {inboxOn ? (
          <form
            className="space-y-3 border-t-2 border-border pt-4"
            onSubmit={(event) => {
              event.preventDefault();
              setError("");
              startTransition(async () => {
                const result = await sendReporterMessageAction({
                  reportId: report.id,
                  body: body.trim(),
                });
                if (result.ok) {
                  toast.success("বার্তা অভিযোগকারীর গোপন ইনবক্সে পাঠানো হয়েছে।");
                  setBody("");
                  router.refresh();
                } else {
                  setError(result.error ?? "বার্তা পাঠানো যায়নি।");
                  toast.error(result.error ?? "বার্তা পাঠানো যায়নি।");
                }
              });
            }}
          >
            <FormField
              htmlFor="reporter-thread-message"
              label="অভিযোগকারীকে বার্তা পাঠান"
            >
              <Textarea
                aria-invalid={Boolean(error)}
                className="leading-relaxed"
                id="reporter-thread-message"
                maxLength={3000}
                onChange={(event) => setBody(event.target.value)}
                placeholder="পরিচয় না জেনেই যোগাযোগ হচ্ছে — ব্যক্তিগত তথ্য চাইবেন না, শুধু কেসের জন্য প্রয়োজনীয় তথ্য চান।"
                required
                rows={3}
                value={body}
              />
            </FormField>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="text-xs text-muted-foreground">
                এই বার্তা ট্র্যাকিং পেজে দেখা যাবে; অবস্থা বদলাবে না।
              </p>
              <Button disabled={pending || !body.trim()} type="submit">
                {pending ? (
                  <Loader2Icon className="animate-spin" />
                ) : (
                  <SendIcon />
                )}
                বার্তা পাঠান
              </Button>
            </div>
            {error && (
              <p className="text-xs font-bold text-destructive" role="alert">
                {error}
              </p>
            )}
          </form>
        ) : (
          <div className="flex items-start gap-2.5 border-2 border-border bg-muted/40 p-3.5 text-xs leading-6 text-muted-foreground">
            <LockIcon className="mt-0.5 size-4 shrink-0 text-foreground" />
            <p>
              <strong className="text-foreground">
                অভিযোগকারী গোপন ইনবক্স বন্ধ রেখেছেন।
              </strong>{" "}
              তাই এখান থেকে সাধারণ বার্তা পাঠানো যাবে না। তবে অতিরিক্ত তথ্য
              চাওয়া, প্রত্যাখ্যান বা সরানোর সিদ্ধান্তের বার্তা সিদ্ধান্ত ফর্ম
              থেকে রেকর্ড হবে এবং ট্র্যাকিং পেজে দেখা যাবে; তথ্য চাইলে
              অভিযোগকারী সেখান থেকে উত্তরও দিতে পারবেন।
            </p>
          </div>
        )}
      </div>
    </DetailCard>
  );
}
