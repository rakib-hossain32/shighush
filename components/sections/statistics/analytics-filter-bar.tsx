import Link from "next/link";
import { CalendarRange } from "lucide-react";

import { cn } from "@/lib/utils";
import type { StatisticsPeriod } from "@/services/statistics/statistics.service";

const periods: Array<{ value: StatisticsPeriod; label: string }> = [
  { value: "today", label: "আজ" },
  { value: "7d", label: "গত ৭ দিন" },
  { value: "30d", label: "গত ৩০ দিন" },
  { value: "year", label: "চলতি বছর" },
];

export function AnalyticsFilterBar({
  period,
  generatedAtLabel,
}: {
  period: StatisticsPeriod;
  generatedAtLabel?: string;
}) {
  return (
    <div className="border-2 border-border bg-card p-4 shadow-hard sm:p-5">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <CalendarRange aria-hidden="true" className="size-4 text-primary" />
            <p className="font-heading text-sm font-bold text-foreground">
              পর্যবেক্ষণের সময়সীমা বেছে নিন
            </p>
          </div>
          <p className="text-xs text-muted-foreground">
            সব সংখ্যা শুধু প্রকাশিত রিপোর্ট থেকে হিসাব করা।
            {generatedAtLabel
              ? ` সর্বশেষ হিসাব: ${generatedAtLabel}।`
              : " সার্ভার থেকে হিসাব পাওয়া গেলে এখানে সময় দেখা যাবে।"}
          </p>
        </div>

        <nav aria-label="সময়সীমা" className="flex flex-wrap items-center gap-2">
          {periods.map(({ value, label }) => {
            const isActive = period === value;
            return (
              <Link
                aria-current={isActive ? "page" : undefined}
                className={cn(
                  "inline-flex items-center gap-1.5 border-2 px-3.5 py-1.5 text-xs font-bold transition-all",
                  isActive
                    ? "-translate-y-0.5 border-foreground bg-primary text-primary-foreground shadow-hard-sm"
                    : "border-border bg-background text-muted-foreground hover:border-foreground hover:text-foreground",
                )}
                href={`/statistics?period=${value}`}
                key={value}
              >
                <span>{label}</span>
              </Link>
            );
          })}
        </nav>
      </div>
    </div>
  );
}
