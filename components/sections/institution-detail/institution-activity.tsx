import { CalendarClock, CheckCircle2, FileText } from "lucide-react";
import Link from "next/link";

import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { formatBnDate, formatCaseId } from "@/lib/format";
import {
  REPORT_STATUS_META,
  VERIFICATION_LEVEL_META,
} from "@/lib/domain/enums";
import type { PublicReport } from "@/services/_shared/types";

export function InstitutionActivity({
  reports,
}: {
  reports: PublicReport[];
}) {
  const items = reports
    .map((report) => ({
      id: report.id,
      slug: report.slug || report.publicId || report.id,
      at: report.updatedAt || report.publishedAt,
      title: report.title,
      caseId: formatCaseId(report.publicId),
      verificationLevel: report.verificationLevel,
      status: report.status,
    }))
    .sort((a, b) => new Date(b.at).getTime() - new Date(a.at).getTime())
    .slice(0, 6);

  return (
    <Card className="border-2 border-foreground bg-card p-0 shadow-hard ring-0">
      <CardHeader className="flex flex-row items-center justify-between gap-3 border-b-2 border-foreground bg-muted/40 p-4 sm:px-6 sm:py-3.5">
        <div>
          <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-primary">
            <CalendarClock className="size-3.5" />
            <span>কার্যক্রমের সময়রেখা</span>
          </div>
          <CardTitle className="mt-1 font-heading text-lg sm:text-xl font-black text-foreground">
            সাম্প্রতিক নথি ও অডিট অ্যাক্টিভিটি
          </CardTitle>
        </div>

        <Badge
          variant="outline"
          className="border-2 border-foreground bg-background px-2.5 py-1 text-xs font-black text-foreground shadow-hard-sm"
        >
          <span>সর্বশেষ আপডেট</span>
        </Badge>
      </CardHeader>

      <CardContent className="p-4 sm:p-6">
        {items.length > 0 ? (
          <div className="relative border-l-2 border-foreground pl-4 sm:pl-6 space-y-4 my-1">
            {items.map((item) => (
              <div key={item.id} className="relative group">
                {/* Square Timeline Node */}
                <div className="absolute -left-[23px] sm:-left-[31px] top-1 size-3.5 border-2 border-foreground bg-primary group-hover:scale-125 transition-transform" />

                <div className="border border-border bg-background p-3 hover:border-foreground transition-colors">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <span className="inline-flex items-center gap-1 font-bold text-foreground">
                      <FileText className="size-3 text-primary" />
                      <span>{item.caseId}</span>
                    </span>
                    <span className="text-muted-foreground text-[13px]">
                      {formatBnDate(item.at)}
                    </span>
                  </div>

                  <Link
                    href={`/reports/${item.slug}`}
                    className="mt-1.5 block text-xs sm:text-sm font-bold text-foreground hover:text-primary transition-colors line-clamp-1"
                  >
                    {item.title}
                  </Link>

                  <div className="mt-2 flex items-center gap-1.5 text-[13px] text-muted-foreground">
                    <CheckCircle2 className="size-3 text-success" />
                    <span>{REPORT_STATUS_META[item.status]?.label ?? "প্রকাশিত"} · যাচাই স্তর: {VERIFICATION_LEVEL_META[item.verificationLevel]?.label ?? "অযাচাইকৃত"}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="border border-dashed border-border p-5 text-center text-xs text-muted-foreground">
            এখনো কোনো প্রকাশিত নথি কার্যক্রম পাওয়া যায়নি।
          </div>
        )}
      </CardContent>
    </Card>
  );
}
