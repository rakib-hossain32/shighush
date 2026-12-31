import Link from "next/link";
import { CalendarRange } from "lucide-react";

import { Button } from "@/components/ui/button";
import type { StatisticsPeriod } from "@/services/statistics/statistics.service";
import { RowTitle, SectionCard } from "@/components/sections/shared/section-primitives";

const periods: Array<{ value: StatisticsPeriod; label: string }> = [
  { value: "today", label: "আজ" },
  { value: "7d", label: "গত ৭ দিন" },
  { value: "30d", label: "গত ৩০ দিন" },
  { value: "90d", label: "গত ৯০ দিন" },
  { value: "year", label: "গত ১ বছর" },
];

export function AnalyticsFilterBar({
  period,
  generatedAtLabel,
}: {
  period: StatisticsPeriod;
  generatedAtLabel?: string;
}) {
  return (
    <SectionCard className="px-4 sm:px-5 sm:py-5">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <CalendarRange aria-hidden="true" className="size-4 text-primary" />
            <RowTitle as="p">
              পর্যবেক্ষণের সময়সীমা বেছে নিন
            </RowTitle>
          </div>
          <p className="text-xs text-muted-foreground">
            সব সংখ্যা শুধু প্রকাশিত রিপোর্ট থেকে হিসাব করা।
            {generatedAtLabel
              ? ` সর্বশেষ হিসাব: ${generatedAtLabel}।`
              : " সার্ভার থেকে হিসাব পাওয়া গেলে এখানে সময় দেখা যাবে।"}
          </p>
        </div>

        <nav aria-label="সময়সীমা" className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap sm:items-center">
          {periods.map(({ value, label }) => {
            const isActive = period === value;
            return (
              <Button
                asChild
                key={value}
                className="w-full sm:w-auto"
                size="sm"
                variant={isActive ? "default" : "outline"}
              >
                <Link
                  aria-current={isActive ? "page" : undefined}
                  href={`/statistics?period=${value}`}
                >
                  {label}
                </Link>
              </Button>
            );
          })}
        </nav>
      </div>
    </SectionCard>
  );
}
