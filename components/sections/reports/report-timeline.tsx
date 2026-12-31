import {
  Building2,
  Calendar,
  History,
  ShieldAlert,
  ShieldCheck,
} from "lucide-react";

import Link from "next/link";

import { Badge } from "@/components/ui/badge";
import { CardContent } from "@/components/ui/card";
import { REPORT_STATUS_META } from "@/lib/domain/enums";
import { formatBnDate, formatBnDateTime } from "@/lib/format";
import type { PublicReport } from "@/services/_shared/types";
import { cn } from "@/lib/utils";
import { PanelHeader, PanelTitle, SectionCard } from "@/components/sections/shared/section-primitives";

export function ReportTimeline({ report }: { report: PublicReport }) {
  const events = report.timeline ?? [];
  const responses = report.responses ?? [];

  if (events.length === 0 && responses.length === 0) {
    return (
      <div className="border-2 border-dashed border-border bg-card p-4 text-sm leading-relaxed text-muted-foreground">
        এই নথির জন্য এখনো কোনো সময়রেখা-ঘটনা বা প্রতিষ্ঠানের জবাব নথিভুক্ত হয়নি।
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {/* 1. Institutional Right-to-Reply Section (Only rendered if an official response exists) */}
      {responses.length > 0 && (
        <SectionCard>
          <PanelHeader tone="primary" density="roomy">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="grid size-8 shrink-0 place-items-center border border-foreground bg-primary text-primary-foreground">
                  <Building2 className="size-3.5" />
                </span>
                <PanelTitle className="sm:text-lg">
                  প্রতিষ্ঠানের আনুষ্ঠানিক বক্তব্য ও জবাব
                </PanelTitle>
              </div>

              <Badge className="text-[13px]" variant="outline">
                আইনসম্মত জবাবদিহিতা
              </Badge>
            </div>
          </PanelHeader>

          <CardContent className="space-y-3 p-4 sm:p-5">
            {responses.map((response) => (
              <div
                key={response.id}
                className="space-y-2.5 border-2 border-foreground bg-background p-4 shadow-hard-sm"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border pb-2.5 text-sm">
                  <Badge
                    variant="outline"
                    className={cn(
                      "text-[13px] whitespace-normal",
                      response.verified
                        ? "border-success bg-success text-success-foreground dark:bg-success/50 dark:text-success-foreground"
                        : "border-warning bg-warning text-warning-foreground dark:bg-warning/50 dark:text-warning-foreground"
                    )}
                  >
                    {response.verified ? (
                      <>
                        <ShieldCheck className="size-3 mr-1 text-success" />
                        <span>যাচাইকৃত অফিসিয়াল প্রতিনিধির বক্তব্য</span>
                      </>
                    ) : (
                      <>
                        <ShieldAlert className="size-3 mr-1 text-warning" />
                        <span>প্রাতিষ্ঠানিক বক্তব্য (যাচাই প্রক্রিয়াধীন)</span>
                      </>
                    )}
                  </Badge>

                  <span className="flex items-center gap-1.5 text-sm font-medium text-muted-foreground">
                    <Calendar aria-hidden="true" className="size-4" />
                    <span>জবাব দাখিল: {formatBnDate(response.respondedAt)}</span>
                  </span>
                </div>

                <p className="font-sans text-sm leading-7 whitespace-pre-wrap text-foreground/90 sm:text-base sm:leading-8">
                  {response.body}
                </p>
                {(response.institutionName || response.institutionSlug) && (
                  <p className="text-sm text-muted-foreground">
                    জবাবদাতা:{" "}
                    {response.institutionSlug ? (
                      <Link
                        className="font-bold text-foreground underline underline-offset-2 hover:text-primary"
                        href={`/institutions/${encodeURIComponent(response.institutionSlug)}`}
                      >
                        {response.institutionName ?? "প্রতিষ্ঠানের রেকর্ড"}
                      </Link>
                    ) : (
                      <span className="font-bold text-foreground">
                        {response.institutionName}
                      </span>
                    )}
                  </p>
                )}
              </div>
            ))}
          </CardContent>
        </SectionCard>
      )}

      {/* 2. Sleek, Responsive Timeline Bar (Zero awkward wrapping on mobile) */}
      {events.length > 0 && (
        <div className="space-y-3 border-2 border-foreground bg-card p-4 text-sm shadow-hard-sm sm:p-5">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border/80 pb-2.5">
            <div className="flex items-center gap-2 text-base font-bold text-foreground">
              <span className="grid size-8 shrink-0 place-items-center border border-foreground bg-primary/20 text-primary">
                <History aria-hidden="true" className="size-4" />
              </span>
              <span>নথির সময়রেখা ও অগ্রগতি</span>
            </div>
            <span className="text-sm font-semibold text-muted-foreground">অডিট ট্রেইল</span>
          </div>

          <div className="grid grid-cols-1 gap-2 min-[560px]:grid-cols-2">
            {events.map((event, idx) => {
              const meta = REPORT_STATUS_META[event.status] ?? {
                label: event.status,
              };
              const isLatest = idx === events.length - 1;

              const stepLabel =
                event.label ??
                (event.kind === "institution_response"
                  ? "প্রতিষ্ঠানের জবাব"
                  : event.kind === "appeal"
                    ? "আপিল গৃহীত"
                    : event.kind === "flag"
                      ? "আপত্তি জানানো হয়েছে"
                      : event.status === "submitted"
                        ? "অভিযোগ দাখিল"
                        : event.status === "published"
                          ? "নাগরিক স্বার্থে প্রকাশ"
                          : meta.label);

              const formattedDateTime = event.at
                ? formatBnDateTime(event.at)
                : "—";

              return (
                <div
                  key={event.id || idx}
                  className={cn(
                    "flex flex-wrap items-center justify-between gap-x-3 gap-y-1 border-2 px-3 py-2.5 text-sm transition-colors",
                    isLatest
                      ? "border-foreground bg-primary text-primary-foreground shadow-hard-sm font-bold"
                      : "border-foreground/30 bg-muted/20 text-foreground"
                  )}
                >
                  <span className="font-bold">{stepLabel}</span>
                  <span
                    className={cn(
                      "text-sm",
                      isLatest ? "font-bold text-foreground" : "text-muted-foreground font-medium"
                    )}
                  >
                    {formattedDateTime}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
