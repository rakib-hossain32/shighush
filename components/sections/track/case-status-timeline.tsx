import Link from "next/link";
import {
  ArrowLeft,
  CheckCircle2,
  Clock,
  Clock3,
  MessageSquare,
  ShieldAlert,
} from "lucide-react";

import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { CardContent, CardDescription } from "@/components/ui/card";
import {
  PUBLIC_REPORT_STATUSES,
  REPORT_CATEGORY_META,
  REPORT_STATUS_META,
  VERIFICATION_LEVEL_META,
  type ReportCategory,
} from "@/lib/domain/enums";
import { areaName } from "@/lib/domain/geo";
import { TrackMessageReply } from "./track-message-reply";
import type { CaseTrackResult } from "@/services/reports/reports.service";
import { DashedEmpty, Eyebrow, MutedText, PanelFooter, PanelHeader, PanelTitle, SectionCard } from "@/components/sections/shared/section-primitives";

function formatDateBn(dateString?: string | null): string {
  if (!dateString) return "অপেক্ষমাণ";
  try {
    const d = new Date(dateString);
    return d.toLocaleDateString("bn-BD", {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  } catch {
    return dateString;
  }
}

export function CaseStatusTimeline({ report }: { report: CaseTrackResult }) {
  const currentStatus = report.status;

  // Real backend timeline events only — no synthesised progress steps.
  const timelineEvents = [...(report.timeline ?? [])].sort((x, y) =>
    x.at.localeCompare(y.at),
  );
  const EVENT_LABEL: Record<string, string> = {
    submitted: "অভিযোগ দাখিল",
    received: "অভিযোগ গৃহীত",
    under_review: "মডারেশন রিভিউ চলছে",
    needs_info: "অতিরিক্ত তথ্য চাওয়া হয়েছে",
    published: "পাবলিক নথিতে প্রকাশ",
    resolved: "কেস সমাপ্ত",
    rejected: "প্রকাশযোগ্য নয় বলে সিদ্ধান্ত",
    removed: "নথি অপসারণ",
    archived: "সংরক্ষিত",
    institution_response: "প্রতিষ্ঠানের জবাব যুক্ত হয়েছে",
    appeal: "আপিল গৃহীত",
    flag: "আপত্তি জানানো হয়েছে",
  };

  const statusMeta = REPORT_STATUS_META[currentStatus] || {
    label: currentStatus,
    short: currentStatus,
    tone: "neutral" as const,
  };

  const verification = VERIFICATION_LEVEL_META[report.verificationLevel] || {
    label: report.verificationLevel,
    short: report.verificationLevel,
    tone: "muted" as const,
  };

  return (
    <div className="grid gap-8 lg:grid-cols-[minmax(0,1.8fr)_minmax(280px,1.2fr)]">
      {/* Timeline Section */}
      <SectionCard>
        <PanelHeader tone="card" density="none" className="pb-5">
          <div className="flex items-center justify-between gap-3">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <Eyebrow>
                  CASE PROGRESS TRACKER
                </Eyebrow>
                <Badge variant="outline">
                  ID: {report.caseId}
                </Badge>
                <Badge variant="secondary">
                  {verification.label}
                </Badge>
              </div>
              <PanelTitle size="xl" className="mt-1">
                {report.publicTitle || "আপনার অভিযোগের বর্তমান অগ্রগতি"}
              </PanelTitle>
            </div>
            <span className="grid size-9 place-items-center bg-secondary text-primary">
              <Clock className="size-4.5" />
            </span>
          </div>

          <CardDescription className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground">
            <span>বিভাগ: <strong className="text-foreground">{REPORT_CATEGORY_META[report.category as ReportCategory]?.label ?? report.category}</strong></span>
            <span>এলাকা: <strong className="text-foreground">{areaName(report.area)}</strong></span>
            <span>বর্তমান অবস্থা: <strong className="text-primary">{statusMeta.label}</strong></span>
          </CardDescription>
        </PanelHeader>

        <CardContent className="pt-6">
          {timelineEvents.length > 0 ? (
            <ol className="relative space-y-7 before:absolute before:bottom-2 before:left-4 before:top-2 before:w-0.5 before:bg-border/60">
              {timelineEvents.map((event, index) => {
                const isLatest = index === timelineEvents.length - 1;
                return (
                  <li className="relative flex min-h-11 items-start gap-4 pl-2" key={event.id || `${event.status}-${event.at}`}>
                    <span
                      className={`relative z-10 grid size-8 shrink-0 place-items-center rounded-full text-xs font-bold ${
                        isLatest
                          ? "border-2 border-foreground bg-primary text-primary-foreground shadow-hard-sm"
                          : "border-2 border-foreground bg-muted text-muted-foreground"
                      }`}
                    >
                      <CheckCircle2 className="size-4" />
                    </span>
                    <div className="flex-1 space-y-1.5 pt-0.5">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <h3 className="text-sm font-bold font-heading text-foreground">
                          {EVENT_LABEL[event.status] ?? event.status}
                        </h3>
                        <Badge
                          variant={isLatest ? "default" : "outline"}
                          
                        >
                          {formatDateBn(event.at)}
                        </Badge>
                      </div>
                      {event.note && (
                        <MutedText size="small">
                          {event.note}
                        </MutedText>
                      )}
                    </div>
                  </li>
                );
              })}
            </ol>
          ) : (
            <DashedEmpty>
              <Clock3 className="mx-auto size-6 text-muted-foreground" />
              <p className="mt-2 text-sm font-bold text-foreground">
                বর্তমান অবস্থা: {statusMeta.label}
              </p>
              <p className="mx-auto mt-1 max-w-md text-xs leading-6 text-muted-foreground">
                জমা: {formatDateBn(report.submittedAt)}। এখনো আলাদা
                সময়রেখা-ঘটনা নথিভুক্ত হয়নি; অবস্থা বদলালে এখানে দেখা যাবে।
              </p>
            </DashedEmpty>
          )}
        </CardContent>

        <PanelFooter className="justify-between">
          <Button asChild variant="ghost" size="sm">
            <Link href="/track">
              <ArrowLeft className="mr-1.5 size-3.5" />
              অন্য কেস খুঁজুন
            </Link>
          </Button>

          <Button asChild variant="outline" size="sm">
            <Link href="/reports">
              প্রকাশিত অন্যান্য নথি দেখুন
            </Link>
          </Button>
        </PanelFooter>
      </SectionCard>

      {/* Safe Message Space / Reporter Inbox */}
      <div className="space-y-5">
        <SectionCard>
          <PanelHeader tone="card" density="none" className="pb-3">
            <div className="flex items-center gap-2 text-primary">
              <MessageSquare className="size-4.5" />
              <Eyebrow>SAFE INBOX</Eyebrow>
            </div>
            <PanelTitle className="mt-1">
              মডারেটরের বার্তা ও স্ট্যাটাস
            </PanelTitle>
          </PanelHeader>
          <CardContent className="space-y-3.5 pt-4 text-xs">
            {report.moderatorNote ? (
              <div className="space-y-1.5 border-2 border-primary/40 bg-secondary/40 p-3.5">
                <div className="flex items-center justify-between text-[13px] text-muted-foreground">
                  <span className="font-semibold text-foreground">মডারেশন নোট</span>
                  <span>{formatDateBn(report.updatedAt)}</span>
                </div>
                <p className="text-xs leading-relaxed text-foreground/90">
                  {report.moderatorNote}
                </p>
              </div>
            ) : null}

            {report.messages.length > 0 ? (
              <ol aria-live="polite" className="space-y-2.5">
                {[...report.messages]
                  .sort((a, b) => a.at.localeCompare(b.at))
                  .map((message, index) => (
                    <li
                      className={
                        message.from === "moderator"
                          ? "space-y-1.5 border-2 border-foreground bg-secondary/40 p-3.5 shadow-hard-sm"
                          : "space-y-1.5 border-2 border-border bg-background p-3.5"
                      }
                      key={message.id || `${message.from}-${message.at}-${index}`}
                    >
                      <div className="flex items-center justify-between gap-2 text-[13px] text-muted-foreground">
                        <span className="font-semibold text-foreground">
                          {message.from === "moderator"
                            ? "মডারেটর"
                            : "আপনার উত্তর"}
                        </span>
                        {message.at ? <span>{formatDateBn(message.at)}</span> : null}
                      </div>
                      <p className="text-sm leading-relaxed whitespace-pre-wrap text-foreground/90">
                        {message.body}
                      </p>
                    </li>
                  ))}
              </ol>
            ) : (
              <div className="space-y-1.5 border-2 border-border bg-secondary/20 p-3.5">
                <p className="text-xs leading-relaxed text-foreground/90">
                  {report.enableAnonymousInbox
                    ? "মডারেটরের কাছ থেকে এখনো কোনো বার্তা আসেনি। অতিরিক্ত তথ্য প্রয়োজন হলে বার্তাটি এখানেই দেখা যাবে এবং এখান থেকেই উত্তর দিতে পারবেন।"
                    : "জমা দেওয়ার সময় গোপন Inbox বন্ধ রাখা হয়েছিল, তাই সাধারণ বার্তা আসবে না — তবে সিদ্ধান্তের বার্তা (তথ্য চাওয়া, প্রত্যাখ্যান বা সরানোর কারণ) এখানেই দেখা যাবে। অবস্থার পরিবর্তন উপরের সময়রেখায়ও থাকবে।"}
                </p>
              </div>
            )}

            {currentStatus === "needs_info" ? (
              <Alert variant="warning">
                <ShieldAlert className="size-4" />
                <AlertTitle className="text-xs font-bold">
                  আপনার উত্তর প্রয়োজন
                </AlertTitle>
                <AlertDescription className="mt-1 text-[13px] leading-relaxed">
                  মডারেটর অতিরিক্ত তথ্য চেয়েছেন। উপরের বার্তাটি পড়ে নিচে
                  উত্তর পাঠান — উত্তর না পেলে পর্যালোচনা এগোতে পারবে না।
                </AlertDescription>
              </Alert>
            ) : null}

            {report.enableAnonymousInbox || currentStatus === "needs_info" ? (
              <TrackMessageReply
                caseId={report.caseId}
                needsInfo={currentStatus === "needs_info"}
              />
            ) : null}

            <p className="text-[13px] text-muted-foreground">
              এই পাতা শুধু আপনার Case ID ও Secret Token দিয়েই খোলা যায়। টোকেনটি কারও সঙ্গে শেয়ার করবেন না।
            </p>
          </CardContent>
        </SectionCard>

        {/* Appeal is only accepted for publicly visible reports; showing the
            CTA earlier guaranteed a confusing failure (audit 08-F2). */}
        {(PUBLIC_REPORT_STATUSES as readonly string[]).includes(
          currentStatus,
        ) ? (
          <Alert variant="info">
            <ShieldAlert className="size-4 text-primary" />
            <AlertTitle className="text-xs font-bold">
              সংশোধনী বা আপিল প্রয়োজন?
            </AlertTitle>
            <AlertDescription className="mt-1 text-[13px] leading-relaxed text-muted-foreground">
              প্রকাশিত নথিতে ভুল থাকলে বা ভুলবশত ব্যক্তিগত তথ্য থেকে গেলে{" "}
              <Link
                href={`/appeal?caseId=${encodeURIComponent(report.caseId)}`}
                className="font-bold text-primary underline"
              >
                আপিল বা সংশোধনী ডেস্কে
              </Link>{" "}
              অনুরোধ পাঠান — আপনার Case ID সেখানে আগে থেকেই বসানো থাকবে।
            </AlertDescription>
          </Alert>
        ) : (
          <Alert variant="info">
            <ShieldAlert className="size-4 text-primary" />
            <AlertTitle className="text-xs font-bold">
              তথ্যে ভুল থাকলে
            </AlertTitle>
            <AlertDescription className="mt-1 text-[13px] leading-relaxed text-muted-foreground">
              নথিটি এখনো প্রকাশিত হয়নি, তাই আপিলের প্রয়োজন নেই।
              {report.enableAnonymousInbox || currentStatus === "needs_info"
                ? " সংশোধন বা ব্যক্তিগত তথ্য সরানোর অনুরোধ উপরের বার্তা-বাক্সে মডারেটরকে পাঠান।"
                : " গোপন Inbox বন্ধ থাকায় এখান থেকে সংশোধনের অনুরোধ পাঠানো যাচ্ছে না; প্রকাশের পর আপিলের সুযোগ এখানেই দেখা যাবে।"}
            </AlertDescription>
          </Alert>
        )}
      </div>
    </div>
  );
}
