"use client";

/**
 * The one token-entry form for case tracking, shared by `/track` (Case ID +
 * Secret Token) and `/track/[caseId]` (token only, Case ID fixed by the URL).
 *
 * Security behaviour is identical in both places by construction: the token
 * goes to the `beginTrackingAction` Server Action and into an httpOnly
 * cookie. It is never placed in the URL, never in a query string, and the
 * redirect target is the token-free `/track/[caseId]` path.
 */

import { useState, useTransition } from "react";
import Link from "next/link";
import {
  AlertCircle,
  ArrowLeft,
  Eye,
  EyeOff,
  KeyRound,
  Search,
  ShieldCheck,
} from "lucide-react";

import { beginTrackingAction } from "@/app/(public)/track/actions";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

interface TrackTokenFormProps {
  /** When set, the Case ID field is omitted and this id is submitted. */
  fixedCaseId?: string;
  submitLabel?: string;
  /** Renders a ghost back link in the footer instead of the security note. */
  backHref?: string;
}

export function TrackTokenForm({
  fixedCaseId,
  submitLabel = "অবস্থা দেখুন",
  backHref,
}: TrackTokenFormProps) {
  const [, startTransition] = useTransition();
  const [caseId, setCaseId] = useState(fixedCaseId ?? "");
  const [secretToken, setSecretToken] = useState("");
  const [showToken, setShowToken] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanId = (fixedCaseId ?? caseId).trim();
    const cleanToken = secretToken.trim();

    if (!cleanId) {
      setError(
        "অনুগ্রহ করে আপনার Case ID লিখুন (যেমন: শি-০০৪২ বা SG-2026-0042)",
      );
      return;
    }
    if (!cleanToken) {
      setError("অনুগ্রহ করে জমা দেওয়ার সময় প্রাপ্ত Secret Token লিখুন");
      return;
    }

    setError(null);
    setIsLoading(true);

    // The token goes to a Server Action and into an httpOnly cookie.
    // It is never placed in the URL.
    startTransition(async () => {
      try {
        const result = await beginTrackingAction({
          caseId: cleanId,
          token: cleanToken,
        });
        if (result?.error) {
          setError(result.error);
          setIsLoading(false);
        }
      } catch {
        setError(
          "ট্র্যাকিং শুরু করা যায়নি। ইন্টারনেট সংযোগ পরীক্ষা করে আবার চেষ্টা করুন।",
        );
        setIsLoading(false);
      }
    });
  };

  const SubmitIcon = fixedCaseId ? KeyRound : Search;

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      {error && (
        <Alert variant="destructive">
          <AlertCircle aria-hidden="true" />
          <AlertDescription className="text-xs font-bold">
            {error}
          </AlertDescription>
        </Alert>
      )}

      {!fixedCaseId && (
        <div className="space-y-2">
          <div className="flex items-center justify-between gap-2">
            <Label
              className="text-xs font-bold tracking-wider text-foreground uppercase"
              htmlFor="caseId"
            >
              <span className="font-mono">Case ID</span> / ট্র্যাকিং নম্বর
            </Label>
            <span className="text-[13px] text-muted-foreground">
              যেমন: শি-xxxx
            </span>
          </div>
          <Input
            autoComplete="off"
            id="caseId"
            name="caseId"
            onChange={(e) => setCaseId(e.target.value)}
            placeholder="আপনার কেস আইডি লিখুন..."
            required
            value={caseId}
          />
          <p className="text-[13px] text-muted-foreground">
            রিপোর্ট জমা দেওয়ার সময় স্ক্রিনে এবং স্লিপে এই আইডিটি প্রদর্শিত
            হয়েছিল।
          </p>
        </div>
      )}

      <div className="space-y-2">
        <div className="flex items-center justify-between gap-2">
          <Label
            className="text-xs font-bold tracking-wider text-foreground uppercase"
            htmlFor="secretToken"
          >
            <span className="font-mono">Secret Token</span> (গোপন চাবি)
          </Label>
          <span className="text-[13px] text-muted-foreground">
            এককালীন টোকেন
          </span>
        </div>
        <div className="relative">
          <Input
            autoComplete="current-password"
            className="pr-11 font-mono"
            id="secretToken"
            name="secretToken"
            onChange={(e) => setSecretToken(e.target.value)}
            placeholder="••••••••••••••••••••••••"
            required
            type={showToken ? "text" : "password"}
            value={secretToken}
          />
          <Button
            aria-label={showToken ? "টোকেন লুকান" : "টোকেন দেখুন"}
            className="absolute top-1/2 right-1 -translate-y-1/2 text-muted-foreground"
            onClick={() => setShowToken(!showToken)}
            size="icon-sm"
            type="button"
            variant="ghost"
          >
            {showToken ? (
              <EyeOff aria-hidden="true" className="size-4" />
            ) : (
              <Eye aria-hidden="true" className="size-4" />
            )}
          </Button>
        </div>
        <p className="text-[13px] text-muted-foreground">
          এই টোকেনটি আপনার পাসওয়ার্ডের মতোই গোপন। এটি কখনো কারো সাথে শেয়ার
          করবেন না।
        </p>
      </div>

      <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t-2 border-border pt-5">
        {backHref ? (
          <Button asChild size="sm" variant="ghost">
            <Link href={backHref}>
              <ArrowLeft aria-hidden="true" className="size-3.5" />
              পেছনে যান
            </Link>
          </Button>
        ) : (
          <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <ShieldCheck aria-hidden="true" className="size-4 text-primary" />
            <span>টোকেন URL-এ যায় না — নিরাপদ কুকিতে থাকে</span>
          </div>
        )}

        <Button disabled={isLoading} type="submit">
          {isLoading ? (
            <span>যাচাই হচ্ছে...</span>
          ) : (
            <>
              <SubmitIcon aria-hidden="true" className="size-3.5" />
              <span>{submitLabel}</span>
            </>
          )}
        </Button>
      </div>
    </form>
  );
}
