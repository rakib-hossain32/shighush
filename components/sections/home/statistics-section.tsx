"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  FileText,
  MapPinned,
  Building2,
  ShieldCheck,
} from "lucide-react";
import { formatBnPercent, toBnDigits } from "@/lib/format";
import type { Statistics } from "@/services/_shared/types";
import { DataError } from "@/components/data-state";
import { cn } from "@/lib/utils";
import { CardIconTile, HomeEmptyState, homeCardClassName } from "./home-shared";

// Animated counter component with smooth easing and Bengali numeral translation
function CountUp({
  end,
  start = 0,
  duration = 1800,
  prefix = "",
  suffix = "",
  padZero = false,
}: {
  end: number;
  start?: number;
  duration?: number;
  prefix?: string;
  suffix?: string;
  padZero?: boolean;
}) {
  // SSR/no-JS/crawler view must show the real value, never ০: start from
  // `end` and only replay the count-up as progressive enhancement.
  const [count, setCount] = useState(end);
  const ref = useRef<HTMLSpanElement>(null);
  const hasAnimated = useRef(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    // Check for reduced motion
    const prefersReducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (prefersReducedMotion) {
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && !hasAnimated.current) {
          hasAnimated.current = true;
          setCount(start);
          const startTime = performance.now();

          const animate = (now: number) => {
            const elapsed = now - startTime;
            const progress = Math.min(elapsed / duration, 1);
            // easeOutQuart
            const ease = 1 - Math.pow(1 - progress, 4);
            const current = Math.round(start + (end - start) * ease);
            setCount(current);

            if (progress < 1) {
              requestAnimationFrame(animate);
            } else {
              setCount(end);
            }
          };

          requestAnimationFrame(animate);
        }
      },
      { threshold: 0.25 },
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [end, start, duration]);

  const rawNumberStr = padZero && count < 10 ? `0${count}` : String(count);
  const bnNumber = toBnDigits(rawNumberStr);

  const realValue = `${prefix}${toBnDigits(
    padZero && end < 10 ? `0${end}` : String(end),
  )}${suffix}`;
  return (
    <span ref={ref} className="tabular-nums" aria-label={realValue}>
      <span aria-hidden="true">
        {prefix}
        {bnNumber}
        {suffix}
      </span>
    </span>
  );
}

type HomeStat = {
  target: number;
  suffix: string;
  label: string;
  category: string;
  description: string;
  icon: typeof FileText;
  accent: string;
  badge: string;
  padZero?: boolean;
};

function buildStats(statistics: Statistics): HomeStat[] {
  const { totals, byArea } = statistics;
  const evidenceRate =
    totals.reports > 0
      ? Math.round((totals.evidenceAttachedReports / totals.reports) * 100)
      : 0;
  return [
    {
      target: totals.reports,
      suffix: "টি",
      label: "গত ৩০ দিনে প্রকাশিত রিপোর্ট",
      category: "নাগরিক রিপোর্ট",
      description: "মডারেশন শেষে প্রকাশিত প্রতিবেদন — অপ্রকাশিত রিপোর্ট এই সংখ্যায় নেই",
      icon: FileText,
      accent: "border-primary/40 text-primary",
      badge: "প্রকাশিত মাত্র",
    },
    {
      target: byArea.length,
      suffix: "টি",
      label: "রিপোর্ট আছে এমন এলাকা",
      category: "ভৌগোলিক পরিধি",
      description: "শিবচরের যেসব ইউনিয়ন ও পৌর এলাকা থেকে প্রকাশিত রিপোর্ট এসেছে",
      icon: MapPinned,
      accent: "border-info/40 text-info dark:text-info",
      badge: "এলাকা কাভারেজ",
    },
    {
      target: totals.institutions,
      suffix: "টি",
      label: "রিপোর্টে উল্লিখিত প্রতিষ্ঠান",
      category: "জবাবদিহি সূচি",
      description: "প্রকাশিত রিপোর্ট আছে এমন সরকারি ও সেবামূলক প্রতিষ্ঠান",
      icon: Building2,
      accent: "border-warning/40 text-warning dark:text-warning",
      badge: "প্রতিষ্ঠান রেকর্ড",
    },
    {
      // A % on a handful of reports misleads: below 10, show the count
      // with its denominator instead of a rate.
      target:
        totals.reports >= 10 ? evidenceRate : totals.evidenceAttachedReports,
      suffix: totals.reports >= 10 ? "%" : "টি",
      label:
        totals.reports >= 10
          ? "প্রমাণ সংযুক্তির হার"
          : "প্রমাণ সংযুক্ত রিপোর্ট",
      category: "যাচাই সূচক",
      description:
        totals.reports > 0
          ? totals.reports >= 10
            ? `গত ৩০ দিনের প্রকাশিত রিপোর্টের ${formatBnPercent(totals.evidenceAttachedReports / totals.reports)}-এ প্রমাণ সংযুক্ত আছে`
            : `গত ৩০ দিনের ${toBnDigits(totals.reports)}টি প্রকাশিত রিপোর্টের মধ্যে ${toBnDigits(totals.evidenceAttachedReports)}টিতে প্রমাণ সংযুক্ত আছে`
          : "প্রকাশিত রিপোর্ট জমা হলে এই হিসাব দেখানো হবে",
      icon: ShieldCheck,
      accent: "border-success/40 text-success dark:text-success",
      badge: "প্রমাণভিত্তিক",
    },
  ];
}

/** Counter strip (গত ৩০ দিন) — inside the merged data explorer (০৬). */
export function StatisticsCounters({
  statistics,
}: {
  statistics: Statistics | null;
}) {
  const statsData = statistics ? buildStats(statistics) : [];
  return (
    <>
        {statistics === null ? (
          <div className="mt-8 sm:mt-10">
            <DataError
              title="পরিসংখ্যান এখন লোড করা যাচ্ছে না"
              message="সার্ভারের সঙ্গে সংযোগ করা যায়নি, তাই কোনো সংখ্যা দেখানো হচ্ছে না। অনুমানভিত্তিক সংখ্যা প্রকাশ করা হয় না।"
            />
          </div>
        ) : (
        <div className="mt-8 sm:mt-10 grid grid-cols-2 gap-2.5 sm:gap-4 md:grid-cols-4 lg:gap-6">
          {statsData.map((stat, index) => {
            const Icon = stat.icon;

            return (
              <div
                key={stat.label}
                className={cn(
                  homeCardClassName,
                  "bg-background p-3.5 hover:border-foreground/60 sm:p-4.5 md:p-5 lg:p-6",
                )}
              >
                {/* Top Accent Strip */}
                <div className="absolute inset-x-0 top-0 h-1 bg-border transition-colors group-hover:bg-primary" />

                <div>
                  {/* Card Header: Icon & Category Badge */}
                  <div className="flex items-center justify-between gap-1.5">
                    <CardIconTile
                      icon={Icon}
                      className={cn(
                        "size-8 bg-muted/50 min-[400px]:size-8 sm:size-9 md:size-10",
                        stat.accent,
                      )}
                      iconClassName="size-4 min-[400px]:size-4 sm:size-4.5 md:size-5"
                    />
                    <span className=" text-xs font-bold uppercase tracking-wider text-muted-foreground sm:text-xs">
                      {toBnDigits(`0${index + 1}`)}
                    </span>
                  </div>

                  {/* Big Animated Counter */}
                  <div className="mt-3.5 flex items-baseline gap-0.5 text-2xl font-extrabold tracking-tight text-foreground min-[380px]:text-3xl sm:mt-5 sm:text-4xl lg:text-5xl">
                    <CountUp
                      end={stat.target}
                      suffix={stat.suffix}
                      padZero={stat.padZero}
                    />
                  </div>

                  {/* Title & Category */}
                  <div className="mt-1.5 sm:mt-2">
                    <p className="text-xs font-bold leading-snug text-foreground sm:text-sm md:text-base">
                      {stat.label}
                    </p>
                    <span className="mt-0.5 inline-block text-xs font-semibold text-primary sm:text-[13px]">
                      {stat.badge}
                    </span>
                  </div>

                  {/* Description */}
                  <p className="mt-1.5 line-clamp-2 text-xs leading-normal text-muted-foreground sm:mt-2.5 sm:text-xs sm:leading-relaxed md:line-clamp-none">
                    {stat.description}
                  </p>
                </div>

                {/* Bottom Card Footer */}
                <div className="mt-3.5 border-t border-border/70 pt-2 text-xs font-medium text-muted-foreground sm:mt-5 sm:pt-3 sm:text-[13px]">
                  <span className="opacity-70">ক্যাটাগরি:</span> {stat.category}
                </div>
              </div>
            );
          })}
        </div>

        )}
        {statistics !== null && statistics.totals.reports === 0 ? (
          <HomeEmptyState
            className="mt-6 p-4"
            message="এখনো কোনো রিপোর্ট প্রকাশিত হয়নি — প্রকাশিত রিপোর্ট জমা হলেই সংখ্যাগুলো হালনাগাদ হবে।"
          />
        ) : null}
    </>
  );
}
