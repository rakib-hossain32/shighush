import Link from "next/link";
import {
  Banknote,
  ClockAlert,
  ShieldAlert,
  FolderLock,
  ArrowRight,
  Sparkles,
  HandCoins,
  Gavel,
  ShoppingCart,
  Landmark,
} from "lucide-react";
import { REPORT_CATEGORY_META, type ReportCategory } from "@/lib/domain/enums";
import { toBnDigits } from "@/lib/format";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { CardIconTile, HomeSection, MutedChip, homeCardClassName } from "./home-shared";
import { SectionHeader } from "./section-header";
import { SectionContainer } from "@/components/sections/shared/section-primitives";

const categories: Array<{
  slug: ReportCategory;
  icon: typeof Banknote;
  accent: string;
  description: string;
  examples: string[];
}> = [
  {
    slug: "bribery",
    icon: Banknote,
    accent: "text-primary border-primary/30",
    description:
      "সেবায় নির্ধারিত সরকারি ফি-এর বাইরে নগদ অর্থ দাবি, দালালের মাধ্যমে রফাদফা বা টাকা না দিলে ফাইল আটকে রাখার ঘটনা।",
    examples: ["নামজারি ও খাজনা", "হাসপাতাল বেড", "বিদ্যুৎ সংযোগ"],
  },
  {
    slug: "extortion",
    icon: HandCoins,
    accent: "text-destructive dark:text-destructive border-destructive/30",
    description:
      "ভয় দেখিয়ে বা ক্ষমতার চাপে জোর করে টাকা, চাঁদা বা সুবিধা আদায়ের ঘটনা।",
    examples: ["বাজারে চাঁদা", "পরিবহনে চাঁদা", "হুমকি দিয়ে অর্থ"],
  },
  {
    slug: "service_denial",
    icon: ClockAlert,
    accent: "text-warning dark:text-warning border-warning/30",
    description:
      "প্রাপ্য সেবা থেকে বঞ্চিত করা, দিনের পর দিন ফাইল টেবিলে ফেলে রাখা বা অযথা কাগজপত্র চেয়ে সেবাগ্রহীতাকে ঘোরানো।",
    examples: ["প্রত্যয়ন ও জন্মনিবন্ধন", "ভাতা কার্ড", "থানার GD"],
  },
  {
    slug: "harassment",
    icon: ShieldAlert,
    accent: "text-destructive dark:text-destructive border-destructive/30",
    description:
      "নাগরিকের সঙ্গে অসৌজন্যমূলক আচরণ, ভয়ভীতি প্রদর্শন বা হুমকি দিয়ে চাপ সৃষ্টি।",
    examples: ["ভয়ভীতি", "দপ্তরের দুর্ব্যবহার", "মিথ্যা জটিলতা"],
  },
  {
    slug: "abuse_of_power",
    icon: Gavel,
    accent: "text-primary border-primary/30",
    description:
      "পদ ও আইনি ক্ষমতার অপব্যবহার করে সুবিধা নেওয়া, পক্ষপাত করা বা নাগরিককে চাপে ফেলা।",
    examples: ["ক্ষমতার চাপ", "পক্ষপাত", "নিয়মের বাইরে সুবিধা"],
  },
  {
    slug: "procurement_irregularity",
    icon: ShoppingCart,
    accent: "text-warning dark:text-warning border-warning/30",
    description:
      "সরকারি ক্রয়, টেন্ডার বা বরাদ্দে অনিয়ম — দরপত্রে কারসাজি, নিম্নমানের কাজ বা হিসাবের গরমিল।",
    examples: ["টেন্ডার অনিয়ম", "বরাদ্দের গরমিল", "নিম্নমানের কাজ"],
  },
  {
    slug: "fraud",
    icon: FolderLock,
    accent: "text-info dark:text-info border-info/30",
    description:
      "ভুয়া কাগজ, মিথ্যা প্রতিশ্রুতি বা প্রতারণার মাধ্যমে টাকা বা সুবিধা হাতিয়ে নেওয়া।",
    examples: ["ভুয়া রশিদ", "মিথ্যা প্রতিশ্রুতি", "জাল কাগজ"],
  },
  {
    slug: "other",
    icon: Landmark,
    accent: "text-info dark:text-info border-info/30",
    description:
      "উপরের ধরনগুলোতে পড়ে না এমন অনিয়ম — যেমন ফি চার্ট না টানানো বা তথ্যের আবেদনে সাড়া না দেওয়া।",
    examples: ["ফি চার্ট গোপন", "তথ্য না দেওয়া", "কারণহীন বাতিল"],
  },
];

export function CategoryOverviewSection() {
  return (
    <HomeSection>
      <SectionContainer>
        {/* Reusable Section Header */}
        <SectionHeader
          badgeIcon={Sparkles}
          badgeText="০৪ — ক্যাটাগরি সূচি / আটটি ধরন"
          title="কী বিষয় নিয়ে নথি করবেন?"
          description="শিঘুষে অভিযোগ আটটি ধরনে নথিভুক্ত হয়। আপনার অভিজ্ঞতার সঙ্গে মেলে এমন ধরন বেছে সরাসরি রিপোর্ট শুরু করুন, অথবা ওই ধরনের প্রকাশিত নথি দেখুন।"
          action={{
            href: "/report/new",
            label: "নতুন রিপোর্ট শুরু করুন",
            variant: "button",
          }}
        />

        {/* 2-Column Mobile Grid, 4-Column on Desktop (Proportionally Scaled) */}
        <div className="mt-8 grid grid-cols-2 gap-2.5 min-[480px]:gap-3.5 sm:mt-14 sm:gap-5 lg:grid-cols-4 lg:gap-6">
          {categories.map((cat, index) => {
            const Icon = cat.icon;

            return (
              <article
                key={cat.slug}
                className={cn(homeCardClassName, "p-3 min-[400px]:p-4 sm:p-6 lg:p-7")}
              >
                <div>
                  {/* Card Header: Number & Icon */}
                  <div className="flex items-center justify-between">
                    <CardIconTile
                      icon={Icon}
                      className={cn("bg-muted/40", cat.accent)}
                    />
                    <span className=" text-xs sm:text-xs font-bold tracking-wider text-muted-foreground">
                      {toBnDigits(String(index + 1).padStart(2, "0"))}
                    </span>
                  </div>

                  {/* Title & Description */}
                  <h3 className="mt-3 min-[400px]:mt-4 sm:mt-6 text-xs min-[400px]:text-sm sm:text-lg lg:text-xl font-bold leading-snug text-foreground">
                    {REPORT_CATEGORY_META[cat.slug].label}
                  </h3>

                  <p className="mt-1.5 min-[400px]:mt-2 sm:mt-3 text-xs min-[400px]:text-[13px] sm:text-xs leading-normal sm:leading-relaxed text-muted-foreground line-clamp-3 sm:line-clamp-none">
                    {cat.description}
                  </p>

                  {/* Examples Pills */}
                  <div className="mt-3 min-[400px]:mt-4 sm:mt-5 flex flex-wrap items-center gap-1 border-t border-border/70 pt-2 sm:pt-3">
                    {cat.examples.map((ex) => (
                      <MutedChip
                        key={ex}
                        className="font-medium text-foreground/85 sm:text-[13px]"
                      >
                        {ex}
                      </MutedChip>
                    ))}
                  </div>
                </div>

                {/* Card Action Link */}
                <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1 border-t border-border/70 pt-2.5 sm:mt-6 sm:pt-3">
                  <Button
                    asChild
                    variant="link"
                    size="xs"
                    className="h-auto px-0 text-primary min-[400px]:text-[13px] sm:text-xs"
                  >
                    <Link href="/report/new">
                      <span>এই ধরনে রিপোর্ট করুন</span>
                      <ArrowRight className="size-3 transition-transform group-hover/button:translate-x-0.5" />
                    </Link>
                  </Button>
                  <Button
                    asChild
                    variant="link"
                    size="xs"
                    className="h-auto px-0 text-foreground min-[400px]:text-[13px] sm:text-xs"
                  >
                    <Link href={`/reports?category=${cat.slug}`}>
                      <span>নথি দেখুন</span>
                    </Link>
                  </Button>
                </div>
              </article>
            );
          })}
        </div>
      </SectionContainer>
    </HomeSection>
  );
}
