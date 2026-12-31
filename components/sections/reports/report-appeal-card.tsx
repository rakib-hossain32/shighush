import Link from "next/link";
import { Flag } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { formatCaseId } from "@/lib/format";
import type { PublicReport } from "@/services/_shared/types";
import { MutedText } from "@/components/sections/shared/section-primitives";

export function ReportAppealCard({ report }: { report: PublicReport }) {
  return (
    <Card className="justify-between gap-3 bg-muted/20 px-4 py-4 min-[560px]:flex-row min-[560px]:items-center sm:px-5">
      <div className="space-y-0.5">
        <div className="flex items-center gap-1.5 text-sm font-bold text-foreground sm:text-base">
          <Flag className="size-3.5 text-destructive shrink-0" />
          <span>নথিতে কোনো অসঙ্গতি বা আপত্তি আছে?</span>
        </div>
        <MutedText>
          কোনো ভুল তথ্য, প্রাইভেসির ঝুঁকি বা আইনি আপত্তি থাকলে আনুষ্ঠানিক নাগরিক আপিল দাখিল করতে পারেন।
        </MutedText>
      </div>

      <Button
        asChild
        className="w-full shrink-0 hover:bg-destructive hover:text-destructive-foreground min-[560px]:w-auto"
        variant="outline"
      >
        <Link href={`/appeal?caseId=${encodeURIComponent(formatCaseId(report.publicId))}`}>
          <Flag aria-hidden="true" />
          <span>আপিল বা আপত্তি দাখিল করুন</span>
        </Link>
      </Button>
    </Card>
  );
}
