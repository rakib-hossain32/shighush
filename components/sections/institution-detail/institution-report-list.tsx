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
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  REPORT_CATEGORY_META,
  VERIFICATION_LEVEL_META,
} from "@/lib/domain/enums";
import {
  formatBnCurrency,
  formatBnDate,
  formatBnNumber,
  formatCaseId,
} from "@/lib/format";
import type { PublicReport } from "@/services/_shared/types";

export function InstitutionReportList({
  reports,
}: {
  reports: PublicReport[];
}) {
  return (
    <Card className="rounded-none border-2 border-foreground bg-card p-0 shadow-[3px_3px_0_var(--foreground)] ring-0">
      <CardHeader className="flex flex-row items-center justify-between gap-3 border-b-2 border-foreground bg-muted/40 p-4 sm:px-6 sm:py-3.5">
        <div>
          <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-primary">
            <FileText className="size-3.5" />
            <span>নথিভুক্ত নাগরিক রিপোর্ট</span>
          </div>
          <CardTitle className="mt-1 font-heading text-lg sm:text-xl font-black text-foreground">
            সাম্প্রতিক প্রকাশিত অভিযোগ ও রেকর্ড
          </CardTitle>
        </div>

        <Badge
          variant="outline"
          className="rounded-none border-2 border-foreground bg-background px-2.5 py-1 text-xs font-black text-foreground shadow-[1px_1px_0_var(--foreground)]"
        >
          <span>{formatBnNumber(reports.length)}টি নথি</span>
        </Badge>
      </CardHeader>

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
              const hasEvidence = Boolean(
                report.evidence && report.evidence.length > 0,
              );
              const targetHref = `/reports/${report.slug || report.publicId || report.id}`;

              return (
                <Card
                  key={report.id}
                  className="rounded-none border-2 border-border bg-background p-0 shadow-[2px_2px_0_var(--foreground)] transition-all hover:border-foreground hover:shadow-[3px_3px_0_var(--foreground)]"
                >
                  {/* Mini Dossier Header Strip */}
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border bg-muted/30 px-3 py-2 text-xs">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="inline-flex items-center gap-1 border border-foreground bg-background px-1.5 py-0.5 text-[10px] font-black text-foreground">
                        <FileText className="size-3 text-primary" />
                        <span>{formatCaseId(report.publicId)}</span>
                      </span>

                      <Badge
                        variant="secondary"
                        className="rounded-none border border-border px-1.5 py-0.5 text-[10px] font-bold text-foreground"
                      >
                        {category.label}
                      </Badge>
                    </div>

                    <div className="flex items-center gap-2">
                      <Badge
                        variant="outline"
                        className="rounded-none border border-border px-1.5 py-0.5 text-[10px] font-bold text-muted-foreground"
                      >
                        {hasEvidence ? (
                          <BadgeCheck className="size-3 text-emerald-600 mr-1" />
                        ) : (
                          <ShieldCheck className="size-3 text-muted-foreground mr-1" />
                        )}
                        <span>{verification.label}</span>
                      </Badge>

                      {report.publishedAt && (
                        <span className="hidden sm:inline-flex items-center gap-1 text-[10px] text-muted-foreground">
                          <CalendarDays className="size-3" />
                          <span>{formatBnDate(report.publishedAt)}</span>
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Body Content */}
                  <div className="p-3.5 sm:p-4 space-y-2">
                    <Link
                      href={targetHref}
                      className="block group-hover:text-primary transition-colors"
                    >
                      <h4 className="font-heading text-sm sm:text-base font-bold text-foreground hover:text-primary leading-snug transition-colors">
                        {report.title}
                      </h4>
                    </Link>

                    {report.summary && (
                      <p className="text-xs sm:text-sm leading-relaxed text-muted-foreground line-clamp-2">
                        {report.summary}
                      </p>
                    )}

                    {/* Metadata strip: Money / Evidence */}
                    <div className="flex flex-wrap items-center gap-3 pt-2 text-xs text-muted-foreground">
                      {report.money?.amount !== undefined && (
                        <span className="inline-flex items-center gap-1 text-destructive font-bold">
                          <Coins className="size-3.5 text-destructive" />
                          <span>
                            {report.money.type === "paid" ? "পরিশোধিত: " : "দাবিকৃত: "}
                            {formatBnCurrency(report.money.amount)}
                          </span>
                        </span>
                      )}

                      {hasEvidence && (
                        <span className="inline-flex items-center gap-1 text-emerald-700 dark:text-emerald-400 font-bold">
                          <FileCheck2 className="size-3.5" />
                          <span>
                            {formatBnNumber(report.evidence?.length ?? 0)}টি প্রমাণ সংযুক্ত
                          </span>
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Footer Strip */}
                  <div className="flex items-center justify-between border-t border-border bg-muted/20 px-3 py-2 text-xs">
                    <span className="text-[11px] text-muted-foreground font-medium">
                      নাগরিক সংরক্ষিত নথি
                    </span>

                    <Link
                      href={targetHref}
                      className="inline-flex items-center gap-1 font-bold text-foreground hover:text-primary transition-colors cursor-pointer"
                    >
                      <span>সম্পূর্ণ নথি দেখুন</span>
                      <ArrowUpRight className="size-3.5" />
                    </Link>
                  </div>
                </Card>
              );
            })}
          </div>
        ) : (
          /* Empty state */
          <div className="border-2 border-dashed border-foreground bg-muted/20 p-8 text-center">
            <div className="mx-auto flex size-12 items-center justify-center border-2 border-foreground bg-background text-foreground">
              <FileQuestion className="size-6" />
            </div>
            <h4 className="mt-3 font-heading text-base font-bold text-foreground">
              এখনো কোনো প্রকাশিত অভিযোগ নেই
            </h4>
            <p className="mt-1 max-w-sm mx-auto text-xs leading-relaxed text-muted-foreground">
              এই প্রতিষ্ঠানের বিরুদ্ধে আপনার জানা কোনো সুনির্দিষ্ট অনিয়ম থাকলে পরিচয় গোপন
              রেখে নাগরিক নথি হিসেবে দাখিল করতে পারেন।
            </p>
            <div className="mt-5">
              <Button
                asChild
                className="rounded-none border-2 border-foreground bg-primary px-4 py-2 text-xs font-bold text-foreground shadow-[2px_2px_0_var(--foreground)] hover:translate-x-0.5 hover:translate-y-0.5 hover:shadow-none transition-all cursor-pointer"
              >
                <Link href="/report/new">
                  <Plus className="size-3.5 mr-1" />
                  <span>নতুন অভিযোগ দাখিল করুন</span>
                </Link>
              </Button>
            </div>
          </div>
        )}
      </CardContent>

      {reports.length > 0 && (
        <CardFooter className="flex items-center justify-between border-t-2 border-foreground bg-muted/30 p-3 sm:px-6 rounded-none">
          <span className="text-xs text-muted-foreground">
            প্রতিটি অভিযোগ আলাদা নাগরিক পর্যবেক্ষণ ও যাচাইয়ের অধীন।
          </span>
          <Button
            asChild
            variant="outline"
            size="sm"
            className="rounded-none border-2 border-foreground bg-background text-xs font-bold text-foreground shadow-[1.5px_1.5px_0_var(--foreground)]"
          >
            <Link href="/reports">
              <span>সকল নাগরিক নথি</span>
              <ArrowRight className="size-3.5 ml-1" />
            </Link>
          </Button>
        </CardFooter>
      )}
    </Card>
  );
}
