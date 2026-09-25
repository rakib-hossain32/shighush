import { FileText, ShieldCheck } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import type { PublicReport } from "@/services/_shared/types";

export function ReportDetailContent({ report }: { report: PublicReport }) {
  // If narrative exists, parse it into paragraphs; otherwise fall back to summary
  const narrativeBlocks = report.narrative
    ?.split(/\n{2,}/)
    .map((b) => b.trim())
    .filter((b) => b.length > 0) ?? [];

  const hasNarrative = narrativeBlocks.length > 0;
  const contentBlocks = hasNarrative ? narrativeBlocks : report.summary ? [report.summary] : [];

  return (
    <Card className="rounded-none border-2 border-foreground bg-card shadow-[3px_3px_0_var(--foreground)]">
      {/* Dossier Section Header */}
      <CardHeader className="border-b-2 border-foreground bg-muted/30 p-3.5 sm:p-5 rounded-none">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="grid size-6 place-items-center border border-foreground bg-primary/20 text-primary rounded-none">
              <FileText className="size-3.5" />
            </span>
            <div>
              <CardTitle className="font-heading text-base sm:text-lg font-black text-foreground">
                ঘটনার বিবরণ ও নাগরিক পর্যবেক্ষণ
              </CardTitle>
              <CardDescription className="text-xs text-muted-foreground">
                সর্বসাধারণের জন্য যাচাইকৃত ও সংবেদনশীল তথ্যমুক্ত রেকর্ড (Public-Safe Narrative)
              </CardDescription>
            </div>
          </div>

          <Badge
            variant="outline"
            className="rounded-none border-foreground/40 bg-background text-[10px] font-bold text-muted-foreground"
          >
            <ShieldCheck className="size-3 text-emerald-600 mr-1" />
            <span>আইনগত ও নাগরিক সংরক্ষণাধীন</span>
          </Badge>
        </div>
      </CardHeader>

      <CardContent className="p-4 sm:p-6 space-y-6">
        {/* Unified Clean Story / Narrative (No duplicate summary box) */}
        <div className="space-y-4">
          {contentBlocks.length > 0 ? (
            <div className="space-y-3.5 text-sm sm:text-base text-foreground/90 leading-relaxed sm:leading-8 font-sans">
              {contentBlocks.map((block, index) => (
                <p
                  key={`content-block-${index}`}
                  className="bg-muted/15 p-3.5 sm:p-4 border-l-2 border-primary/50 text-foreground"
                >
                  {block}
                </p>
              ))}
            </div>
          ) : (
            <div className="text-sm text-muted-foreground italic border-l-2 border-border pl-3.5 py-2">
              এই নথিতে কোনো লিখিত বিবরণ সংরক্ষিত নেই।
            </div>
          )}
        </div>

        {/* Compact Industry-Standard Privacy & Civic Notice (Zero wasted space) */}
        <div className="flex items-center gap-2 pt-2.5 border-t border-border/70 text-[11px] text-muted-foreground leading-snug">
          <ShieldCheck className="size-3.5 text-primary shrink-0" />
          <span>
            ব্যক্তিগত গোপনীয়তা সুরক্ষায় এই নথিটি রিডাক্টেড (Redacted)। এটি নাগরিক অভিজ্ঞতার ডিজিটাল পর্যবেক্ষণ রেকর্ড; চূড়ান্ত আইনি রায় নয়।
          </span>
        </div>
      </CardContent>
    </Card>
  );
}
