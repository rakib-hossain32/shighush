import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  BadgeCheck,
  CalendarDays,
  Coins,
  FileCheck2,
  FileQuestion,
  FileText,
  Plus,
  ShieldCheck,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { CardContent } from "@/components/ui/card";
import {
  MONEY_TYPE_META,
  REPORT_CATEGORY_META,
  REPORT_STATUS_META,
  VERIFICATION_LEVEL_META,
} from "@/lib/domain/enums";
import { areaName } from "@/lib/domain/geo";
import {
  formatBnCurrency,
  formatBnDate,
  formatBnDateWithPrecision,
  formatBnNumber,
  formatCaseId,
} from "@/lib/format";
import type { PublicReport } from "@/services/_shared/types";
import { DashedEmpty, MutedText, PanelFooter, PanelHeader, PanelHeading, PanelTitle, SectionCard } from "@/components/sections/shared/section-primitives";

export type InstitutionReportPagination = {
  page: number;
  totalPages: number;
  total: number;
  basePath: string;
};

export function InstitutionReportList({
  reports,
  pagination,
  totalReports,
  variant = "institution",
}: {
  reports: PublicReport[];
  /** Present only where the caller pages through the full report list. */
  pagination?: InstitutionReportPagination;
  totalReports?: number;
  /** Person detail reuses this list with person-appropriate copy. */
  variant?: "institution" | "person";
}) {
  const truncated =
    totalReports !== undefined && totalReports > reports.length;
  const pageWindow = pagination
    ? Array.from(
        { length: Math.min(3, pagination.totalPages) },
        (_, index) =>
          Math.max(
            1,
            Math.min(pagination.page - 1, pagination.totalPages - 2),
          ) + index,
      ).filter((value) => value <= pagination.totalPages)
    : [];
  const pageHref = (value: number) =>
    pagination
      ? `${pagination.basePath}?reportsPage=${value}#institution-reports`
      : "#";
  return (
    <SectionCard flush className="scroll-mt-24" id="institution-reports">
      <PanelHeader layout="row" density="row">
        <div>
          <div className="flex items-center gap-1.5 text-[13px] font-bold tracking-wider text-primary uppercase">
            <FileText className="size-3.5" />
            <span>নথিভুক্ত নাগরিক রিপোর্ট</span>
          </div>
          <PanelTitle size="lg" className="mt-1">
            {variant === "person"
              ? "এই রেকর্ডের সঙ্গে যুক্ত প্রকাশিত রিপোর্ট"
              : "সাম্প্রতিক প্রকাশিত অভিযোগ ও রেকর্ড"}
          </PanelTitle>
          {truncated && (
            <p className="mt-1 text-[13px] text-muted-foreground">
              মোট {formatBnNumber(totalReports)}টির মধ্যে সাম্প্রতিক{" "}
              {formatBnNumber(reports.length)}টি দেখানো হচ্ছে।
            </p>
          )}
        </div>

        <Badge className="shrink-0 text-[13px]" variant="outline">
          {formatBnNumber(totalReports ?? pagination?.total ?? reports.length)}
          টি নথি
        </Badge>
      </PanelHeader>

      <CardContent className="p-4 sm:p-6">
        {reports.length > 0 ? (
          <div className="space-y-4">
            {reports.map((report) => {
              const verification =
                VERIFICATION_LEVEL_META[report.verificationLevel] || {
                  label: "যাচাই প্রক্রিয়াধীন",
                  short: "অযাচাই",
                };
              const category =
                REPORT_CATEGORY_META[report.category] || {
                  label: "অন্যান্য",
                  short: "অন্যান্য",
                };
              const evidenceCount =
                report.publicEvidenceCount ?? report.evidence?.length ?? 0;
              const hasEvidence = evidenceCount > 0;
              const targetHref = `/reports/${report.slug || report.publicId || report.id}`;

              return (
                <SectionCard
                  flush
                  interactive
                  className="bg-background"
                  key={report.id}
                >
                  {/* Mini Dossier Header Strip */}
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b-2 border-foreground bg-muted/30 px-3.5 py-2.5 text-sm">
                    <div className="flex items-center gap-2 flex-wrap">
                      <Badge variant="outline" className="gap-1 text-[13px] font-black">
                        <FileText className="size-3 text-primary" />
                        <span>{formatCaseId(report.publicId)}</span>
                      </Badge>

                      <Badge className="text-[13px] whitespace-normal" variant="secondary">
                        {category.label}
                      </Badge>
                    </div>

                    <div className="flex items-center gap-2">
                      <Badge className="text-[13px] whitespace-normal" variant="outline">
                        {hasEvidence ? (
                          <BadgeCheck className="size-3 text-success mr-1" />
                        ) : (
                          <ShieldCheck className="size-3 text-muted-foreground mr-1" />
                        )}
                        <span>{verification.label}</span>
                      </Badge>

                      {report.publishedAt && (
                        <span className="inline-flex items-center gap-1.5 text-sm text-muted-foreground">
                          <CalendarDays className="size-3" />
                          <span>{formatBnDate(report.publishedAt)}</span>
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Body Content */}
                  <div className="space-y-2 p-4">
                    <Link
                      href={targetHref}
                      className="block group-hover:text-primary transition-colors"
                    >
                      <PanelHeading as="h4" className="leading-snug transition-colors hover:text-primary">
                        {report.title}
                      </PanelHeading>
                    </Link>

                    {report.summary && (
                      <MutedText className="line-clamp-2">
                        {report.summary}
                      </MutedText>
                    )}

                    {/* Metadata strip: Money / Evidence */}
                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 pt-2 text-sm text-muted-foreground">
                      <span className="inline-flex items-center gap-1 font-bold text-foreground">
                        {REPORT_STATUS_META[report.status]?.label ?? report.status}
                      </span>
                      {report.location?.area && (
                        <span>{areaName(report.location.area)}</span>
                      )}
                      {report.incidentDate?.from && (
                        <span>
                          ঘটনা:{" "}
                          {formatBnDateWithPrecision(
                            report.incidentDate.from,
                            report.incidentDate.precision,
                          )}
                        </span>
                      )}
                      {report.money?.amount !== undefined && (
                        <span className="inline-flex items-center gap-1 text-destructive font-bold">
                          <Coins className="size-3.5 text-destructive" />
                          <span>
                            {report.money.type
                              ? `${MONEY_TYPE_META[report.money.type].label}: `
                              : "উল্লিখিত: "}
                            {formatBnCurrency(report.money.amount)}
                          </span>
                        </span>
                      )}
                      {(report.responseCount ??
                        report.responses?.length ??
                        0) > 0 && (
                        <span className="font-bold text-foreground">
                          প্রতিষ্ঠানের জবাব আছে (
                          {formatBnNumber(
                            report.responseCount ??
                              report.responses?.length ??
                              0,
                          )}
                          টি)
                        </span>
                      )}

                      {hasEvidence && (
                        <span className="inline-flex items-center gap-1 text-success dark:text-success font-bold">
                          <FileCheck2 className="size-3.5" />
                          <span>
                            {formatBnNumber(evidenceCount)}টি প্রমাণ সংযুক্ত
                          </span>
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Footer Strip */}
                  <div className="flex flex-wrap items-center justify-between gap-2 border-t-2 border-foreground bg-muted/20 px-3.5 py-2 text-sm">
                    <span className="text-[13px] text-muted-foreground font-medium">
                      নাগরিক সংরক্ষিত নথি
                    </span>

                    <Link
                      href={targetHref}
                      className="inline-flex min-h-11 cursor-pointer items-center gap-1.5 font-bold text-foreground transition-colors hover:text-primary"
                    >
                      <span>সম্পূর্ণ নথি দেখুন</span>
                      <ArrowUpRight className="size-3.5" />
                    </Link>
                  </div>
                </SectionCard>
              );
            })}
          </div>
        ) : (
          /* Empty state */
          <DashedEmpty className="border-foreground bg-muted/20 p-8">
            <div className="mx-auto flex size-12 items-center justify-center border-2 border-foreground bg-background text-foreground">
              <FileQuestion className="size-6" />
            </div>
            <PanelHeading as="h4" className="mt-3">
              এখনো কোনো প্রকাশিত অভিযোগ নেই
            </PanelHeading>
            <MutedText className="mx-auto mt-1.5 max-w-sm">
              {variant === "person"
                ? "এই রেকর্ডের সঙ্গে যুক্ত কোনো প্রকাশিত রিপোর্ট এখনো তালিকায় আসেনি।"
                : "এই প্রতিষ্ঠানের বিরুদ্ধে আপনার জানা কোনো সুনির্দিষ্ট অনিয়ম থাকলে পরিচয় গোপন রেখে নাগরিক নথি হিসেবে দাখিল করতে পারেন।"}
            </MutedText>
            <div className="mt-5">
              <Button asChild>
                <Link href="/report/new">
                  <Plus aria-hidden="true" />
                  <span>নতুন অভিযোগ দাখিল করুন</span>
                </Link>
              </Button>
            </div>
          </DashedEmpty>
        )}
      </CardContent>

      {pagination && pagination.totalPages > 1 && (
        <nav
          aria-label="প্রতিষ্ঠানের রিপোর্টের পাতা"
          className="flex flex-wrap items-center justify-between gap-3 border-t-2 border-foreground px-4 py-3 sm:px-6"
        >
          <p className="text-sm text-muted-foreground">
            মোট {formatBnNumber(pagination.total)}টির মধ্যে পাতা{" "}
            {formatBnNumber(pagination.page)} /{" "}
            {formatBnNumber(pagination.totalPages)}
          </p>
          <div className="flex flex-wrap items-center gap-1.5">
            {pagination.page > 1 ? (
              <Button asChild className="min-w-11 px-3.5"
                size="sm" variant="outline">
                <Link href={pageHref(pagination.page - 1)} rel="prev">
                  আগের পাতা
                </Link>
              </Button>
            ) : (
              <Button disabled className="min-w-11 px-3.5"
                size="sm" variant="outline">
                আগের পাতা
              </Button>
            )}
            {pageWindow.map((value) => (
              <Button
                asChild
                key={value}
                className="min-w-11 px-3.5"
                size="sm"
                variant={value === pagination.page ? "default" : "outline"}
              >
                <Link
                  aria-current={value === pagination.page ? "page" : undefined}
                  href={pageHref(value)}
                >
                  {formatBnNumber(value)}
                </Link>
              </Button>
            ))}
            {pagination.page < pagination.totalPages ? (
              <Button asChild className="min-w-11 px-3.5"
                size="sm" variant="outline">
                <Link href={pageHref(pagination.page + 1)} rel="next">
                  পরের পাতা
                </Link>
              </Button>
            ) : (
              <Button disabled className="min-w-11 px-3.5"
                size="sm" variant="outline">
                পরের পাতা
              </Button>
            )}
          </div>
        </nav>
      )}

      {reports.length > 0 && (
        <PanelFooter className="flex-col gap-3 bg-muted/30 p-4 min-[560px]:flex-row min-[560px]:items-center min-[560px]:justify-between sm:px-6">
          <MutedText as="span">
            প্রতিটি অভিযোগ আলাদা নাগরিক পর্যবেক্ষণ ও যাচাইয়ের অধীন।
          </MutedText>
          <Button asChild className="w-full shrink-0 min-[560px]:w-auto" variant="outline">
            <Link href="/reports">
              <span>সকল নাগরিক নথি</span>
              <ArrowRight aria-hidden="true" />
            </Link>
          </Button>
        </PanelFooter>
      )}
    </SectionCard>
  );
}
