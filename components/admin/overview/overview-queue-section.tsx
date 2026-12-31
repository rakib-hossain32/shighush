"use client";

import { useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Clock,
  Eye,
  Inbox,
  ShieldAlert,
  UserCheck,
} from "lucide-react";

import { PII_HREF, QUEUE_HREF } from "@/components/admin/nav";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { MetaBadge} from "@/components/ui/status-badge";
import { REPORT_CATEGORY_META, REPORT_STATUS_META } from "@/lib/domain/enums";
import { areaName } from "@/lib/domain/geo";
import { formatBnCurrency, formatBnNumber, formatBnRelative, formatCaseId } from "@/lib/format";
import type { ModerationReport } from "@/services";

export type OverviewQueueTotals = {
  mine: number | null;
  queue: number | null;
  pii: number | null;
  published: number | null;
};

export function OverviewQueueSection({
  myAssignedReports,
  awaitingReviewReports,
  piiAlertReports,
  recentlyPublishedReports,
  currentUserId,
  totals,
}: {
  myAssignedReports: ModerationReport[];
  awaitingReviewReports: ModerationReport[];
  piiAlertReports: ModerationReport[];
  recentlyPublishedReports: ModerationReport[];
  currentUserId: string;
  /** True totals; the report arrays are a small sample of each. */
  totals: OverviewQueueTotals;
}) {
  // Urgency first: PII, then the shared queue, then my own work.
  const [activeTab, setActiveTab] = useState<"mine" | "queue" | "pii" | "published">(
    (totals.pii ?? piiAlertReports.length) > 0
      ? "pii"
      : (totals.queue ?? awaitingReviewReports.length) > 0
        ? "queue"
        : "mine"
  );

  const tabs = [
    {
      id: "mine",
      label: "আমার দায়িত্বে",
      count: totals.mine,
      icon: UserCheck,
      reports: myAssignedReports,
      viewAllHref: "/admin/reports?assignment=mine&status=submitted,under_review,needs_info",
      emptyTitle: "আপনার কিউ সম্পূর্ণ খালি",
      emptyDesc: "আপাতত আপনার দায়িত্বে কোনো নথি অমীমাংসিত নেই।",
    },
    {
      id: "queue",
      label: "রিভিউ অপেক্ষমাণ কিউ",
      count: totals.queue,
      icon: Clock,
      reports: awaitingReviewReports,
      viewAllHref: QUEUE_HREF,
      emptyTitle: "রিভিউ কিউ খালি",
      emptyDesc: "এই মুহূর্তে কোনো নতুন অভিযোগ পর্যালোচনার অপেক্ষায় নেই।",
    },
    {
      id: "pii",
      label: "গোপনীয়তা সতর্কতা (PII)",
      count: totals.pii,
      icon: ShieldAlert,
      reports: piiAlertReports,
      viewAllHref: PII_HREF,
      emptyTitle: "কোনো গোপনীয়তা ঝুঁকি নেই",
      emptyDesc: "বর্তমানে রিডাকশন আবশ্যক এমন কোনো নথি জমা নেই।",
    },
    {
      id: "published",
      label: "সম্প্রতি প্রকাশিত",
      count: totals.published,
      icon: CheckCircle2,
      reports: recentlyPublishedReports,
      viewAllHref: "/admin/reports?status=published&assignment=all",
      emptyTitle: "কোনো প্রকাশিত নথি নেই",
      emptyDesc: "সাম্প্রতিক প্রকাশিত নথির তালিকা এখানে প্রদর্শিত হবে।",
    },
  ] as const;

  const renderReports = (tab: (typeof tabs)[number]) => (
    <>
      <div className="divide-y divide-border">
        {tab.reports.length === 0 ? (
          <div className="flex flex-col items-center justify-center px-4 py-16 text-center">
            <span className="mb-3 grid size-12 place-items-center border-2 border-foreground bg-muted text-muted-foreground">
              <Inbox className="size-6" />
            </span>
            <h3 className="font-heading text-base font-bold text-foreground">
              {tab.emptyTitle}
            </h3>
            <p className="mt-1 max-w-sm text-xs text-muted-foreground">
              {tab.count === null
                ? "এই তালিকা লোড হয়নি — খালি দেখালেও কাজ বাকি থাকতে পারে। সম্পূর্ণ তালিকায় দেখুন।"
                : tab.emptyDesc}
            </p>
          </div>
        ) : (
          tab.reports.map((report) => {
            const institutionName =
              report.institution?.nameBn || report.institutionName || "অজানা প্রতিষ্ঠান";
            const area = report.location?.area || "";
            const categoryMeta = REPORT_CATEGORY_META[report.category];
            const statusMeta = REPORT_STATUS_META[report.status];
            const piiCount = report.piiFindings?.length || 0;
            const isAssignedToMe = report.assignedTo?.id === currentUserId;

            return (
              <div
                key={report.id}
                className="flex flex-col gap-4 p-4 transition-colors hover:bg-muted/25 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="min-w-0 flex-1 space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-xs font-bold text-primary">
                      {formatCaseId(report.publicId || report.id)}
                    </span>

                    {categoryMeta && (
                      <MetaBadge meta={categoryMeta} short size="sm" />
                    )}

                    {statusMeta && (
                      <MetaBadge meta={statusMeta} short size="sm" />
                    )}

                    {piiCount > 0 && (
                      <span className="inline-flex items-center gap-1 border border-destructive bg-destructive/10 px-1.5 py-0.5 text-xs font-bold text-destructive">
                        <AlertTriangle className="size-3" />
                        {formatBnNumber(piiCount)}টি সতর্কতা
                      </span>
                    )}

                    {report.assignedTo ? (
                      <span
                        className={`inline-flex items-center gap-1 border px-1.5 py-0.5 text-xs font-medium ${
                          isAssignedToMe
                            ? "border-accent bg-accent/20 font-bold text-foreground"
                            : "border-border bg-muted/60 text-muted-foreground"
                        }`}
                      >
                        <UserCheck className="size-3" />
                        {report.assignedTo.name}
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 border border-border/80 bg-muted/40 px-1.5 py-0.5 text-xs text-muted-foreground">
                        দায়িত্ব বরাদ্দ নেই
                      </span>
                    )}
                  </div>

                  <h3 className="font-heading text-sm font-bold text-foreground">
                    <Link
                      href={`/admin/reports/${report.id}`}
                      className="transition-colors hover:text-primary hover:underline"
                    >
                      {report.title || "শিরোনামহীন অভিযোগ"}
                    </Link>
                  </h3>

                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
                    <span>{institutionName}</span>
                    {area && (
                      <>
                        <span>•</span>
                        <span>{areaName(area)}</span>
                      </>
                    )}
                    {report.money?.amount && (
                      <>
                        <span>•</span>
                        <span className="font-semibold text-foreground">
                          {formatBnCurrency(report.money.amount)}
                        </span>
                      </>
                    )}
                    <span>•</span>
                    <span>{formatBnRelative(report.submittedAt)}</span>
                  </div>
                </div>

                <div className="flex shrink-0 items-center gap-2">
                  <Button asChild size="sm">
                    <Link href={`/admin/reports/${report.id}`}>
                      <Eye />
                      পর্যালোচনা করুন
                    </Link>
                  </Button>
                </div>
              </div>
            );
          })
        )}
      </div>

      <div className="flex items-center justify-between border-t-2 border-foreground bg-muted/20 px-5 py-3 text-xs">
        <span className="text-muted-foreground">
          {tab.count === null
            ? `এখানে ${formatBnNumber(tab.reports.length)}টি দেখানো হচ্ছে — মোট সংখ্যা লোড হয়নি`
            : tab.reports.length < tab.count
              ? `সর্বমোট ${formatBnNumber(tab.count)}টির মধ্যে প্রথম ${formatBnNumber(tab.reports.length)}টি দেখানো হচ্ছে`
              : `সর্বমোট ${formatBnNumber(tab.count)}টি নথি তালিকাভুক্ত রয়েছে`}
        </span>
        <Link
          href={tab.viewAllHref}
          className="inline-flex items-center gap-1 font-bold text-foreground underline transition-colors hover:text-primary"
        >
          সম্পূর্ণ তালিকা দেখুন <ArrowRight className="size-3.5" />
        </Link>
      </div>
    </>
  );

  return (
    <div className="border-2 border-foreground bg-card shadow-hard">
      <Tabs
        className="gap-0"
        onValueChange={(value) => setActiveTab(value as typeof activeTab)}
        value={activeTab}
      >
        <div className="flex flex-col gap-4 border-b-2 border-foreground p-5 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h2 className="font-heading text-lg font-bold text-foreground">
              অভিযোগ ও মডারেশন কিউ
            </h2>
            <p className="text-xs text-muted-foreground">
              আপনার দায়িত্বপ্রাপ্ত কাজ, অপেক্ষমাণ নতুন অভিযোগ এবং গোপনীয়তা সতর্কতা পর্যবেক্ষণ করুন
            </p>
          </div>

          <TabsList className="h-auto flex-wrap">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              return (
                <TabsTrigger className="py-2" key={tab.id} value={tab.id}>
                  <Icon />
                  <span>{tab.label}</span>
                  <span className="border border-current px-1.5 text-xs">
                    {tab.count === null ? "—" : formatBnNumber(tab.count)}
                  </span>
                </TabsTrigger>
              );
            })}
          </TabsList>
        </div>

        {tabs.map((tab) => (
          <TabsContent key={tab.id} value={tab.id}>
            {renderReports(tab)}
          </TabsContent>
        ))}
      </Tabs>
    </div>
  );
}
