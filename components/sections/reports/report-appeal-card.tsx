import Link from "next/link";
import { Flag } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { formatCaseId } from "@/lib/format";
import type { PublicReport } from "@/services/_shared/types";

export function ReportAppealCard({ report }: { report: PublicReport }) {
  return (
    <Card className="border-2 border-foreground bg-muted/20 p-3 sm:p-4 shadow-hard-sm flex flex-col sm:flex-row sm:items-center justify-between gap-3">
      <div className="space-y-0.5">
        <div className="flex items-center gap-1.5 text-xs font-bold text-foreground">
          <Flag className="size-3.5 text-destructive shrink-0" />
          <span>নথিতে কোনো অসঙ্গতি বা আপত্তি আছে?</span>
        </div>
        <p className="text-[13px] text-muted-foreground leading-relaxed">
          কোনো ভুল তথ্য, প্রাইভেসির ঝুঁকি বা আইনি আপত্তি থাকলে আনুষ্ঠানিক নাগরিক আপিল দাখিল করতে পারেন।
        </p>
      </div>

      <Button
        asChild
        variant="outline"
        className="h-8 border-2 border-foreground bg-background text-xs font-bold text-foreground shadow-hard-sm hover:bg-destructive hover:text-destructive-foreground transition-all cursor-pointer gap-1.5 shrink-0"
      >
        <Link href={`/appeal?caseId=${encodeURIComponent(formatCaseId(report.publicId))}`}>
          <Flag className="size-3" />
          <span>আপিল বা আপত্তি দাখিল করুন</span>
        </Link>
      </Button>
    </Card>
  );
}
