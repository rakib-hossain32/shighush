import {
  Building2,
  Calendar,
  History,
  ShieldAlert,
  ShieldCheck,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { REPORT_STATUS_META } from "@/lib/domain/enums";
import { formatBnDate, formatBnDateTime } from "@/lib/format";
import type { PublicReport } from "@/services/_shared/types";
import { cn } from "@/lib/utils";

export function ReportTimeline({ report }: { report: PublicReport }) {
  const events = report.timeline ?? [];
  const responses = report.responses ?? [];

  if (events.length === 0 && responses.length === 0) {
    return null;
  }

  return (
    <div className="space-y-3">
      {/* 1. Institutional Right-to-Reply Section (Only rendered if an official response exists) */}
      {responses.length > 0 && (
        <Card className="rounded-none border-2 border-foreground bg-card shadow-[3px_3px_0_var(--foreground)]">
          <CardHeader className="border-b-2 border-foreground bg-primary/15 p-3 sm:p-4 rounded-none">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="grid size-5.5 place-items-center border border-foreground bg-primary text-foreground rounded-none">
                  <Building2 className="size-3.5" />
                </span>
                <CardTitle className="font-heading text-sm sm:text-base font-black text-foreground">
                  প্রতিষ্ঠানের আনুষ্ঠানিক বক্তব্য ও জবাব
                </CardTitle>
              </div>

              <Badge className="rounded-none border border-foreground bg-background text-foreground text-[10px] font-bold">
                আইনসম্মত জবাবদিহিতা
              </Badge>
            </div>
          </CardHeader>

          <CardContent className="p-3 sm:p-4 space-y-3">
            {responses.map((response) => (
              <div
                key={response.id}
                className="border-2 border-foreground bg-background p-3.5 space-y-2 rounded-none shadow-[1.5px_1.5px_0_var(--foreground)]"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border pb-2 text-xs">
                  <Badge
                    variant="outline"
                    className={cn(
                      "rounded-none border px-2 py-0.5 text-[10px] font-bold",
                      response.verified
                        ? "border-emerald-700 bg-emerald-50 text-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-300"
                        : "border-amber-600 bg-amber-50 text-amber-800 dark:bg-amber-950/50 dark:text-amber-300"
                    )}
                  >
                    {response.verified ? (
                      <>
                        <ShieldCheck className="size-3 mr-1 text-emerald-600" />
                        <span>যাচাইকৃত অফিসিয়াল প্রতিনিধির বক্তব্য</span>
                      </>
                    ) : (
                      <>
                        <ShieldAlert className="size-3 mr-1 text-amber-600" />
                        <span>প্রাতিষ্ঠানিক বক্তব্য (যাচাই প্রক্রিয়াধীন)</span>
                      </>
                    )}
                  </Badge>

                  <span className="text-[11px] text-muted-foreground flex items-center gap-1 font-medium">
                    <Calendar className="size-3" />
                    <span>জবাব দাখিল: {formatBnDate(response.respondedAt)}</span>
                  </span>
                </div>

                <p className="text-xs sm:text-sm text-foreground/90 leading-relaxed font-sans whitespace-pre-wrap">
                  {response.body}
                </p>
              </div>
            ))}
          </CardContent>
        </Card>
      )}

      {/* 2. Sleek, Responsive Timeline Bar (Zero awkward wrapping on mobile) */}
      {events.length > 0 && (
        <div className="border-2 border-foreground bg-card p-2.5 sm:p-3 text-xs shadow-[2px_2px_0_var(--foreground)] space-y-2">
          <div className="flex items-center justify-between gap-2 border-b border-border/80 pb-1.5">
            <div className="flex items-center gap-2 text-foreground font-bold text-xs">
              <span className="grid size-5 place-items-center border border-foreground bg-primary/20 text-primary rounded-none">
                <History className="size-3" />
              </span>
              <span>নথির সময়রেখা ও অগ্রগতি</span>
            </div>
            <span className="text-[10px] text-muted-foreground font-semibold">অডিট ট্রেইল</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {events.map((event, idx) => {
              const meta = REPORT_STATUS_META[event.status] ?? {
                label: event.status,
              };
              const isLatest = idx === events.length - 1;

              const stepLabel =
                event.status === "submitted"
                  ? "অভিযোগ দাখিল"
                  : event.status === "published"
                    ? "নাগরিক স্বার্থে প্রকাশ"
                    : meta.label;

              const formattedDateTime = event.at
                ? formatBnDateTime(event.at)
                : "—";

              return (
                <div
                  key={event.id || idx}
                  className={cn(
                    "flex items-center justify-between gap-2 px-2.5 py-1.5 border-2 text-xs rounded-none transition-colors",
                    isLatest
                      ? "border-foreground bg-primary text-foreground shadow-[1px_1px_0_var(--foreground)] font-bold"
                      : "border-foreground/30 bg-muted/20 text-foreground"
                  )}
                >
                  <span className="font-bold text-xs shrink-0">{stepLabel}</span>
                  <span
                    className={cn(
                      "text-[11px]",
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
