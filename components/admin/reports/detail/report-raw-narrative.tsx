import { CountChip, DetailCard } from "@/components/admin/admin-primitives";
import { EyeOff, FileText, Info } from "lucide-react";

import { PiiHighlightedText } from "@/components/admin/pii-highlighted-text";
import { formatBnDateTime, formatBnNumber } from "@/lib/format";
import type { ModerationReport } from "@/services/_shared/types";

export function ReportRawNarrative({ report }: { report: ModerationReport }) {
  const charCount = report.rawNarrative?.length ?? 0;
  const wordCount = report.rawNarrative?.trim() ? report.rawNarrative.trim().split(/\s+/).length : 0;

  return (
    <DetailCard
      action={
        <CountChip tone="danger">
          <EyeOff />
          গোপনীয় · অভ্যন্তরীণ
        </CountChip>
      }
      description="অভিযোগকারীর নিজস্ব শব্দে বিবরণ — কোনো এডিটিং ছাড়া"
      icon={FileText}
      title="জমা দেওয়া মূল বিবরণ (Raw Narrative)"
    >

            {/* Narrative Metadata Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border bg-muted/40 px-5 py-2 text-xs text-muted-foreground">
        <div className="flex items-center gap-3">
          <span>
            শব্দ: <strong className="text-foreground">{formatBnNumber(wordCount)}</strong>
          </span>
          <span>·</span>
          <span>
            অক্ষর: <strong className="text-foreground">{formatBnNumber(charCount)}</strong>
          </span>
        </div>
        <div>
          জমা: <strong className="text-foreground">{formatBnDateTime(report.submittedAt)}</strong>
        </div>
      </div>

      {/* Main Narrative with PII Highlight */}
      <div className="p-5 sm:p-6">
        <PiiHighlightedText text={report.rawNarrative} />
      </div>

      {/* Bottom Guideline Notice */}
      <div className="flex items-center gap-2 border-t border-border bg-background px-5 py-3 text-xs text-muted-foreground">
        <Info className="size-3.5 shrink-0 text-primary" />
        <span>
          পাবলিক পেজে প্রকাশের জন্য এই বয়ানটি ডানপাশের <strong>সিদ্ধান্ত ফর্মে</strong> সম্পাদনা ও নিরপেক্ষ করে প্রস্তুত করুন।
        </span>
      </div>
    </DetailCard>
  );
}
