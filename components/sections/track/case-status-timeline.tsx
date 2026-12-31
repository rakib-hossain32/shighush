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
  REPORT_STATUS_META,
  VERIFICATION_LEVEL_META,
} from "@/lib/domain/enums";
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
            <span>বিভাগ: <strong className="text-foreground">{report.category}</strong></span>
            <span>এলাকা: <strong className="text-foreground">{report.area}</strong></span>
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

            <div className="space-y-1.5 border-2 border-border bg-secondary/20 p-3.5">
              <div className="flex items-center justify-between text-[13px] text-muted-foreground">
                <span className="font-semibold text-foreground">মডারেশন ডেস্ক (স্বয়ংক্রিয়)</span>
                <span>{formatDateBn(report.submittedAt)}</span>
              </div>
              <p className="text-xs leading-relaxed text-foreground/90">
                আপনার প্রতিবেদনটি পর্যালোচনা তালিকায় অন্তর্ভুক্ত হয়েছে। স্ট্যাটাস আপডেট এখানে স্বয়ংক্রিয়ভাবে দৃশ্যমান হবে।
              </p>
            </div>

            <p className="text-[13px] text-muted-foreground">
              এই পাতা শুধু আপনার Case ID ও Secret Token দিয়েই খোলা যায়। টোকেনটি কারও সঙ্গে শেয়ার করবেন না।
            </p>
          </CardContent>
        </SectionCard>

        {/* Security & Action reminder */}
        <Alert variant="info">
          <ShieldAlert className="size-4 text-primary" />
          <AlertTitle className="text-xs font-bold">
            সংশোধনী প্রয়োজন?
          </AlertTitle>
          <AlertDescription className="mt-1 text-[13px] leading-relaxed text-muted-foreground">
            যদি আপনার দাখিল করা তথ্যে কোনো ভুল থাকে বা আপনি কোনো ভুলবশত ব্যক্তিগত তথ্য জমা দিয়ে থাকেন, তবে দ্রুত{" "}
            <Link href="/appeal" className="font-bold text-primary underline">
              আপিল বা সংশোধনী ডেস্কে
            </Link>{" "}
            অনুরোধ পাঠান।
          </AlertDescription>
        </Alert>
      </div>
    </div>
  );
}
