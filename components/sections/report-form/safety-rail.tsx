"use client";

/**
 * Safety and case-tracking content for `/report/new`.
 *
 * This used to be inlined in the page as an `<aside>` that only appeared beside the form
 * at `lg`. Below that it dropped underneath the whole four-step wizard — so on every phone
 * and tablet, the anonymity guarantee that decides whether someone is willing to start at
 * all was invisible until after they had finished.
 *
 * One source, two renderings:
 *   · `strip` — compact, sits above the form below `lg`.
 *   · `rail`  — the full cards, sticky beside the form at `lg` and up.
 */

import Link from "next/link";

import { Button } from "@/components/ui/button";
import {
  ArrowRightIcon,
  ArrowUpRightIcon,
  LockKeyholeIcon,
  ShieldCheckIcon,
  type LucideIcon,
} from "lucide-react";
import { Eyebrow, MutedText, PanelHeading, RowTitle, SectionCard, StrongText } from "@/components/sections/shared/section-primitives";

const PLEDGES: Array<{
  icon: LucideIcon;
  /** Compact wording for the strip. */
  short: string;
  shortBody: string;
  /** Full wording for the rail. */
  title: string;
  body: string;
}> = [
  {
    icon: LockKeyholeIcon,
    short: "পরিচয়হীন",
    shortBody: "ইমেইল বা ফোন লাগবে না",
    title: "এককালীন গোপন ট্র্যাকিং কোড",
    body: "জমা দেওয়ার সাথে সাথে আপনি একটি এলোমেলো কোড পাবেন। কোনো ইমেইল বা ফোন নম্বরের দরকার নেই।",
  },
  {
    icon: ShieldCheckIcon,
    short: "PII ফিল্টার",
    shortBody: "প্রকাশের আগে যাচাই",
    title: "মডারেশন ও PII ফিল্টারিং",
    body: "পাবলিক নথিতে আসার পূর্বে নিরপেক্ষ মডারেটর কোনো অনিচ্ছাকৃত ব্যক্তিগত তথ্য বা ফোন নম্বর বাদ দেবেন।",
  },
  {
    icon: ArrowUpRightIcon,
    short: "মেটাডাটা সতর্কতা",
    shortBody: "আপলোডের আগে নিজে ঢাকুন",
    title: "প্রমাণের মেটাডাটা সতর্কতা",
    body: "ছবির EXIF ও লোকেশন ট্যাগ স্বয়ংক্রিয়ভাবে মোছা হয় না। আপলোডের আগে মুখ, স্বাক্ষর, নম্বর ও অবস্থান-তথ্য নিজে ঢেকে দিন।",
  },
];

/* ------------------------------------------------------------------ *
 * Strip — above the form, below `lg`
 * ------------------------------------------------------------------ */

export function SafetyStrip() {
  return (
    <section
      aria-label="নিরাপত্তা নিশ্চয়তা"
      className="border-2 border-foreground bg-card shadow-hard lg:hidden"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 border-b-2 border-border px-4 py-2.5">
        <Eyebrow>
          WHISTLEBLOWER SAFETY
        </Eyebrow>
        <span className="border border-primary/40 bg-primary/10 px-2 py-0.5 text-xs font-bold uppercase tracking-wider text-primary">
          নাম ছাড়াই জমা
        </span>
      </div>

      <ul className="grid grid-cols-1 divide-y-2 divide-border min-[520px]:grid-cols-3 min-[520px]:divide-x-2 min-[520px]:divide-y-0">
        {PLEDGES.map((pledge) => (
          <li className="flex items-start gap-2.5 p-3.5" key={pledge.short}>
            <span className="grid size-7 shrink-0 place-items-center border-2 border-border bg-background text-primary">
              <pledge.icon aria-hidden="true" className="size-3.5" />
            </span>
            <span className="min-w-0">
              <StrongText className="block">
                {pledge.short}
              </StrongText>
              <MutedText as="span" className="block">
                {pledge.shortBody}
              </MutedText>
            </span>
          </li>
        ))}
      </ul>

      <div className="border-t-2 border-border px-3 py-2.5">
        <Button asChild className="w-full" variant="outline">
          <Link href="/safety">
            <span>নিরাপত্তা নীতি পড়ুন</span>
            <ArrowUpRightIcon aria-hidden="true" className="size-3.5" />
          </Link>
        </Button>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ *
 * Rail — beside the form, `lg` and up
 * ------------------------------------------------------------------ */

export function SafetyRail() {
  return (
    <aside className="hidden space-y-6 lg:sticky lg:top-28 lg:block">
      {/* Whistleblower safety */}
      <SectionCard flush className="gap-0 p-5 xl:p-6">
        <div className="border-b-2 border-border pb-3">
          <div className="flex items-center justify-between gap-2">
            <Eyebrow>
              WHISTLEBLOWER SAFETY
            </Eyebrow>
            <span className="shrink-0 border-2 border-primary bg-primary/10 px-2 py-0.5 text-xs font-bold uppercase tracking-wider text-primary">
              নাম ছাড়াই জমা
            </span>
          </div>
          <PanelHeading className="mt-1.5">
            আপনার নিরাপত্তা ও অধিকার সুরক্ষা
          </PanelHeading>
        </div>

        <ul className="space-y-4 pt-4 text-sm">
          {PLEDGES.map((pledge) => (
            <li className="flex items-start gap-3" key={pledge.title}>
              <span className="grid size-8 shrink-0 place-items-center border-2 border-border bg-background text-primary">
                <pledge.icon aria-hidden="true" className="size-4" />
              </span>
              <span className="space-y-0.5">
                <span className="block font-bold text-foreground">
                  {pledge.title}
                </span>
                <span className="block leading-relaxed text-muted-foreground">
                  {pledge.body}
                </span>
              </span>
            </li>
          ))}
        </ul>

        <div className="mt-4 border-t-2 border-border pt-4">
          <Button asChild className="w-full" variant="outline">
            <Link href="/safety">
              <span>নিরাপত্তা নীতি পড়ুন</span>
              <ArrowUpRightIcon aria-hidden="true" className="size-3.5" />
            </Link>
          </Button>
        </div>
      </SectionCard>

      <TrackingCard />
    </aside>
  );
}

/* ------------------------------------------------------------------ *
 * Case tracking — rail at `lg`+, standalone below the form on small screens
 * ------------------------------------------------------------------ */

export function TrackingCard({ className }: { className?: string }) {
  return (
    <SectionCard flush className={`gap-0 p-5 ${className ?? ""}`}>
      <div className="border-b-2 border-border pb-3">
        <Eyebrow>
          CASE TRACKING
        </Eyebrow>
        <RowTitle as="h3" className="mt-1">
          আগে অভিযোগ জমা দিয়েছেন?
        </RowTitle>
      </div>
      <MutedText className="mt-3">
        আপনার গোপন ট্র্যাকিং কোড ব্যবহার করে যেকোনো সময় অভিযোগের তদন্ত ও মডারেশন স্ট্যাটাস পরীক্ষা করুন।
      </MutedText>
      <div className="pt-4">
        <Button asChild className="w-full" variant="outline">
          <Link href="/track">
            <span>কেস ট্র্যাকিং পোর্টালে যান</span>
            <ArrowRightIcon aria-hidden="true" className="size-3.5" />
          </Link>
        </Button>
      </div>
    </SectionCard>
  );
}
