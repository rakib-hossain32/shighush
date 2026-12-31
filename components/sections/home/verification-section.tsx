import { BadgeCheck, FileText, Landmark, Users, CheckCircle2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { CardIconTile, MutedChip, homeCardClassName } from "./home-shared";

const levels = [
  {
    tier: "স্তর ০১",
    title: "অযাচাইকৃত (নাগরিক বিবরণ)",
    badge: "প্রাথমিক",
    icon: FileText,
    accent: "text-muted-foreground border-border",
    description:
      "নাগরিকের নিজ অভিজ্ঞতার বিবরণ, এখনো স্বাধীনভাবে যাচাই হয়নি। রিভিউতে নীতিমালা অনুযায়ী দেখা হলেও এটিকে প্রমাণিত সত্য ধরা যাবে না।",
    points: [
      "নাগরিকের সরাসরি বক্তব্য",
      "নীতিমালা অনুযায়ী রিভিউ",
      "স্বাধীন যাচাই এখনো হয়নি",
    ],
  },
  {
    tier: "স্তর ০২",
    title: "প্রমাণ সংযুক্ত",
    badge: "যাচাইযোগ্য",
    icon: BadgeCheck,
    accent: "text-primary border-primary/40",
    description:
      "অভিযোগের সঙ্গে রসিদ, ছবি বা অডিওর মতো প্রমাণ যুক্ত আছে, যা যাচাইয়ের সুযোগ দেয়। প্রমাণ থাকা মানেই অভিযোগ প্রমাণিত নয়।",
    points: [
      "রসিদ বা অডিও/ছবি সংযুক্তি",
      "স্থান ও সময়ের সূত্র",
      "আপলোডের আগে নিজে ঢেকে দিন",
    ],
  },
  {
    tier: "স্তর ০৩",
    title: "একাধিক সূত্রে সমর্থিত",
    badge: "সমর্থিত",
    icon: Users,
    accent: "text-info dark:text-info border-info/40",
    description:
      "একই ঘটনা বা ধরন একাধিক স্বাধীন সূত্র থেকে সমর্থন পেয়েছে। তবু এটি সরকারি তদন্তের সিদ্ধান্ত নয়।",
    points: [
      "একাধিক স্বাধীন সূত্র",
      "মিল থাকা বিবরণ",
      "সরকারি সিদ্ধান্ত নয়",
    ],
  },
  {
    tier: "স্তর ০৪",
    title: "সরকারি নথিভুক্ত",
    badge: "সরকারি নথি",
    icon: Landmark,
    accent: "text-success dark:text-success border-success/40",
    description:
      "সরকারি তদন্ত, প্রশাসনিক নোটিশ, আদালতের রায় বা তথ্য অধিকার আইনে পাওয়া দাপ্তরিক নথির ভিত্তিতে সমর্থিত।",
    points: [
      "দাপ্তরিক নোটিশ ও চিঠি",
      "প্রশাসনিক তদন্তের ফল",
      "তথ্য অধিকার আইনের নথি",
    ],
  },
];

/** Verification-level cards (all 4 levels) — inside the trust block. */
export function VerificationGrid() {
  return (
        <div className="mt-6 grid grid-cols-2 gap-2.5 min-[480px]:gap-3.5 sm:gap-5 lg:grid-cols-4 lg:gap-6">
          {levels.map((item) => {
            const Icon = item.icon;

            return (
              <article
                key={item.tier}
                className={cn(homeCardClassName, "p-3 min-[400px]:p-4 sm:p-6")}
              >
                <div>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-1.5 sm:gap-2">
                      <span className=" text-xs sm:text-xs font-bold text-primary">
                        {item.tier}
                      </span>
                      <MutedChip>{item.badge}</MutedChip>
                    </div>

                    <CardIconTile icon={Icon} className={item.accent} />
                  </div>

                  <h3 className="mt-3 min-[400px]:mt-4 sm:mt-6 text-xs min-[400px]:text-sm sm:text-lg font-bold leading-snug text-foreground">
                    {item.title}
                  </h3>

                  <p className="mt-1.5 min-[400px]:mt-2 sm:mt-3 text-xs min-[400px]:text-[13px] sm:text-xs lg:text-sm leading-normal sm:leading-relaxed text-muted-foreground line-clamp-3 sm:line-clamp-none">
                    {item.description}
                  </p>
                </div>

                <div className="mt-3 min-[400px]:mt-4 sm:mt-6 border-t border-border/80 pt-2.5 sm:pt-4">
                  <ul className="space-y-1 sm:space-y-2">
                    {item.points.map((point) => (
                      <li
                        key={point}
                        className="flex items-start gap-1 sm:gap-2 text-xs min-[400px]:text-xs sm:text-xs font-medium leading-tight sm:leading-normal text-foreground/85"
                      >
                        <CheckCircle2 className="size-2.5 min-[400px]:size-3 sm:size-3.5 shrink-0 text-primary mt-0.5" />
                        <span>{point}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </article>
            );
          })}
        </div>
  );
}
