import Link from "next/link";
import { ArrowUpRight, FileText, MapPin, Building2, Calendar, Paperclip, ShieldAlert } from "lucide-react";
import {
  REPORT_CATEGORY_META,
  REPORT_STATUS_META,
  VERIFICATION_LEVEL_META,
} from "@/lib/domain/enums";
import type { PublicReport } from "@/services/_shared/types";
import { formatCaseId, formatBnDate, toBnDigits } from "@/lib/format";
import { areaName } from "@/lib/domain/geo";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { CtaLink, HomeEmptyState, HomeSection, MutedChip } from "./home-shared";
import { SectionHeader } from "./section-header";
import { SectionContainer } from "@/components/sections/shared/section-primitives";

export function RecentReportsSection({
  reports,
  loadFailed = false,
}: {
  reports: PublicReport[];
  loadFailed?: boolean;
}) {

  return (
    <HomeSection tone="card">
      <SectionContainer>
        {/* Reusable Section Header */}
        <SectionHeader
          badgeIcon={FileText}
          badgeText="০৩ — প্রমাণ / সাম্প্রতিক প্রকাশনা"
          title="সর্বশেষ প্রকাশিত নথি।"
          description="রিভিউ শেষে প্রকাশিত শিবচরের সর্বশেষ নাগরিক নথি। প্রতিটিতে অভিযোগের ধরন ও যাচাইয়ের স্তর আলাদা করে দেখানো হয়েছে — প্রকাশ মানেই চূড়ান্ত আইনি সিদ্ধান্ত নয়।"
          action={{
            href: "/reports",
            label: "সকল প্রকাশিত নথি দেখুন",
          }}
          borderBottom
        />

        {/* Reports List */}
        {reports.length > 0 ? (
          <div className="divide-y divide-border">
            {reports.map((report) => {
              const statusMeta = REPORT_STATUS_META[report.status];
              const statusLabel = statusMeta?.label || report.status;
              const title = report.title || report.summary || "নাগরিক নথি";
              const reportArea = areaName(report.location?.area);
              const institutionName = report.institution?.nameBn || "সংশ্লিষ্ট দপ্তর";
              const formattedId = formatCaseId(report.publicId);
              const formattedDate = report.publishedAt || report.updatedAt
                ? formatBnDate(report.publishedAt || report.updatedAt)
                : "সম্প্রতি";

              return (
                <article
                  key={report.id}
                  className="group relative flex flex-col justify-between gap-3 py-5 transition-colors hover:bg-background/80 sm:flex-row sm:items-center sm:py-7 sm:px-3"
                >
                  {/* Left Column: ID & Core Details */}
                  <div className="flex flex-col gap-1.5 sm:gap-2 sm:max-w-2xl lg:max-w-3xl">
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge
                        variant="outline"
                        className="border-primary/20 bg-primary/10 px-2 py-0.5 text-[13px] tracking-wider text-primary sm:text-xs"
                      >
                        {formattedId}
                      </Badge>
                      <MutedChip className="px-2 text-foreground sm:text-[13px]">
                        {statusLabel}
                      </MutedChip>
                      <MutedChip className="px-2 sm:text-[13px]">
                        {REPORT_CATEGORY_META[report.category]?.label ??
                          "অন্যান্য"}
                      </MutedChip>
                      <MutedChip className="px-2 sm:text-[13px]">
                        যাচাই:{" "}
                        {VERIFICATION_LEVEL_META[report.verificationLevel]
                          ?.label ?? "অযাচাইকৃত"}
                      </MutedChip>
                      {(report.evidence?.length ?? 0) > 0 ? (
                        <span className="inline-flex items-center gap-1 text-xs text-muted-foreground sm:text-[13px]">
                          <Paperclip aria-hidden="true" className="size-3" />
                          প্রমাণ {toBnDigits(report.evidence.length)}টি
                        </span>
                      ) : null}
                      <div className="flex items-center gap-1 text-xs sm:text-[13px] text-muted-foreground">
                        <Calendar className="size-3" />
                        <span>{formattedDate}</span>
                      </div>
                    </div>

                    <Link
                      href={`/reports/${report.slug || report.id}`}
                      className="text-base font-bold text-foreground transition-colors group-hover:text-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring sm:text-xl"
                    >
                      {title}
                    </Link>

                    {/* Metadata tags */}
                    <div className="flex flex-wrap items-center gap-2 sm:gap-3 text-[13px] sm:text-xs text-muted-foreground">
                      <span className="inline-flex items-center gap-1 font-medium">
                        <Building2 className="size-3.5 text-foreground/70" />
                        {institutionName}
                      </span>
                      <span>·</span>
                      <span className="inline-flex items-center gap-1 font-medium">
                        <MapPin className="size-3.5 text-foreground/70" />
                        {reportArea}
                      </span>
                    </div>
                  </div>

                  {/* Right Column: View Case CTA */}
                  <div className="shrink-0 self-start sm:self-center">
                    <Button asChild variant="outline" size="sm" className="text-xs">
                      <Link href={`/reports/${report.slug || report.id}`}>
                        <span>নথি পড়ুন</span>
                        <ArrowUpRight className="size-3.5" />
                      </Link>
                    </Button>
                  </div>
                </article>
              );
            })}
          </div>
        ) : (
          <HomeEmptyState
            className="my-8"
            icon={ShieldAlert}
            role={loadFailed ? "alert" : undefined}
            title={
              loadFailed
                ? "নথি এখন লোড করা যাচ্ছে না"
                : "এখনো কোনো নথি প্রকাশিত হয়নি"
            }
            message={
              loadFailed
                ? "সার্ভারের সঙ্গে সংযোগ করা যায়নি। কিছুক্ষণ পরে আবার দেখুন।"
                : "আপনার অভিযোগ জমা দিয়ে শিবচরে প্রথম নাগরিক নথি তৈরি করতে পারেন।"
            }
          >
            <CtaLink href="/report/new" size="sm" className="mt-4 text-xs">
              অভিযোগ জানান
            </CtaLink>
          </HomeEmptyState>
        )}
      </SectionContainer>
    </HomeSection>
  );
}
