"use client";

import { useState, useTransition } from "react";
import { Building2Icon, Loader2Icon, SendIcon } from "lucide-react";
import { toast } from "sonner";

import { addInstitutionResponseAction } from "@/app/(dashboard)/admin/reports/actions";
import { FormField } from "@/components/admin/admin-controls";
import { InstitutionResponseVisibility } from "@/components/admin/institution-response-visibility";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { formatBnDate } from "@/lib/format";
import type { InstitutionResponse } from "@/services/_shared/types";

/**
 * Staff form to record an institution's right-to-reply. The response is
 * linked to the report's institution and appears on the public
 * timeline; it never edits the report itself.
 */
export function InstitutionResponseForm({
  reportId,
  institutionId,
  institutionSlug,
  institutionName,
  responses = [],
}: {
  reportId: string;
  institutionId?: string;
  institutionSlug?: string;
  institutionName?: string;
  responses?: InstitutionResponse[];
}) {
  const [body, setBody] = useState("");
  const [verified, setVerified] = useState(false);
  const [error, setError] = useState("");
  const [pending, startTransition] = useTransition();

  return (
    <section className="border-2 border-foreground bg-card p-5 shadow-hard">
      <div className="flex items-start gap-3">
        <span className="grid size-9 shrink-0 place-items-center border border-foreground bg-primary/20 text-primary">
          <Building2Icon className="size-4 text-foreground" />
        </span>
        <div>
          <h3 className="font-heading text-sm font-bold text-foreground">
            প্রতিষ্ঠানের আনুষ্ঠানিক জবাব
          </h3>
          <p className="mt-1 text-xs leading-5 text-muted-foreground">
            {institutionName
              ? `“${institutionName}”-এর পক্ষ থেকে পাওয়া লিখিত জবাব এখানে যোগ করুন। `
              : "প্রতিষ্ঠানের পক্ষ থেকে পাওয়া লিখিত জবাব এখানে যোগ করুন। "}
            জবাবটি পাবলিক নথির সময়রেখায় আলাদাভাবে দেখানো হবে; মূল রিপোর্ট বদলাবে না।
          </p>
        </div>
      </div>

      {responses.length > 0 && (
        <ul className="mt-4 space-y-3">
          {responses.map((response) => {
            // Absent `status` must not be read as hidden — only an
            // explicit "hidden" is off the public pages.
            const isHidden = response.status === "hidden";
            return (
              <li
                className={
                  isHidden
                    ? "border border-dashed border-border bg-muted/40 p-3 text-xs leading-6"
                    : "border border-border bg-background p-3 text-xs leading-6"
                }
                key={response.id || response.respondedAt}
              >
                <p
                  className={
                    isHidden
                      ? "whitespace-pre-wrap text-muted-foreground"
                      : "whitespace-pre-wrap text-foreground"
                  }
                >
                  {response.body}
                </p>
                <p className="mt-2 text-[13px] text-muted-foreground">
                  {response.institutionName ?? institutionName ?? "প্রতিষ্ঠান"} ·{" "}
                  {formatBnDate(response.respondedAt)} ·{" "}
                  {response.verified ? "যাচাইকৃত প্রতিনিধি" : "যাচাই প্রক্রিয়াধীন"}
                  {isHidden && " · পাবলিক পাতায় দেখা যাচ্ছে না"}
                </p>
                {response.id && (
                  <div className="mt-3">
                    <InstitutionResponseVisibility
                      institutionSlug={
                        response.institutionSlug ?? institutionSlug
                      }
                      reportId={reportId}
                      responseId={response.id}
                      status={response.status}
                    />
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      )}

      <form
        className="mt-4 space-y-3"
        onSubmit={(event) => {
          event.preventDefault();
          setError("");
          startTransition(async () => {
            const result = await addInstitutionResponseAction({
              reportId,
              body: body.trim(),
              institutionId: institutionId || undefined,
              institutionSlug: institutionSlug || undefined,
              institutionName: institutionName || undefined,
              verified,
            });
            if (result.ok) {
              toast.success("প্রতিষ্ঠানের জবাব যোগ হয়েছে।");
              setBody("");
              setVerified(false);
            } else {
              setError(result.error ?? "জবাব সংরক্ষণ করা যায়নি।");
              toast.error(result.error ?? "জবাব সংরক্ষণ করা যায়নি।");
            }
          });
        }}
      >
        <FormField htmlFor="institution-response-body" label="জবাবের বিবরণ *">
          <Textarea
            className="min-h-28"
            id="institution-response-body"
            maxLength={5000}
            onChange={(event) => setBody(event.target.value)}
            placeholder="প্রতিষ্ঠানের লিখিত বক্তব্য হুবহু বা সম্পাদিত আকারে লিখুন…"
            required
            value={body}
          />
        </FormField>
        <Label className="items-start text-xs leading-5">
          <Checkbox
            checked={verified}
            className="mt-0.5"
            onChange={(event) => setVerified(event.target.checked)}
          />
          <span>
            জবাবদাতার পরিচয় ও প্রতিষ্ঠানের পক্ষে বলার অধিকার যাচাই করা হয়েছে
          </span>
        </Label>
        {error && (
          <p className="text-xs font-bold text-destructive" role="alert">
            {error}
          </p>
        )}
        <Button
          disabled={pending || body.trim().length < 20}
          type="submit"
        >
          {pending ? <Loader2Icon className="animate-spin" /> : <SendIcon />}
          জবাব প্রকাশ করুন
        </Button>
      </form>
    </section>
  );
}
