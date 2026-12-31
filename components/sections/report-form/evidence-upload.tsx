"use client";

/**
 * Evidence attachment picker.
 *
 * Files are held in the wizard's state (so moving between steps never
 * loses them), listed again on the review step, and uploaded for real
 * after the report is created — one multipart request per file, with the
 * reporter's secret token in a header. The copy is explicit about that
 * order and about metadata: this platform does not strip EXIF, so the
 * reporter is told to cover identifying details before choosing a file.
 */

import { useCallback, useState } from "react";
import { PaperclipIcon, Trash2Icon, TriangleAlertIcon } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  EVIDENCE_ACCEPT,
  EVIDENCE_MAX_FILES,
  formatEvidenceSize,
  validateEvidenceFile,
} from "@/lib/evidence/evidence-file";

import { OptionalBadge } from "./field";
import { useReportForm } from "./form-context";
import { MutedText, StrongText } from "@/components/sections/shared/section-primitives";

export function EvidenceUpload() {
  const { evidenceFiles: files, setEvidenceFiles } = useReportForm();
  const [rejections, setRejections] = useState<string[]>([]);

  const handleSelect = useCallback(
    (event: React.ChangeEvent<HTMLInputElement>) => {
      const picked = Array.from(event.target.files ?? []);
      // Reset immediately so re-picking the same file still fires a change event.
      event.target.value = "";
      if (picked.length === 0) return;

      const problems: string[] = [];
      const next = [...files];

      for (const file of picked) {
        if (next.length >= EVIDENCE_MAX_FILES) {
          problems.push(
            `সর্বোচ্চ ${EVIDENCE_MAX_FILES.toLocaleString("bn-BD")}টি ফাইল যুক্ত করা যায় — "${file.name}" বাদ পড়েছে`,
          );
          continue;
        }
        const rejection = validateEvidenceFile(file);
        if (rejection) {
          problems.push(rejection);
          continue;
        }
        if (next.some((f) => f.name === file.name && f.size === file.size)) {
          problems.push(`"${file.name}" — আগেই যুক্ত করা হয়েছে`);
          continue;
        }
        next.push(file);
      }

      setEvidenceFiles(next);
      setRejections(problems);
    },
    [files, setEvidenceFiles],
  );

  const removeFile = useCallback(
    (index: number) => {
      setEvidenceFiles(files.filter((_, i) => i !== index));
      setRejections([]);
    },
    [files, setEvidenceFiles],
  );

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between gap-2">
        <Label
          className="text-[13px] font-bold tracking-wide text-foreground sm:text-sm"
          htmlFor="evidence"
        >
          প্রমাণ সংযুক্ত করুন
        </Label>
        <OptionalBadge />
      </div>

      {/* Hidden file picker; the dropzone Label below is its visible control.
          Input first so `peer-focus-visible` can ring the dropzone. */}
      <Input
        accept={EVIDENCE_ACCEPT}
        className="peer sr-only"
        id="evidence"
        multiple
        onChange={handleSelect}
        type="file"
      />

      <Label
        className="group flex min-h-40 cursor-pointer flex-col items-center justify-center gap-3 border-2 border-dashed border-border bg-muted/20 p-5 text-center transition-all hover:border-foreground hover:bg-muted/40 peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-ring sm:p-7"
        htmlFor="evidence"
      >
        <span className="grid size-11 place-items-center border-2 border-primary/40 bg-background text-primary transition-transform group-hover:scale-105">
          <PaperclipIcon aria-hidden="true" className="size-5" />
        </span>
        <span>
          <StrongText className="block tracking-wide">
            ছবি, অডিও রেকর্ড বা নথি বেছে নিন
          </StrongText>
          <MutedText as="span" className="mt-1 block">
            ব্যক্তিগত তথ্য আগে ঢেকে দিন • JPG, PNG, WebP, PDF, MP3, MP4 •
            প্রতিটি সর্বোচ্চ ১০ এমবি, মোট সর্বোচ্চ ৬টি ফাইল
          </MutedText>
        </span>
      </Label>

      {rejections.length > 0 && (
        <ul
          className="space-y-1 border-2 border-destructive bg-destructive/10 p-3"
          role="alert"
        >
          {rejections.map((message) => (
            <li
              className="flex items-start gap-2 text-[13px] font-medium text-destructive"
              key={message}
            >
              <TriangleAlertIcon
                aria-hidden="true"
                className="mt-0.5 size-3 shrink-0"
              />
              <span>{message}</span>
            </li>
          ))}
        </ul>
      )}

      {files.length > 0 && (
        <div className="border-2 border-border bg-background">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b-2 border-border px-3 py-2">
            <span className="text-[13px] font-bold tracking-wider text-foreground uppercase">
              নির্বাচিত ফাইল ({files.length.toLocaleString("bn-BD")})
            </span>
            <Badge
              
              variant="outline"
            >
              জমা দেওয়ার পর আপলোড হবে
            </Badge>
          </div>

          <ul aria-live="polite" className="divide-y divide-border">
            {files.map((file, index) => (
              <li
                className="flex min-h-14 items-center justify-between gap-3 px-3 py-2.5"
                key={`${file.name}-${file.size}`}
              >
                <span className="flex min-w-0 items-center gap-2">
                  <PaperclipIcon
                    aria-hidden="true"
                    className="size-3.5 shrink-0 text-primary"
                  />
                  <span className="min-w-0">
                    <span className="block truncate text-sm font-medium text-foreground">
                      {file.name}
                    </span>
                    <span className="block text-xs text-muted-foreground tabular-nums">
                      {formatEvidenceSize(file.size)}
                    </span>
                  </span>
                </span>
                <Button
                  aria-label={`"${file.name}" সরিয়ে ফেলুন`}
                  className="shrink-0 text-muted-foreground hover:border-destructive hover:text-destructive"
                  onClick={() => removeFile(index)}
                  size="icon"
                  type="button"
                  variant="outline"
                >
                  <Trash2Icon aria-hidden="true" className="size-3.5" />
                </Button>
              </li>
            ))}
          </ul>
        </div>
      )}

      <MutedText>
        অভিযোগ জমা দেওয়ার সঙ্গে সঙ্গে নির্বাচিত ফাইলগুলো সার্ভারে আপলোড
        হবে এবং প্রতিটি ফাইলের অবস্থা স্ক্রিনে দেখা যাবে। ছবির মেটাডাটা
        (EXIF/GPS) স্বয়ংক্রিয়ভাবে মোছা হয় না — তাই ছবি বেছে নেওয়ার আগে
        মুখ, স্বাক্ষর, নম্বর ও অবস্থান-সংক্রান্ত তথ্য নিজে ঢেকে দিন।
      </MutedText>
    </div>
  );
}
