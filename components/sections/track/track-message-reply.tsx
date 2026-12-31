"use client";

/**
 * Reporter reply box for the anonymous inbox (audit 08-F1): when a moderator
 * asks for more information (`needs_info`), the reporter answers here with
 * only Case ID + Secret Token — the token stays in the httpOnly cookie and
 * is read server-side by the action, never handled in the browser.
 */

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Send } from "lucide-react";

import { sendTrackMessageAction } from "@/app/(public)/track/actions";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

const MIN_LENGTH = 5;
const MAX_LENGTH = 3000;

export function TrackMessageReply({
  caseId,
  needsInfo,
}: {
  caseId: string;
  needsInfo: boolean;
}) {
  const router = useRouter();
  const [body, setBody] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [sent, setSent] = useState(false);
  const [pending, startTransition] = useTransition();

  const submit = () => {
    const trimmed = body.trim();
    if (trimmed.length < MIN_LENGTH) {
      setError("উত্তরটি অন্তত ৫ অক্ষরে লিখুন।");
      return;
    }
    if (trimmed.length > MAX_LENGTH) {
      setError("উত্তরটি ৩০০০ অক্ষরের মধ্যে রাখুন।");
      return;
    }
    setError(null);
    startTransition(async () => {
      const result = await sendTrackMessageAction({ caseId, body: trimmed });
      if (result.error) {
        setError(result.error);
        return;
      }
      setBody("");
      setSent(true);
      router.refresh();
    });
  };

  return (
    <div className="space-y-2 border-t-2 border-border pt-3.5">
      <Label htmlFor="track-reply">
        {needsInfo
          ? "মডারেটরের চাওয়া তথ্য এখানে পাঠান"
          : "মডারেটরকে বার্তা পাঠান"}
      </Label>
      <Textarea
        aria-describedby={error ? "track-reply-error" : undefined}
        aria-invalid={Boolean(error)}
        disabled={pending}
        id="track-reply"
        maxLength={MAX_LENGTH}
        onChange={(event) => {
          setBody(event.target.value);
          setSent(false);
        }}
        placeholder="যা জানতে চাওয়া হয়েছে তা লিখুন। নিজের নাম, ফোন নম্বর বা NID লিখবেন না।"
        rows={4}
        value={body}
      />
      {error ? (
        <p
          className="text-[13px] font-bold text-destructive"
          id="track-reply-error"
          role="alert"
        >
          {error}
        </p>
      ) : null}
      {sent ? (
        <p className="text-[13px] font-bold text-success" role="status">
          আপনার উত্তর মডারেটরের কাছে পৌঁছেছে।
        </p>
      ) : null}
      <Button
        className="min-h-11 w-full"
        disabled={pending || body.trim().length === 0}
        onClick={submit}
        type="button"
      >
        {pending ? (
          <Loader2 aria-hidden="true" className="animate-spin" />
        ) : (
          <Send aria-hidden="true" />
        )}
        {pending ? "পাঠানো হচ্ছে…" : "উত্তর পাঠান"}
      </Button>
      <p className="text-[13px] text-muted-foreground">
        উত্তরটি শুধু মডারেশন দল দেখতে পাবেন; এটি প্রকাশিত নথিতে যাবে না।
      </p>
    </div>
  );
}
