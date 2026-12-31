"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  FileText,
  MapPinned,
  Building2,
  ShieldCheck,
  ArrowUpRight,
  Sparkles,
} from "lucide-react";
import { formatBnPercent, toBnDigits } from "@/lib/format";
import type { Statistics } from "@/services/_shared/types";
import { cn } from "@/lib/utils";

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
  const [count, setCount] = useState(start);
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
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setCount(end);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && !hasAnimated.current) {
          hasAnimated.current = true;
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

  return (
    <span ref={ref} className="tabular-nums">
      {prefix}
      {bnNumber}
      {suffix}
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
      label: "প্রকাশিত নাগরিক রিপোর্ট",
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
      target: evidenceRate,
      suffix: "%",
      label: "প্রমাণ সংযুক্তির হার",
      category: "যাচাই সূচক",
      description:
        totals.reports > 0
          ? `প্রকাশিত রিপোর্টের ${formatBnPercent(totals.evidenceAttachedReports / totals.reports)}-এ প্রমাণ সংযুক্ত আছে`
          : "প্রকাশিত রিপোর্ট জমা হলে এই হার হিসাব করা হবে",
      icon: ShieldCheck,
      accent: "border-success/40 text-success dark:text-success",
      badge: "প্রমাণভিত্তিক",
    },
  ];
}

export function StatisticsSection({
  statistics,
}: {
  statistics: Statistics | null;
}) {
  const statsData = statistics ? buildStats(statistics) : [];
  return (
    <section
      id="statistics"
      className="relative border-b-2 border-border bg-card/60 py-14 sm:py-20 lg:py-24"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 border border-primary/30 bg-primary/10 px-3 py-1 text-xs font-bold tracking-wider text-primary">
              <Sparkles className="size-3.5" />
              <span>০২ — শিবচরের নাগরিক ডেটা ড্যাশবোর্ড</span>
            </div>
            <h2 className="mt-4 text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl lg:text-5xl">
              সংখ্যায় তুলে ধরা বাস্তব চিত্র।
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-muted-foreground sm:text-base">
              শিবচরের বিভিন্ন ইউনিয়ন থেকে জমা হওয়া নাগরিক অভিযোগ, সেবা ভোগান্তি ও
              দাপ্তরিক অনিয়মের তথ্যভিত্তিক পরিসংখ্যান।
            </p>
          </div>

          <div className="shrink-0">
            <Link
              href="/statistics"
              className="inline-flex items-center gap-2 border border-border bg-background px-4 py-2.5 text-sm font-semibold text-foreground transition-all hover:border-primary hover:bg-muted hover:text-primary shadow-xs cursor-pointer"
            >
              <span>পূর্ণাঙ্গ তুলনামূলক বিশ্লেষণ</span>
              <ArrowUpRight className="size-4" />
            </Link>
          </div>
        </div>

        {statistics === null ? (
          <div
            className="mt-8 border-2 border-destructive/50 bg-background p-6 text-center shadow-hard sm:mt-10 sm:p-8"
            role="alert"
          >
            <p className="font-heading text-base font-extrabold text-foreground">
              পরিসংখ্যান এখন লোড করা যাচ্ছে না
            </p>
            <p className="mx-auto mt-2 max-w-md text-xs leading-relaxed text-muted-foreground sm:text-sm">
              সার্ভারের সঙ্গে সংযোগ করা যায়নি, তাই কোনো সংখ্যা দেখানো হচ্ছে
              না। অনুমানভিত্তিক সংখ্যা প্রকাশ করা হয় না — কিছুক্ষণ পরে আবার
              দেখুন।
            </p>
            <Link
              className="mt-4 inline-flex items-center gap-1.5 border-2 border-foreground bg-primary px-4 py-2 text-xs font-bold text-primary-foreground shadow-hard-sm transition-all hover:translate-x-0.5 hover:translate-y-0.5 hover:shadow-none"
              href="/statistics"
            >
              পরিসংখ্যান পাতায় যান
              <ArrowUpRight aria-hidden="true" className="size-3.5" />
            </Link>
          </div>
        ) : (
        <div className="mt-8 sm:mt-10 grid grid-cols-2 gap-2.5 sm:gap-4 md:grid-cols-4 lg:gap-6">
          {statsData.map((stat, index) => {
            const Icon = stat.icon;

            return (
              <div
                key={stat.label}
                className={cn(
                  "group relative flex flex-col justify-between border-2 border-border bg-background p-3.5 sm:p-4.5 md:p-5 lg:p-6 transition-all duration-300",
                  "hover:-translate-y-1 hover:border-foreground/60 hover:shadow-hard sm:hover:shadow-hard",
                )}
              >
                {/* Top Accent Strip */}
                <div className="absolute inset-x-0 top-0 h-1 bg-border transition-colors group-hover:bg-primary" />

                <div>
                  {/* Card Header: Icon & Category Badge */}
                  <div className="flex items-center justify-between gap-1.5">
                    <div
                      className={cn(
                        "grid size-8 place-items-center border bg-muted/50 transition-colors group-hover:border-primary group-hover:bg-primary/10 group-hover:text-primary sm:size-9 md:size-10",
                        stat.accent,
                      )}
                    >
                      <Icon className="size-4 sm:size-4.5 md:size-5" />
                    </div>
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
          <p className="mt-6 border border-dashed border-border bg-background p-4 text-center text-xs text-muted-foreground sm:text-sm">
            এখনো কোনো রিপোর্ট প্রকাশিত হয়নি — প্রকাশিত রিপোর্ট জমা হলেই
            সংখ্যাগুলো হালনাগাদ হবে।
          </p>
        ) : null}

        {/* Section Bottom Assurance Banner */}
        <div className="mt-8 flex flex-col items-start justify-between gap-4 border border-dashed border-border bg-muted/40 p-4 sm:flex-row sm:items-center sm:p-5">
          <div className="flex items-center gap-3">
            <span className="grid size-6 shrink-0 place-items-center rounded-full bg-primary/20 text-xs font-bold text-primary">
              i
            </span>
            <p className="text-xs sm:text-sm text-muted-foreground">
              <strong className="text-foreground">তথ্যসূত্র ও যাচাই:</strong>{" "}
              প্রতিটি সংখ্যা নাগরিক প্রতিবেদনের ওপর ভিত্তি করে সংকলিত; এটি কোনো
              আদালতের চূড়ান্ত আইনি রায় নয়।
            </p>
          </div>
          <Link
            href="/methodology"
            className="text-xs font-semibold text-primary underline-offset-4 hover:underline whitespace-nowrap"
          >
            যাচাই পদ্ধতি পড়ুন →
          </Link>
        </div>
      </div>
    </section>
  );
}
