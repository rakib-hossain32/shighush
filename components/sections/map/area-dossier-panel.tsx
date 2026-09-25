import Link from "next/link";
import {
  ArrowRight,
  Building2,
  CheckCircle2,
  FileSpreadsheet,
  FileText,
  MapPin,
  Plus,
  ShieldCheck,
  TrendingUp,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  formatBnCurrency,
  formatBnDate,
  formatBnNumber,
  formatCaseId,
  toBnDigits,
} from "@/lib/format";
import type { AreaStats } from "@/services/map/map.service";

interface AreaDossierPanelProps {
  area: AreaStats | null;
}

export function AreaDossierPanel({ area }: AreaDossierPanelProps) {
  if (!area) {
    return (
      <Card className="rounded-none border-2 border-foreground bg-card p-6 text-center space-y-3 shadow-[3px_3px_0_var(--foreground)] h-full flex flex-col justify-center items-center">
        <div className="grid size-12 place-items-center border-2 border-foreground bg-primary/20 text-primary">
          <MapPin className="size-6" />
        </div>
        <CardTitle className="font-heading text-lg font-black text-foreground">
          এলাকা নির্বাচন করুন
        </CardTitle>
        <CardDescription className="text-xs text-muted-foreground max-w-xs">
          ম্যাপের যেকোনো নোড বা তালিকা থেকে একটি ইউনিয়ন অথবা পৌরসভা নির্বাচন করে তার বিস্তারিত ডসিয়ার ও পরিসংখ্যান দেখুন।
        </CardDescription>
      </Card>
    );
  }

  const hasReports = area.reportCount > 0;

  return (
    <Card className="rounded-none border-2 border-foreground bg-card shadow-[3px_3px_0_var(--foreground)] h-full flex flex-col justify-between">
      <div>
        {/* Dossier Header */}
        <CardHeader className="border-b-2 border-foreground bg-primary/15 p-4 sm:p-5 rounded-none">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <Badge className="rounded-none border border-foreground bg-background text-foreground text-[10px] font-bold">
                  {area.type}
                </Badge>
                <span className="text-xs text-muted-foreground font-mono">
                  slug: {area.slug}
                </span>
              </div>
              <CardTitle className="font-heading text-xl font-black text-foreground">
                {area.nameBn}
              </CardTitle>
            </div>

            <div className="text-right">
              <span className="text-2xl font-black text-foreground font-mono">
                {toBnDigits(area.reportCount)}
              </span>
              <span className="text-xs text-muted-foreground block font-bold">
                মোট নথিভুক্ত
              </span>
            </div>
          </div>
        </CardHeader>

        {/* Content Body */}
        <CardContent className="p-4 sm:p-5 space-y-4 text-xs">
          {/* Territory Context Brief */}
          <p className="text-muted-foreground leading-relaxed bg-muted/20 p-2.5 border-l-2 border-primary text-[11px] sm:text-xs">
            {area.summary}
          </p>

          {/* 3 Metric Ledger Cells */}
          <div className="grid grid-cols-3 gap-2 text-center">
            <div className="border border-border bg-background p-2">
              <span className="text-[10px] text-muted-foreground block font-bold">
                যাচাইকৃত হার
              </span>
              <span className="text-sm font-black text-foreground">
                {toBnDigits(area.verifiedRate)}%
              </span>
            </div>
            <div className="border border-border bg-background p-2">
              <span className="text-[10px] text-muted-foreground block font-bold">
                আর্থিক স্কেল
              </span>
              <span className="text-sm font-black text-foreground">
                {area.totalMoney > 0 ? formatBnCurrency(area.totalMoney) : "—"}
              </span>
            </div>
            <div className="border border-border bg-background p-2">
              <span className="text-[10px] text-muted-foreground block font-bold">
                প্রমাণযুক্ত
              </span>
              <span className="text-sm font-black text-foreground">
                {toBnDigits(area.verifiedCount)}টি
              </span>
            </div>
          </div>

          {/* Top Categories Breakdown */}
          {hasReports && area.topCategories.length > 0 && (
            <div className="space-y-2 pt-2 border-t border-border">
              <span className="font-bold text-foreground block text-[11px]">
                শীর্ষ অভিযোগ খাতসমূহ:
              </span>
              <div className="space-y-1.5">
                {area.topCategories.map((cat, i) => {
                  const percent = Math.round((cat.count / area.reportCount) * 100);
                  return (
                    <div key={i} className="space-y-0.5">
                      <div className="flex items-center justify-between text-[11px]">
                        <span className="text-foreground/90 font-medium truncate max-w-[180px]">
                          {cat.nameBn}
                        </span>
                        <span className="font-bold font-mono text-muted-foreground">
                          {toBnDigits(cat.count)}টি ({toBnDigits(percent)}%)
                        </span>
                      </div>
                      <div className="w-full h-1.5 bg-muted border border-border/60 overflow-hidden">
                        <div
                          className="h-full bg-primary"
                          style={{ width: `${percent}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Recent Reports in this area */}
          {hasReports && area.recentReports.length > 0 && (
            <div className="space-y-2 pt-2 border-t border-border">
              <span className="font-bold text-foreground block text-[11px]">
                সাম্প্রতিক নথিভুক্ত অভিযোগ:
              </span>
              <div className="space-y-1.5">
                {area.recentReports.map((report) => (
                  <Link
                    key={report.id}
                    href={`/reports/${report.slug}`}
                    className="flex items-center justify-between gap-2 p-2 border border-border bg-background hover:bg-muted/40 transition-colors group"
                  >
                    <div className="truncate space-y-0.5">
                      <span className="text-[10px] font-bold text-primary block font-mono">
                        {formatCaseId(report.publicId)}
                      </span>
                      <p className="text-[11px] font-bold text-foreground truncate group-hover:text-primary transition-colors">
                        {report.title}
                      </p>
                    </div>
                    <ArrowRight className="size-3 text-muted-foreground group-hover:text-foreground shrink-0 group-hover:translate-x-0.5 transition-transform" />
                  </Link>
                ))}
              </div>
            </div>
          )}

          {/* Empty state for 0 reports */}
          {!hasReports && (
            <div className="border border-dashed border-border p-4 text-center space-y-2 bg-muted/10">
              <p className="text-[11px] text-muted-foreground">
                এই অঞ্চলে এখনও কোনো প্রকাশ্য অভিযোগ নথিভুক্ত হয়নি।
              </p>
              <Button
                asChild
                size="sm"
                className="rounded-none border-2 border-foreground bg-primary text-foreground text-xs font-bold shadow-[1.5px_1.5px_0_var(--foreground)] hover:translate-x-0.5 hover:translate-y-0.5 hover:shadow-none transition-all"
              >
                <Link href={`/report/new?area=${area.slug}`}>
                  <Plus className="size-3 mr-1" />
                  <span>এই এলাকায় অভিযোগ দাখিল করুন</span>
                </Link>
              </Button>
            </div>
          )}
        </CardContent>
      </div>

      {/* Footer CTA Strip */}
      {hasReports && (
        <div className="p-4 border-t-2 border-foreground bg-muted/30">
          <Button
            asChild
            className="w-full h-10 rounded-none border-2 border-foreground bg-primary font-bold text-foreground shadow-[2px_2px_0_var(--foreground)] hover:translate-x-0.5 hover:translate-y-0.5 hover:shadow-none transition-all cursor-pointer gap-2 text-xs"
          >
            <Link href={`/reports?area=${area.slug}`}>
              <span>{area.nameBn}-র সব ({toBnDigits(area.reportCount)}) অভিযোগ দেখুন</span>
              <ArrowRight className="size-3.5" />
            </Link>
          </Button>
        </div>
      )}
    </Card>
  );
}
