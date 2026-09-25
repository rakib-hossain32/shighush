"use client";

import Link from "next/link";
import { Sparkles } from "lucide-react";

import { cn } from "@/lib/utils";
import type { ReportFilterInput } from "@/lib/domain/schemas";

type Props = {
  filters: ReportFilterInput;
};

const PRESETS = [
  {
    label: "সব নথি",
    href: "/reports",
    isActive: (f: ReportFilterInput) =>
      f.category.length === 0 &&
      f.verificationLevel.length === 0 &&
      f.area.length === 0 &&
      !f.institution &&
      !f.search,
  },
  {
    label: "প্রমাণ সংযুক্ত",
    href: "/reports?verificationLevel=evidence_attached",
    isActive: (f: ReportFilterInput) =>
      f.verificationLevel.includes("evidence_attached"),
  },
  {
    label: "ঘুষ ও অতিরিক্ত অর্থ",
    href: "/reports?category=bribery",
    isActive: (f: ReportFilterInput) => f.category.includes("bribery"),
  },
  {
    label: "সেবা-বঞ্চনা",
    href: "/reports?category=service_denial",
    isActive: (f: ReportFilterInput) => f.category.includes("service_denial"),
  },
  {
    label: "পৌরসভা এলাকা",
    href: "/reports?area=shibchar-municipality",
    isActive: (f: ReportFilterInput) =>
      f.area.includes("shibchar-municipality"),
  },
];

export function ReportsQuickPills({ filters }: Props) {
  return (
    <div className="flex items-center gap-1 sm:gap-1.5 overflow-x-auto pb-0.5 text-xs scrollbar-none whitespace-nowrap">
      <span className="shrink-0 flex items-center gap-1 font-bold text-muted-foreground mr-0.5 text-[10px] sm:text-xs">
        <Sparkles className="size-3 text-primary shrink-0" />
        <span className="hidden min-[380px]:inline">ফিল্টার:</span>
      </span>

      {PRESETS.map((preset) => {
        const active = preset.isActive(filters);
        return (
          <Link
            key={preset.label}
            href={preset.href}
            className={cn(
              "shrink-0 rounded-none border-2 px-2.5 py-1 text-[11px] sm:text-xs font-bold transition-all",
              active
                ? "border-foreground bg-primary text-foreground shadow-[1.5px_1.5px_0_var(--foreground)]"
                : "border-foreground/30 bg-background text-muted-foreground hover:border-foreground hover:text-foreground hover:shadow-[1.5px_1.5px_0_var(--foreground)]"
            )}
          >
            {preset.label}
          </Link>
        );
      })}
    </div>
  );
}
