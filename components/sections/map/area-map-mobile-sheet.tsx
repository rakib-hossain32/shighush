"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowRight, MapPin, Plus, X } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import {
  formatBnCurrency,
  formatCaseId,
  toBnDigits,
} from "@/lib/format";
import type { AreaStats } from "@/services/map/map.service";

interface AreaMapMobileSheetProps {
  area: AreaStats | null;
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
}

export function AreaMapMobileSheet({
  area,
  isOpen,
  onOpenChange,
}: AreaMapMobileSheetProps) {
  if (!area) return null;

  const hasReports = area.reportCount > 0;

  return (
    <Sheet open={isOpen} onOpenChange={onOpenChange}>
      <SheetContent
        side="bottom"
        className="rounded-t-none border-t-2 border-foreground bg-card p-4 sm:p-5 max-h-[85vh] overflow-y-auto shadow-[0_-4px_0_var(--foreground)]"
      >
        <SheetHeader className="border-b border-border pb-3 text-left">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Badge className="rounded-none border border-foreground bg-primary text-foreground text-[10px] font-bold">
                {area.type}
              </Badge>
              <SheetTitle className="font-heading text-lg font-black text-foreground">
                {area.nameBn}
              </SheetTitle>
            </div>
            <div className="text-right">
              <span className="font-mono font-black text-lg text-foreground">
                {toBnDigits(area.reportCount)}
              </span>
              <span className="text-[10px] text-muted-foreground block font-bold">
                টি অভিযোগ
              </span>
            </div>
          </div>
        </SheetHeader>

        <div className="space-y-4 py-2 text-xs">
          <p className="text-muted-foreground bg-muted/20 p-2.5 border-l-2 border-primary text-xs leading-relaxed">
            {area.summary}
          </p>

          {/* Quick Metrics Grid */}
          <div className="grid grid-cols-3 gap-2 text-center">
            <div className="border border-border bg-background p-2">
              <span className="text-[10px] text-muted-foreground block">
                যাচাইকৃত হার
              </span>
              <span className="text-sm font-bold text-foreground">
                {toBnDigits(area.verifiedRate)}%
              </span>
            </div>
            <div className="border border-border bg-background p-2">
              <span className="text-[10px] text-muted-foreground block">
                আর্থিক স্কেল
              </span>
              <span className="text-sm font-bold text-foreground">
                {area.totalMoney > 0 ? formatBnCurrency(area.totalMoney) : "—"}
              </span>
            </div>
            <div className="border border-border bg-background p-2">
              <span className="text-[10px] text-muted-foreground block">
                প্রমাণযুক্ত
              </span>
              <span className="text-sm font-bold text-foreground">
                {toBnDigits(area.verifiedCount)}টি
              </span>
            </div>
          </div>

          {/* Top Categories */}
          {hasReports && area.topCategories.length > 0 && (
            <div className="space-y-1.5 pt-1">
              <span className="font-bold text-foreground block text-[11px]">
                শীর্ষ অভিযোগ খাত:
              </span>
              <div className="space-y-1">
                {area.topCategories.map((cat, i) => (
                  <div
                    key={i}
                    className="flex items-center justify-between p-1.5 bg-muted/25 border border-border text-[11px]"
                  >
                    <span className="text-foreground font-medium">{cat.nameBn}</span>
                    <span className="font-bold font-mono text-muted-foreground">
                      {toBnDigits(cat.count)}টি
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Recent Reports */}
          {hasReports && area.recentReports.length > 0 && (
            <div className="space-y-1.5 pt-1">
              <span className="font-bold text-foreground block text-[11px]">
                সাম্প্রতিক নথি:
              </span>
              <div className="space-y-1">
                {area.recentReports.map((report) => (
                  <Link
                    key={report.id}
                    href={`/reports/${report.slug}`}
                    className="flex items-center justify-between p-2 border border-border bg-background hover:bg-muted/40 transition-colors"
                  >
                    <span className="text-[11px] font-bold text-foreground truncate">
                      {report.title}
                    </span>
                    <ArrowRight className="size-3 text-muted-foreground shrink-0 ml-2" />
                  </Link>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Action Button */}
        <div className="pt-2">
          {hasReports ? (
            <Button
              asChild
              className="w-full h-10 rounded-none border-2 border-foreground bg-primary font-bold text-foreground shadow-[2px_2px_0_var(--foreground)] hover:translate-x-0.5 hover:translate-y-0.5 hover:shadow-none transition-all cursor-pointer gap-1.5 text-xs"
            >
              <Link href={`/reports?area=${area.slug}`}>
                <span>{area.nameBn}-র সব ({toBnDigits(area.reportCount)}) অভিযোগ দেখুন</span>
                <ArrowRight className="size-3.5" />
              </Link>
            </Button>
          ) : (
            <Button
              asChild
              className="w-full h-10 rounded-none border-2 border-foreground bg-primary font-bold text-foreground shadow-[2px_2px_0_var(--foreground)] hover:translate-x-0.5 hover:translate-y-0.5 hover:shadow-none transition-all cursor-pointer gap-1.5 text-xs"
            >
              <Link href={`/report/new?area=${area.slug}`}>
                <Plus className="size-3.5" />
                <span>এই এলাকায় নতুন অভিযোগ দাখিল করুন</span>
              </Link>
            </Button>
          )}
        </div>
      </SheetContent>
    </Sheet>
  );
}
