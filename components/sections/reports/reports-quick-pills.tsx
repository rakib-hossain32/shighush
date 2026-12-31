"use client";

import Link from "next/link";
import { Sparkles } from "lucide-react";

import { Button } from "@/components/ui/button";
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
    <div className="flex flex-wrap items-center gap-2">
      <span className="flex items-center gap-1.5 font-bold text-muted-foreground text-sm">
        <Sparkles aria-hidden="true" className="size-4 text-primary shrink-0" />
        <span className="hidden min-[380px]:inline">ফিল্টার:</span>
      </span>

      {PRESETS.map((preset) => {
        const active = preset.isActive(filters);
        return (
          <Button
            asChild
            className="px-3.5"
            key={preset.label}
            variant={active ? "default" : "outline"}
          >
            <Link
              aria-current={active ? "page" : undefined}
              href={preset.href}
            >
              {preset.label}
            </Link>
          </Button>
        );
      })}
    </div>
  );
}
