"use client";

import { useActionState, useRef, useState } from "react";
import { BadgeCheck, Loader2, Send, ShieldCheck } from "lucide-react";
import {
  submitModerationDecision,
  type ModerationState,
} from "@/app/(dashboard)/admin/reports/actions";
import { FormField } from "@/components/admin/admin-controls";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  VERIFICATION_LEVELS,
  VERIFICATION_LEVEL_META,
  selectOptions,
} from "@/lib/domain/enums";
import { isReviewable } from "@/lib/domain/moderation";
import type { ModerationReport } from "@/services/_shared/types";

export function ModerationDecisionForm({
  report,
  canRemove,
  institutionOptions = [],
}: {
  report: Pick<
    ModerationReport,
    | "id"
    | "title"
    | "summary"
    | "narrative"
    | "status"
    | "verificationLevel"
    | "redactionNotes"
    | "publishedAt"
    | "updatedAt"
    | "institution"
    | "institutionName"
    | "enableAnonymousInbox"
  >;
  canRemove: boolean;
  institutionOptions?: Array<{ id: string; nameBn: string }>;
}) {
  const [state, action, pending] = useActionState<ModerationState, FormData>(
    submitModerationDecision,
    {},
  );
  const reviewable = isReviewable(report);
  const removable =
    canRemove && ["published", "resolved"].includes(report.status);
  const [decision, setDecision] = useState(reviewable ? "publish" : "resolve");
  const [confirming, setConfirming] = useState(false);
  const confirmedRef = useRef(false);
  const formRef = useRef<HTMLFormElement>(null);
  const destructive = decision === "reject" || decision === "remove" || decision === "archive";
  const [preview, setPreview] = useState(false);
  const [title, setTitle] = useState(report.title ?? "");
  const [summary, setSummary] = useState(report.summary ?? "");
  const [narrative, setNarrative] = useState(report.narrative ?? "");
  const [reporterMessage, setReporterMessage] = useState("");
  if (!reviewable && !removable) return null;
  const publishing = decision === "publish" && reviewable;
  const error = (name: string) =>
    state.fieldErrors?.[name] ? (
      <p className="text-xs text-destructive">{state.fieldErrors[name]}</p>
    ) : null;
  const choices = [
    ["publish", "প্রকাশ করুন"],
    ["request_info", "অতিরিক্ত তথ্য চান"],
    ["reject", "প্রত্যাখ্যান করুন"],
  ] as const;
  const needsReporterMessage =
    decision === "request_info" || decision === "reject" || decision === "remove";

  return (
    <form
      action={action}
      className="scroll-mt-16 border-2 border-foreground bg-card shadow-hard"
      id="decision"
      onSubmit={(event) => {
        // Reject/remove are destructive: confirm first, submit after.
        if (destructive && !confirmedRef.current) {
          event.preventDefault();
          setConfirming(true);
        }
        confirmedRef.current = false;
      }}
      ref={formRef}
    >
      <input name="reportId" type="hidden" value={report.id} />
      {report.updatedAt && (
        <input
          name="expectedUpdatedAt"
          type="hidden"
          value={report.updatedAt}
        />
      )}
      <div className="border-b-2 border-foreground bg-secondary/40 p-5">
        <p className="mb-2 text-xs font-bold text-muted-foreground">
          শেষ ধাপ · সিদ্ধান্ত
        </p>
        <h2 className="flex items-center gap-2 text-xl font-bold">
          <ShieldCheck className="size-5" />
          {reviewable ? "পর্যালোচনা সম্পন্ন করুন" : "অ্যাডমিন নিয়ন্ত্রণ"}
        </h2>
        <p className="mt-2 text-sm leading-6 text-muted-foreground">
          {reviewable
            ? "প্রকাশের আগে ব্যক্তিগত তথ্য সরিয়ে নিরপেক্ষ ভাষা নিশ্চিত করুন।"
            : "প্রকাশিত নথি সরানোর কারণ অডিট লগে সংরক্ষিত হবে।"}
        </p>
      </div>
      <fieldset className="flex min-w-0 flex-col gap-5 px-5 pt-5 sm:px-6 sm:pt-6" disabled={pending}>
        {state.error && (
          <div
            className="border border-destructive/30 bg-destructive/5 p-3 text-sm text-destructive"
            role="alert"
          >
            {state.error}
          </div>
        )}
        {reviewable ? (
          <>
            <input name="decision" type="hidden" value={decision} />
            <div className="grid gap-2 sm:grid-cols-3 lg:grid-cols-1">
              {choices.map(([value, label]) => (
                <Button
                  aria-pressed={decision === value}
                  className="justify-start whitespace-normal text-left"
                  key={value}
                  variant={decision === value ? "default" : "outline"}
                  onClick={() => {
                    setDecision(value);
                    setPreview(false);
                  }}
                  type="button"
                >
                  {label}
                </Button>
              ))}
            </div>
          </>
        ) : (
          <>
            <input name="decision" type="hidden" value={decision} />
            <div className="grid gap-2 sm:grid-cols-3 lg:grid-cols-1">
              {(
                [
                  ["resolve", "সমাধানকৃত চিহ্নিত করুন"],
                  ["archive", "আর্কাইভ করুন"],
                  ["remove", "পাবলিক পেজ থেকে সরান"],
                ] as const
              ).map(([value, label]) => (
                <Button
                  aria-pressed={decision === value}
                  className="justify-start whitespace-normal text-left"
                  key={value}
                  variant={decision === value ? "default" : "outline"}
                  onClick={() => setDecision(value)}
                  type="button"
                >
                  {label}
                </Button>
              ))}
            </div>
            <p className="text-xs leading-6 text-muted-foreground">
              সমাধানকৃত: প্রতিষ্ঠান ব্যবস্থা নিয়েছে বলে নথি বন্ধ করা। আর্কাইভ:
              পাবলিক তালিকা থেকে সরিয়ে সংরক্ষণ। সরানো: গোপনীয়তা/ভুলের কারণে
              অপসারণ। আর্কাইভ ও সরানোতে কারণ আবশ্যক।
            </p>
          </>
        )}
        {reviewable && institutionOptions.length > 0 && (
          <FieldLabel htmlFor="institutionId" label="প্রতিষ্ঠান সংযোগ (রেজিস্ট্রি)">
            <Select
              defaultValue={report.institution?.id || "__none__"}
              items={[
                { value: "__none__", label: "কোনো প্রতিষ্ঠান সংযুক্ত নয় / অজানা" },
                ...institutionOptions.map((option) => ({
                  value: option.id,
                  label: option.nameBn,
                })),
                ...(report.institution?.id &&
                !institutionOptions.some((option) => option.id === report.institution?.id)
                  ? [{ value: report.institution.id, label: report.institution.nameBn }]
                  : []),
              ]}
              name="institutionId"
            >
              <SelectTrigger className="w-full" id="institutionId">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="__none__">কোনো প্রতিষ্ঠান সংযুক্ত নয় / অজানা</SelectItem>
                {institutionOptions.map((option) => (
                  <SelectItem key={option.id} value={option.id}>
                    {option.nameBn}
                  </SelectItem>
                ))}
                {report.institution?.id &&
                  !institutionOptions.some(
                    (option) => option.id === report.institution?.id,
                  ) && (
                    <SelectItem value={report.institution.id}>
                      {report.institution.nameBn}
                    </SelectItem>
                  )}
              </SelectContent>
            </Select>
            <p className="text-xs font-normal leading-6 text-muted-foreground">
              ভুল দফতরে গেলে এখানে ঠিক করুন — সিদ্ধান্তের সঙ্গে সংযোগ হালনাগাদ হবে।
              {report.institutionName && !report.institution?.id
                ? ` রিপোর্টে লেখা নাম: “${report.institutionName}”।`
                : ""}
            </p>
          </FieldLabel>
        )}
        {publishing && (
          <>
            <FieldLabel htmlFor="verificationLevel" label="যাচাইয়ের স্তর">
              <Select
                defaultValue={report.verificationLevel}
                items={selectOptions(
                  VERIFICATION_LEVELS,
                  VERIFICATION_LEVEL_META,
                )}
                name="verificationLevel"
              >
                <SelectTrigger
                  className="w-full"
                  id="verificationLevel"
                >
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {VERIFICATION_LEVELS.map((level) => (
                    <SelectItem key={level} value={level}>
                      {VERIFICATION_LEVEL_META[level].label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {error("verificationLevel")}
            </FieldLabel>
            <FieldLabel htmlFor="publicTitle" label="পাবলিক শিরোনাম">
              <Input
                id="publicTitle"
                maxLength={200}
                name="publicTitle"
                onChange={(event) => setTitle(event.target.value)}
                required
                value={title}
              />
              {error("publicTitle")}
            </FieldLabel>
            <FieldLabel htmlFor="publicSummary" label="পাবলিক সারসংক্ষেপ">
              <Textarea
                className="leading-relaxed"
                id="publicSummary"
                maxLength={1000}
                name="publicSummary"
                onChange={(event) => setSummary(event.target.value)}
                required
                rows={3}
                value={summary}
              />
              {error("publicSummary")}
            </FieldLabel>
            <FieldLabel htmlFor="publicNarrative" label="প্রকাশযোগ্য বিবরণ">
              <p className="text-xs font-normal leading-6 text-muted-foreground">
                মূল জমা অপরিবর্তিত থাকবে; এই সম্পাদিত সংস্করণটি প্রকাশিত হবে।
              </p>
              <Textarea
                className="leading-relaxed"
                id="publicNarrative"
                maxLength={20000}
                name="publicNarrative"
                onChange={(event) => setNarrative(event.target.value)}
                required
                rows={8}
                value={narrative}
              />
              {error("publicNarrative")}
            </FieldLabel>
            <FieldLabel htmlFor="redactionNotes" label="কী সরানো হলো এবং কেন">
              <Textarea
                className="leading-relaxed"
                defaultValue={report.redactionNotes ?? ""}
                id="redactionNotes"
                maxLength={2000}
                name="redactionNotes"
                required
                rows={2}
              />
              {error("redactionNotes")}
            </FieldLabel>
            <Button
              aria-expanded={preview}
              aria-controls="publication-preview"

              onClick={() => setPreview(!preview)}
              type="button"
              variant="outline"
            >
              {preview ? "প্রিভিউ বন্ধ করুন" : "প্রকাশের আগে প্রিভিউ"}
            </Button>
            {preview && (
              <article
                className="grid gap-3 border-2 border-foreground bg-background p-5 shadow-hard"
                id="publication-preview"
              >
                <p className=" text-xs font-bold uppercase tracking-wider text-muted-foreground">
                  পাবলিক লেখার প্রিভিউ
                </p>
                <h3 className="text-xl font-bold">{title}</h3>
                <p className="text-sm font-medium leading-7">{summary}</p>
                <p className="whitespace-pre-wrap text-sm leading-8">
                  {narrative}
                </p>
              </article>
            )}
            <div className="border-2 border-foreground bg-accent/10 p-4">
              <Label className="items-start text-sm leading-7">
                <Checkbox className="mt-1.5" name="piiAttested" required />
              <span>
                লেখা ও সংযুক্ত প্রমাণ যাচাই করেছি; প্রকাশযোগ্য লেখায় ব্যক্তিগত
                তথ্য নেই (থাকলে নিচে Admin override-এর কারণসহ) এবং ভাষা নিরপেক্ষ।
                </span>
              </Label>
            </div>
            <FieldLabel
              htmlFor="piiOverrideReason"
              label="PII override-এর কারণ (শুধু Admin; সাধারণত খালি রাখুন)"
            >
              <Textarea
                className="leading-relaxed"
                id="piiOverrideReason"
                maxLength={500}
                minLength={10}
                name="piiOverrideReason"
                placeholder="ব্যক্তিগত তথ্য থাকা সত্ত্বেও প্রকাশ জনস্বার্থে কেন প্রয়োজন, তা লিখুন"
                rows={2}
              />
              {error("piiOverrideReason")}
            </FieldLabel>
          </>
        )}
        {decision === "request_info" && (
          <p className="border-l-2 border-primary pl-3 text-sm leading-7 text-muted-foreground">
            নথিটি “অতিরিক্ত তথ্য প্রয়োজন” অবস্থায় যাবে। নিচের বার্তাটি
            অভিযোগকারীর কাছে যাবে; উত্তর এলে নথি আবার পর্যালোচনায় ফিরবে।
          </p>
        )}
        {needsReporterMessage && (
          <div className="grid gap-2 border-2 border-foreground bg-secondary/30 p-4">
            <FieldLabel
              htmlFor="reporterMessage"
              label={
                decision === "request_info"
                  ? "অভিযোগকারীকে বার্তা — কোন তথ্য চাইছেন (আবশ্যক)"
                  : "অভিযোগকারীকে সিদ্ধান্তের কারণ (আবশ্যক)"
              }
            >
              <Textarea
                aria-describedby="reporterMessage-help"
                aria-invalid={Boolean(state.fieldErrors?.reporterMessage)}
                className="leading-relaxed"
                id="reporterMessage"
                maxLength={3000}
                name="reporterMessage"
                onChange={(event) => setReporterMessage(event.target.value)}
                placeholder={
                  decision === "request_info"
                    ? "যেমন: অনুগ্রহ করে ঘটনার সঠিক তারিখ ও রসিদের ছবি পাঠান।"
                    : "সিদ্ধান্তের কারণ সহজ ভাষায় লিখুন, যাতে অভিযোগকারী বুঝতে পারেন।"
                }
                required
                rows={3}
                value={reporterMessage}
              />
              {error("reporterMessage")}
            </FieldLabel>
            <p
              className="text-xs leading-6 text-muted-foreground"
              id="reporterMessage-help"
            >
              {report.enableAnonymousInbox
                ? "এই বার্তা অভিযোগকারীর গোপন ইনবক্সে (ট্র্যাকিং পেজে) যাবে।"
                : decision === "request_info"
                  ? "অভিযোগকারী গোপন ইনবক্স বন্ধ রেখেছেন — সাধারণ বার্তা পাঠানো যায় না, তবে তথ্য চাওয়ার এই বার্তা ট্র্যাকিং পেজে দেখা যাবে এবং তিনি সেখান থেকে উত্তর দিতে পারবেন।"
                  : "অভিযোগকারী গোপন ইনবক্স বন্ধ রেখেছেন — সাধারণ বার্তা পাঠানো যায় না, তবে সিদ্ধান্তের এই কারণ ট্র্যাকিং পেজে দেখা যাবে।"}{" "}
              এটি অভ্যন্তরীণ নোট থেকে আলাদা; অভ্যন্তরীণ নোট অভিযোগকারী
              কখনো দেখতে পান না।
            </p>
          </div>
        )}
        <FieldLabel
          htmlFor="moderatorNote"
          label={
            decision === "reject" || decision === "remove" || decision === "archive"
              ? "অভ্যন্তরীণ কারণ (আবশ্যক, শুধু স্টাফ দেখবেন)"
              : "অভ্যন্তরীণ নোট (শুধু স্টাফ দেখবেন)"
          }
        >
          <Textarea
            className="leading-relaxed"
            id="moderatorNote"
            maxLength={2000}
            name="moderatorNote"
            placeholder="শুধু Admin ও Moderator-রা দেখতে পাবেন"
            required={decision === "reject" || decision === "remove" || decision === "archive"}
            rows={3}
          />
          {error("moderatorNote")}
        </FieldLabel>
        <div className="sticky bottom-0 -mx-5 border-t-2 border-foreground bg-card px-5 py-3 sm:-mx-6 sm:px-6">
          <Button
            className="w-full"
            size="lg"
            type="submit"
            variant={
              decision === "reject" || decision === "remove" || decision === "archive"
                ? "destructive"
                : "default"
            }
          >
            {pending ? (
              <Loader2 className="animate-spin size-4" />
            ) : publishing ? (
              <BadgeCheck className="size-4" />
            ) : (
              <Send className="size-4" />
            )}
            <span>
            {pending
              ? "সংরক্ষণ হচ্ছে…"
              : publishing
                ? "যাচাই সম্পন্ন · প্রকাশ করুন"
                : decision === "remove"
                  ? "পাবলিক পেজ থেকে সরান"
                  : decision === "resolve"
                    ? "সমাধানকৃত হিসেবে সংরক্ষণ করুন"
                    : decision === "archive"
                      ? "আর্কাইভ করুন"
                      : "সিদ্ধান্ত সংরক্ষণ করুন"}
            </span>
          </Button>
        </div>
      </fieldset>
      <Dialog onOpenChange={setConfirming} open={confirming}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {decision === "remove"
                ? "নথিটি পাবলিক পেজ থেকে সরাবেন?"
                : decision === "archive"
                  ? "নথিটি আর্কাইভ করবেন?"
                  : "অভিযোগটি প্রত্যাখ্যান করবেন?"}
            </DialogTitle>
            <DialogDescription>
              এই সিদ্ধান্ত অডিট লগে সংরক্ষিত হবে।
              {decision === "reject" || decision === "remove"
                ? " অভিযোগকারীকে লেখা কারণটি তার ট্র্যাকিং পেজে দেখা যাবে।"
                : ""}
              {decision === "remove" || decision === "archive"
                ? " অভিযোগকারী আপিল করতে পারবেন।"
                : ""}{" "}
              নিশ্চিত হলেই এগিয়ে যান।
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button onClick={() => setConfirming(false)} type="button" variant="outline">
              বাতিল
            </Button>
            <Button
              onClick={() => {
                confirmedRef.current = true;
                setConfirming(false);
                formRef.current?.requestSubmit();
              }}
              type="button"
              variant="destructive"
            >
              হ্যাঁ, নিশ্চিত
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </form>
  );
}

/** Same field language as every other admin form (see admin-controls). */
function FieldLabel(props: {
  htmlFor: string;
  label: string;
  children: React.ReactNode;
}) {
  return <FormField {...props} />;
}
