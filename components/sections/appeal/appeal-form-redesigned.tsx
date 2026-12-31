"use client";

import { useState, useTransition } from "react";
import {
  AlertCircle,
  CheckCircle2,
  Copy,
  FileText,
  Landmark,
  Loader2,
  Lock,
  MessageSquare,
  Send,
  Shield,
  SquarePen,
  type LucideIcon,
} from "lucide-react";
import { submitAppealAction, type AppealFormInput } from "@/app/(public)/appeal/actions";
import { toast } from "sonner";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
import { Eyebrow, FieldLabel, StrongText } from "@/components/sections/shared/section-primitives";

const APPEAL_REASONS = [
  {
    id: "incorrect_info" as const,
    label: "ভুল তথ্য সংশোধন",
    badge: "তথ্যগত ত্রুটি",
    description: "নথিতে প্রকাশিত তথ্য ভুল বা অসম্পূর্ণ",
    icon: SquarePen,
    priority: false,
  },
  {
    id: "privacy_risk" as const,
    label: "ব্যক্তিগত তথ্য ফাঁস",
    badge: "জরুরি পর্যালোচনা",
    description: "নথিতে ব্যক্তিগত পরিচয় বা সংবেদনশীল তথ্য প্রকাশিত",
    icon: Lock,
    priority: true,
  },
  {
    id: "institution_response" as const,
    label: "প্রতিষ্ঠানের আনুষ্ঠানিক জবাব",
    badge: "দাপ্তরিক প্রতিক্রিয়া",
    description: "প্রতিষ্ঠানের পক্ষ থেকে সরকারী বিবৃতি বা প্রমাণ যুক্ত করা",
    icon: Landmark,
    priority: false,
  },
  {
    id: "other" as const,
    label: "অন্যান্য আপত্তি",
    badge: "সাধারণ",
    description: "অন্য কোনো কারণে পর্যালোচনা প্রয়োজন",
    icon: MessageSquare,
    priority: false,
  },
] as const satisfies ReadonlyArray<{
  id: AppealFormInput["reason"];
  label: string;
  badge: string;
  description: string;
  icon: LucideIcon;
  priority: boolean;
}>;

interface SubmittedAppeal {
  appealId: string;
  caseId: string;
  status: string;
  submittedAt: Date;
}

/** One field-error line for the appeal form (icon + destructive text). */
function AppealFieldError({
  message,
  className,
}: {
  message?: string;
  className?: string;
}) {
  if (!message) return null;
  return (
    <p
      className={`flex items-center gap-1.5 text-[13px] text-destructive ${className ?? ""}`}
      role="alert"
    >
      <AlertCircle aria-hidden="true" className="size-3 shrink-0" />
      {message}
    </p>
  );
}

export function AppealFormRedesigned({ initialCaseId = "" }: { initialCaseId?: string }) {
  const [isPending, startTransition] = useTransition();
  const [submitted, setSubmitted] = useState<SubmittedAppeal | null>(null);
  const [copiedId, setCopiedId] = useState(false);

  // Form state
  const [caseId, setCaseId] = useState(initialCaseId);
  const [selectedReason, setSelectedReason] = useState<AppealFormInput["reason"]>("incorrect_info");
  const [description, setDescription] = useState("");
  const [contactEmail, setContactEmail] = useState("");
  const [agreed, setAgreed] = useState(false);

  // Validation errors
  const [errors, setErrors] = useState<Record<string, string>>({});

  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!caseId.trim()) {
      newErrors.caseId = "Case ID প্রয়োজন";
    }

    if (description.length < 20) {
      newErrors.description = "কমপক্ষে ২০টি অক্ষর লিখুন";
    } else if (description.length > 2000) {
      newErrors.description = "সর্বোচ্চ ২০০০ অক্ষর";
    }

    if (contactEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contactEmail)) {
      newErrors.contactEmail = "সঠিক ইমেইল প্রদান করুন";
    }

    if (!agreed) {
      newErrors.agreed = "আপনাকে অবশ্যই শর্তাবলী স্বীকার করতে হবে";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) {
      toast.error("ফর্মে কিছু ত্রুটি আছে");
      return;
    }

    startTransition(async () => {
      const result = await submitAppealAction({
        caseId: caseId.trim(),
        reason: selectedReason,
        description: description.trim(),
        contactEmail: contactEmail.trim() || undefined,
      });

      if (result.success && result.data) {
        setSubmitted({
          appealId: result.data.id,
          caseId: result.data.caseId,
          status: result.data.status,
          submittedAt: new Date(),
        });
        toast.success(result.message || "আপিল সফলভাবে জমা হয়েছে");
      } else {
        toast.error(result.error || "আপিল জমা দিতে সমস্যা হয়েছে");
      }
    });
  };

  const handleReset = () => {
    setSubmitted(null);
    setCaseId("");
    setDescription("");
    setContactEmail("");
    setAgreed(false);
    setErrors({});
    setSelectedReason("incorrect_info");
  };

  const copyAppealId = async () => {
    if (!submitted?.appealId) return;
    try {
      await navigator.clipboard.writeText(submitted.appealId);
      setCopiedId(true);
      toast.success("Appeal ID কপি হয়েছে");
      setTimeout(() => setCopiedId(false), 2000);
    } catch {
      toast.error("কপি করা যায়নি। আইডিটি নিজে লিখে রাখুন।");
    }
  };

  // Success state
  if (submitted) {
    return (
      <div className="border-2 border-success bg-success dark:bg-success/30 p-6 sm:p-8 shadow-hard">
        <div className="text-center space-y-5">
          {/* Success Icon */}
          <div className="mx-auto grid size-16 place-items-center border-2 border-success bg-success dark:bg-success/50 text-success-foreground dark:text-success-foreground shadow-hard">
            <CheckCircle2 className="size-9" />
          </div>

          {/* Success Message */}
          <div>
            <h3 className="text-2xl sm:text-3xl font-black font-heading text-foreground">
              আপিল সফলভাবে জমা হয়েছে
            </h3>
            <p className="mt-2 text-sm text-muted-foreground max-w-lg mx-auto">
              আপনার আপিল আমাদের মডারেশন টিমের কাছে পাঠানো হয়েছে।
              {selectedReason === "privacy_risk" && (
                <span className="block mt-1 font-semibold text-primary">
                  গোপনীয়তার আপিল সবার আগে দেখার চেষ্টা করা হয়; সময় মডারেশন সক্ষমতার ওপর নির্ভর করে।
                </span>
              )}
            </p>
          </div>

          {/* Appeal Details */}
          <div className="border-2 border-border bg-card p-4 text-left space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-muted-foreground uppercase tracking-wider">
                Appeal ID
              </span>
              <Button
                className="h-auto px-0 text-xs"
                onClick={copyAppealId}
                size="xs"
                type="button"
                variant="link"
              >
                {copiedId ? (
                  <>
                    <CheckCircle2 className="size-3" />
                    <span>কপি হয়েছে</span>
                  </>
                ) : (
                  <>
                    <Copy className="size-3" />
                    <span>কপি করুন</span>
                  </>
                )}
              </Button>
            </div>
            <p className="font-mono text-sm font-bold text-foreground break-all">
              {submitted.appealId}
            </p>

            <div className="pt-2 border-t border-border/50 grid grid-cols-2 gap-3 text-xs">
              <div>
                <span className="block text-muted-foreground font-medium">Case ID</span>
                <span className="block font-bold text-foreground mt-0.5">{submitted.caseId}</span>
              </div>
              <div>
                <span className="block text-muted-foreground font-medium">স্ট্যাটাস</span>
                <span className="inline-block mt-0.5 border border-primary/40 bg-primary/10 px-2 py-0.5 text-xs font-bold text-primary">
                  {submitted.status === "received" ? "গৃহীত" : submitted.status}
                </span>
              </div>
            </div>
          </div>

          {/* Additional Info */}
          <div className="flex items-start gap-2 border-2 border-border bg-muted/30 p-3 text-xs text-left">
            <Shield className="size-4 text-primary shrink-0 mt-0.5" />
            <p className="text-muted-foreground leading-relaxed">
              এই আপিলটি ওয়েবসাইটে প্রকাশ্যে দেখানো হবে না। Appeal ID সংরক্ষণ
              করে রাখুন। সিদ্ধান্তের খবর শুধু ইমেইল সেবা চালু থাকলে ও ইমেইল
              দেওয়া থাকলেই পাঠানো হয় — আপিলের অবস্থা দেখার আলাদা পাতা এখনো
              নেই, তাই ইমেইল না পেলে নথির পরিবর্তন লক্ষ্য করুন।
            </p>
          </div>

          {/* Actions */}
          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <Button onClick={handleReset} type="button" variant="outline">
              আরেকটি আপিল জমা দিন
            </Button>
          </div>
        </div>
      </div>
    );
  }

  // Form state
  return (
    <form onSubmit={handleSubmit} className="border-2 border-foreground bg-card shadow-hard">
      {/* Form Header */}
      <div className="border-b-2 border-foreground bg-muted/30 p-5 sm:p-6">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            <span className="grid size-11 shrink-0 place-items-center border-2 border-foreground bg-background text-primary shadow-hard-sm">
              <FileText className="size-5" />
            </span>
            <div>
              <Eyebrow>
                APPEAL & CORRECTION REQUEST
              </Eyebrow>
              <h2 className="text-xl sm:text-2xl font-black font-heading mt-0.5 text-foreground">
                আপিল ও সংশোধনী আবেদনপত্র
              </h2>
            </div>
          </div>
          <Badge variant="outline" className="shrink-0 border-primary bg-primary/10 px-2.5 py-1 text-primary whitespace-nowrap">
            গোপন পর্যালোচনা
          </Badge>
        </div>
        <p className="text-xs text-muted-foreground mt-3 leading-relaxed">
          যথাযথ তথ্য ও নিরপেক্ষ ভাষায় লিখুন। ব্যক্তিগত আক্রমণ বা অবান্তর তথ্য এড়িয়ে চলুন।
        </p>
      </div>

      {/* Form Body */}
      <div className="p-5 sm:p-7 space-y-6">
        {/* Case ID & Contact Email */}
        <div className="grid gap-5 sm:grid-cols-2">
          {/* Case ID */}
          <div className="space-y-2">
            <FieldLabel htmlFor="caseId" className="block">
              নথির Case ID <span className="text-destructive">*</span>
            </FieldLabel>
            <Input
              aria-invalid={!!errors.caseId}
              disabled={isPending}
              id="caseId"
              onChange={(e) => {
                setCaseId(e.target.value);
                setErrors((prev) => ({ ...prev, caseId: "" }));
              }}
              placeholder="যেমন: শি-০০৪২ / SG-2026-0042"
              type="text"
              value={caseId}
            />
            <AppealFieldError message={errors.caseId} />
            <p className="text-[13px] text-muted-foreground">
              রিপোর্টের শিরোনামের উপরে প্রদর্শিত শনাক্তকারী নম্বর।
            </p>
          </div>

          {/* Contact Email */}
          <div className="space-y-2">
            <FieldLabel htmlFor="contactEmail" className="block">
              যোগাযোগের ইমেইল (ঐচ্ছিক)
            </FieldLabel>
            <Input
              aria-invalid={!!errors.contactEmail}
              disabled={isPending}
              id="contactEmail"
              onChange={(e) => {
                setContactEmail(e.target.value);
                setErrors((prev) => ({ ...prev, contactEmail: "" }));
              }}
              placeholder="আপিলের সিদ্ধান্ত জানতে চাইলে..."
              type="email"
              value={contactEmail}
            />
            <AppealFieldError message={errors.contactEmail} />
            <p className="text-[13px] text-muted-foreground">
              ইমেইল শুধু স্টাফের কাছে সংরক্ষিত থাকবে, প্রকাশ্যে দেখানো হবে না। ইমেইল সেবা চালু থাকলে সিদ্ধান্তের খবর এই ঠিকানায় পাঠানো হবে; সেবা চালু না থাকলে খবর পাঠানো যাবে না — আপিলের অবস্থা দেখার আলাদা পাতা এখনো নেই।
            </p>
          </div>
        </div>

        {/* Reason Selection */}
        <div className="space-y-3">
          <span
            className="block text-xs font-bold uppercase tracking-wider text-foreground"
            id="appeal-reason-label"
          >
            আপিল বা পর্যালোচনার কারণ <span className="text-destructive">*</span>
          </span>
          <RadioGroup
            aria-labelledby="appeal-reason-label"
            className="grid gap-3 sm:grid-cols-2"
            disabled={isPending}
            onValueChange={(value) =>
              setSelectedReason(value as AppealFormInput["reason"])
            }
            value={selectedReason}
          >
            {APPEAL_REASONS.map((reason) => {
              const selected = selectedReason === reason.id;
              const inputId = `appeal-reason-${reason.id}`;
              const ReasonIcon = reason.icon;
              return (
                <div className="relative" key={reason.id}>
                  {/* Priority Badge */}
                  {reason.priority && (
                    <span className="absolute -top-2 -right-2 z-20 border-2 border-destructive bg-destructive px-2 py-0.5 text-xs font-bold text-destructive-foreground shadow-hard-sm">
                      জরুরি
                    </span>
                  )}
                  <RadioGroupItem
                    aria-label={reason.label}
                    className="peer absolute right-3 bottom-3 z-10"
                    id={inputId}
                    value={reason.id}
                  />
                  <Label
                    className={cn(
                      "flex h-full cursor-pointer flex-col items-stretch justify-start gap-0 border-2 p-4 pr-10 transition-all select-none",
                      "peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-ring",
                      selected
                        ? "border-foreground bg-primary/10 shadow-hard-sm"
                        : "border-border bg-background hover:border-foreground",
                      isPending && "cursor-not-allowed opacity-50",
                    )}
                    htmlFor={inputId}
                  >
                    <span className="flex w-full items-start justify-between gap-3">
                      <span className="flex items-start gap-2.5">
                        <span className="grid size-9 shrink-0 place-items-center border-2 border-border bg-background text-primary">
                          <ReasonIcon aria-hidden="true" className="size-4" />
                        </span>
                        <span>
                          <StrongText className="block">
                            {reason.label}
                          </StrongText>
                          <span className="mt-0.5 block text-[13px] leading-relaxed font-normal text-muted-foreground">
                            {reason.description}
                          </span>
                        </span>
                      </span>
                      <span
                        className={cn(
                          "shrink-0 border-2 px-2 py-0.5 text-xs font-bold transition-colors",
                          selected
                            ? "border-foreground bg-primary text-primary-foreground"
                            : "border-border bg-card text-muted-foreground",
                        )}
                      >
                        {reason.badge}
                      </span>
                    </span>
                  </Label>
                </div>
              );
            })}
          </RadioGroup>
        </div>

        {/* Description */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <FieldLabel htmlFor="description">
              বিস্তারিত বিবরণ ও সংশোধন প্রস্তাব <span className="text-destructive">*</span>
            </FieldLabel>
            <span className={`text-[13px] tabular-nums ${description.length > 2000 ? "text-destructive font-bold" : "text-muted-foreground"}`}>
              {description.length} / 2000
            </span>
          </div>
          <Textarea
            aria-invalid={!!errors.description}
            className="resize-none leading-relaxed"
            disabled={isPending}
            id="description"
            onChange={(e) => {
              setDescription(e.target.value);
              setErrors((prev) => ({ ...prev, description: "" }));
            }}
            placeholder="কোন তথ্যটি সংশোধন করা দরকার, তার রেফারেন্স ও প্রয়োজনীয় ব্যাখ্যা পরিষ্কার ভাষায় উল্লেখ করুন..."
            rows={6}
            value={description}
          />
          <AppealFieldError message={errors.description} />
          <p className="text-[13px] text-muted-foreground">
            প্রমাণপত্র বা দাপ্তরিক আদেশের কোনো লিংক থাকলে বিবরণের ভেতরে উল্লেখ করতে পারেন।
          </p>
        </div>

        {/* Agreement Checkbox */}
        <div className="flex items-start gap-3 border-2 border-border bg-secondary/30 p-4">
          <Checkbox
            aria-invalid={!!errors.agreed}
            checked={agreed}
            className="mt-0.5"
            disabled={isPending}
            id="agreed"
            onChange={(e) => {
              setAgreed(e.target.checked);
              setErrors((prev) => ({ ...prev, agreed: "" }));
            }}
          />
          <Label htmlFor="agreed" className="block flex-1 cursor-pointer text-xs leading-relaxed font-medium text-foreground">
            আমি নিশ্চিত করছি যে প্রদত্ত তথ্য সত্য এবং কোনো বিভ্রান্তিকর বা উদ্দেশ্যপ্রণোদিত অসত্য তথ্য উপস্থাপন করিনি। আবেদনটি
            মডারেশন দলের পর্যালোচনার জন্য পাঠানো হবে।
          </Label>
        </div>
        <AppealFieldError className="-mt-3" message={errors.agreed} />
      </div>

      {/* Form Footer */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-t-2 border-foreground bg-muted/30 p-5">
        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          <Lock className="size-4 text-primary shrink-0" />
          <span>এই আবেদনটি ওয়েবসাইটে প্রকাশ্যে দেখানো হবে না</span>
        </div>

        <Button disabled={isPending || !agreed} type="submit">
          {isPending ? (
            <>
              <Loader2 className="size-4 animate-spin" />
              <span>প্রক্রিয়াধীন...</span>
            </>
          ) : (
            <>
              <Send className="size-4" />
              <span>আপিল জমা দিন</span>
            </>
          )}
        </Button>
      </div>
    </form>
  );
}
