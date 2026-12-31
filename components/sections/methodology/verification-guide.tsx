import Link from "next/link";
import {
  ArrowUpRight,
  BadgeCheck,
  Check,
  FileText,
  Landmark,
  Scale,
  ShieldAlert,
  ShieldCheck,
  type LucideIcon,
} from "lucide-react";

import {
  EditorialHeading,
  EditorialIconTile,
  editorialBodyClass,
} from "@/components/sections/editorial";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { cn } from "@/lib/utils";
import { PanelHeading } from "@/components/sections/shared/section-primitives";

interface VerificationLevel {
  icon: LucideIcon;
  label: string;
  english: string;
  /** Position on the trust ladder, shown as a progress bar (1–4). */
  strength: number;
  badgeVariant: "outline" | "secondary" | "default";
  description: string;
  meaning: string;
}

const verificationLevels: VerificationLevel[] = [
  {
    icon: ShieldAlert,
    label: "অযাচাইকৃত",
    english: "Unverified",
    strength: 25,
    badgeVariant: "outline",
    description:
      "প্রতিবেদনটি মৌলিক নীতিগত ও গোপনীয়তা ফিল্টার পার করেছে, কিন্তু কোনো স্বতন্ত্র প্রমাণপত্র (রসিদ, অডিও, নথি) সংযুক্ত ছিল না।",
    meaning: "নাগরিকের প্রাথমিক অভিযোগ হিসেবে নথিভুক্ত; চূড়ান্ত প্রমাণের দাবি নয়।",
  },
  {
    icon: FileText,
    label: "প্রমাণ সংযুক্ত",
    english: "Evidence Attached",
    strength: 50,
    badgeVariant: "secondary",
    description:
      "প্রতিবেদনের সঙ্গে দাপ্তরিক রসিদ, চালান, স্ক্রিনশট, মেমো বা ডিজিটাল ডকুমেন্টের কপি সংযুক্ত রয়েছে।",
    meaning:
      "দাবিকৃত ঘটনার সমর্থনে প্রমাণপত্র সংযুক্ত আছে। প্রমাণ ডিফল্টভাবে গোপন থাকে; মডারেটর অনুমোদন দিলে মূল ফাইলটিই প্রকাশযোগ্য হয় — কোনো রিডাক্টেড কপি বা EXIF-মোছা হয় না।",
  },
  {
    icon: BadgeCheck,
    label: "সমর্থিত / একাধিক সূত্র",
    english: "Corroborated",
    strength: 75,
    badgeVariant: "secondary",
    description:
      "মডারেটরের মূল্যায়নে একই দফতর বা ঘটনা নিয়ে একাধিক সূত্রের বর্ণনায় মিল আছে। কোনো স্বয়ংক্রিয় মিল-শনাক্তকরণ নেই — স্তরটি মডারেটর নির্ধারণ করেন।",
    meaning:
      "একাধিক স্বতন্ত্র উৎস থেকে একই ধরণের অনিয়ম বা দাবির পুনপৌনিকতা সমর্থিত।",
  },
  {
    icon: Landmark,
    label: "সরকারি নথিভুক্ত",
    english: "Official Record",
    strength: 100,
    badgeVariant: "default",
    description:
      "মডারেটর-যাচাইকৃত নথি সংযুক্ত আছে (যেমন সরকারি অডিট, আদালতের আদেশ বা তদন্ত প্রতিবেদন)। স্তরটি মডারেটরের মূল্যায়ন, আদালতের রায় নয়।",
    meaning: "সর্বোচ্চ স্তরের বিশ্বাসযোগ্যতা; উন্মুক্ত রাষ্ট্রীয় বা বিচারিক নথির অংশ।",
  },
];

const replyRights = [
  "প্রতিষ্ঠানের জবাব আপিল/ইমেইলে এলে স্টাফ যাচাই করে যুক্ত করেন",
  "ভুল প্রমাণিত হলে পর্যালোচনা শেষে নথি সংশোধন বা সরানো হয় — সময় সক্ষমতার ওপর নির্ভর করে",
  "স্টাফের সিদ্ধান্ত অডিট লগে রেকর্ড করা হয়",
];

export function VerificationGuide() {
  return (
    <section id="verification" className="scroll-mt-24 space-y-6">
      <EditorialHeading
        eyebrow="Trust Ladder & Classification"
        title="যাচাইকরণের ৪টি স্তর ও লেবেলের তাৎপর্য"
        description="পাঠক যাতে সহজেই তথ্যের ওজন বুঝতে পারেন, সেজন্য প্রতিটি প্রতিবেদনে যাচাইকরণের স্তর যুক্ত থাকে। স্তর যত উপরে, প্রমাণের ভিত্তি তত শক্ত।"
      />

      <div className="grid items-start gap-4 sm:gap-6 lg:grid-cols-[minmax(0,1.85fr)_minmax(300px,1.15fr)]">
        {/* Verification ladder */}
        <ol className="grid list-none gap-4 p-0 sm:grid-cols-2 sm:gap-5">
          {verificationLevels.map((level, index) => (
            <li key={level.english} className="flex">
              <Card className="w-full transition-transform duration-200 hover:-translate-y-0.5">
                <CardHeader>
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-xs font-bold tracking-wider text-muted-foreground uppercase">
                      {level.english}
                    </span>
                    <Badge variant={level.badgeVariant}>{level.label}</Badge>
                  </div>
                  <div className="mt-3 flex items-start gap-3.5">
                    <EditorialIconTile>
                      <level.icon aria-hidden="true" className="size-5" />
                    </EditorialIconTile>
                    <div className="min-w-0">
                      <CardTitle>{level.label}</CardTitle>
                      <p className="mt-0.5 text-sm font-medium text-muted-foreground">
                        স্তর {index + 1} / ৪
                      </p>
                    </div>
                  </div>
                  <Progress
                    value={level.strength}
                    aria-label={`যাচাই স্তর ${index + 1} / ৪: ${level.label}`}
                    className="mt-4"
                  />
                </CardHeader>
                <CardContent className="mt-auto space-y-4">
                  <p className={editorialBodyClass}>
                    {level.description}
                  </p>
                  <div className="border-2 border-border bg-background p-3.5">
                    <p className="text-sm font-bold text-primary">তাৎপর্য</p>
                    <p className="mt-1 text-sm leading-6 text-muted-foreground">
                      {level.meaning}
                    </p>
                  </div>
                </CardContent>
              </Card>
            </li>
          ))}
        </ol>

        {/* Right to reply + neutrality pledge */}
        <div className="space-y-4 sm:space-y-6 lg:sticky lg:top-24">
          <Card>
            <CardHeader>
              <p className="flex items-center gap-2 font-mono text-xs font-bold tracking-wider text-primary uppercase">
                <Scale aria-hidden="true" className="size-4" />
                Right to Reply
              </p>
              <CardTitle className="mt-2 text-lg">
                প্রতিষ্ঠানের আত্মপক্ষ সমর্থনের অধিকার
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className={editorialBodyClass}>
                শিঘুষ কোনো একতরফা প্রচার মাধ্যম নয়। প্রতিবেদনে উল্লেখিত যে
                কোনো সরকারি প্রতিষ্ঠান, কর্মকর্তা বা ব্যক্তি লিখিত ব্যাখ্যা
                দিতে পারেন।
              </p>
              <ul className="space-y-2.5 border-2 border-border bg-background p-3.5 sm:p-4">
                {replyRights.map((right) => (
                  <li
                    key={right}
                    className="flex items-start gap-2.5 text-sm leading-6 font-medium text-foreground"
                  >
                    <Check
                      aria-hidden="true"
                      className="mt-1 size-4 shrink-0 text-primary"
                    />
                    <span>{right}</span>
                  </li>
                ))}
              </ul>
              <Button asChild className="w-full">
                <Link href="/appeal">
                  <span>আপিল বা সংশোধনী অনুরোধ পাঠান</span>
                  <ArrowUpRight aria-hidden="true" />
                </Link>
              </Button>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="flex items-start gap-3.5">
              <EditorialIconTile>
                <ShieldCheck aria-hidden="true" className="size-5" />
              </EditorialIconTile>
              <div>
                <PanelHeading>
                  নিরপেক্ষতা ও স্বাধীনতা অঙ্গীকার
                </PanelHeading>
                <p className={cn(editorialBodyClass, "mt-1.5")}>
                  শিঘুষ কোনো রাজনৈতিক দল, ব্যক্তি বা বাণিজ্যিক প্রতিষ্ঠানের
                  সঙ্গে সংশ্লিষ্ট নয়। এর একমাত্র উদ্দেশ্য শিবচরে জনসেবার
                  মানোন্নয়ন।
                </p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </section>
  );
}
