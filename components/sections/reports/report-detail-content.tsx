import { FileText, ShieldCheck } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { CardContent, CardDescription } from "@/components/ui/card";
import type { PublicReport } from "@/services/_shared/types";
import { PanelHeader, PanelTitle, SectionCard } from "@/components/sections/shared/section-primitives";

export function ReportDetailContent({ report }: { report: PublicReport }) {
  // If narrative exists, parse it into paragraphs; otherwise fall back to summary
  const narrativeBlocks = report.narrative
    ?.split(/\n{2,}/)
    .map((b) => b.trim())
    .filter((b) => b.length > 0) ?? [];

  const hasNarrative = narrativeBlocks.length > 0;
  const contentBlocks = hasNarrative ? narrativeBlocks : report.summary ? [report.summary] : [];

  return (
    <SectionCard>
      {/* Dossier Section Header */}
      <PanelHeader tone="soft" density="roomy">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="grid size-9 shrink-0 place-items-center border border-foreground bg-primary/20 text-primary">
              <FileText className="size-3.5" />
            </span>
            <div>
              <PanelTitle className="sm:text-lg">
                ঘটনার বিবরণ ও নাগরিক পর্যবেক্ষণ
              </PanelTitle>
              <CardDescription className="leading-relaxed">
                সর্বসাধারণের জন্য যাচাইকৃত ও সংবেদনশীল তথ্যমুক্ত রেকর্ড (Public-Safe Narrative)
              </CardDescription>
            </div>
          </div>

          <Badge
            variant="outline"
            className="text-[13px] whitespace-normal text-muted-foreground"
          >
            <ShieldCheck className="size-3 text-success mr-1" />
            <span>আইনগত ও নাগরিক সংরক্ষণাধীন</span>
          </Badge>
        </div>
      </PanelHeader>

      <CardContent className="p-4 sm:p-6 space-y-6">
        {/* Unified Clean Story / Narrative (No duplicate summary box) */}
        <div className="space-y-4">
          {contentBlocks.length > 0 ? (
            <div className="space-y-3.5 font-sans text-base leading-8 text-foreground/90">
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
            <div className="border-l-2 border-border py-2 pl-3.5 text-sm text-muted-foreground italic">
              এই নথিতে কোনো লিখিত বিবরণ সংরক্ষিত নেই।
            </div>
          )}
        </div>

        {/* Compact Industry-Standard Privacy & Civic Notice (Zero wasted space) */}
        <div className="flex items-start gap-2 border-t border-border/70 pt-3 text-sm leading-relaxed text-muted-foreground">
          <ShieldCheck className="size-3.5 text-primary shrink-0" />
          <span>
            ব্যক্তিগত গোপনীয়তা সুরক্ষায় এই নথিটি রিডাক্টেড (Redacted)। এটি নাগরিক অভিজ্ঞতার ডিজিটাল পর্যবেক্ষণ রেকর্ড; চূড়ান্ত আইনি রায় নয়।
          </span>
        </div>
      </CardContent>
    </SectionCard>
  );
}
