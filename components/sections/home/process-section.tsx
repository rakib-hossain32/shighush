import { FileEdit, ScanSearch, BadgeCheck, ShieldCheck } from "lucide-react";
import { cn } from "@/lib/utils";
import { CardIconTile, CtaLink, HomeSection, MutedChip, homeCardClassName } from "./home-shared";
import { SectionHeader } from "./section-header";
import { SectionContainer } from "@/components/sections/shared/section-primitives";

const steps = [
  {
    step: "০১",
    title: "ঘটনাটি স্পষ্টভাবে দাখিল করুন",
    icon: FileEdit,
    badge: "নাম ছাড়া",
    description:
      "কী ঘটেছে, সংশ্লিষ্ট দপ্তর কোনটি এবং সময়—পরিষ্কার ভাষায় লিখুন। নাম, ফোন বা অ্যাকাউন্ট লাগবে না; নিজের পরিচয় বিবরণে লিখবেন না।",
    tip: "টিপস: বস্তুনিষ্ঠ তথ্য প্রদান করুন।",
  },
  {
    step: "০২",
    title: "প্রমাণ যুক্ত করুন, নিজে ঢেকে দিন",
    icon: ScanSearch,
    badge: "সতর্কতা",
    description:
      "ফি রশিদ, অডিও ক্লিপ বা ছবি থাকলে আপলোড করুন। আপলোডের আগে মুখ, স্বাক্ষর ও নম্বর নিজে ঢেকে দিন — ছবির EXIF/GPS স্বয়ংক্রিয়ভাবে মোছা হয় না।",
    tip: "টিপস: ঢেকে দেওয়ার পরই প্রমাণ আপলোড করুন।",
  },
  {
    step: "০৩",
    title: "নীতিগত রিভিউ ও উন্মুক্ত প্রকাশ",
    icon: BadgeCheck,
    badge: "আর্কাইভ",
    description:
      "নীতিমালা অনুযায়ী রিভিউ শেষে Case IDসহ নথি প্রকাশিত হতে পারে। Case ID ও Secret Token দিয়ে অগ্রগতি ট্র্যাক করুন।",
    tip: "টিপস: সিক্রেট টোকেনটি সংরক্ষণ করুন।",
  },
];

export function ProcessSection() {
  return (
    <HomeSection id="how-it-works" className="scroll-mt-24">
      <SectionContainer>
        {/* Reusable Section Header */}
        <SectionHeader
          badgeIcon={ShieldCheck}
          badgeText="০৬ — কীভাবে কাজ করে / একটি অভিযোগের রূপান্তর"
          title={
            <>
              একটি সাধারণ অভিযোগ যেভাবে<br className="hidden sm:inline" />
              একটি নাগরিক নথি হয়ে ওঠে।
            </>
          }
          action={{
            href: "/methodology",
            label: "যাচাই ও রিভিউ নীতিমালা",
          }}
        />

        {/* 2-Column Mobile Grid, 3-Column on Desktop (Proportionally Scaled) */}
        <div className="mt-8 grid grid-cols-2 gap-2.5 min-[480px]:gap-3.5 sm:mt-14 sm:gap-5 lg:grid-cols-3 lg:gap-6">
          {steps.map((item, index) => {
            const Icon = item.icon;
            const isLastOnMobile = index === 2;

            return (
              <article
                key={item.step}
                className={cn(
                  homeCardClassName,
                  "p-3 min-[400px]:p-4 sm:p-6 lg:p-8",
                  isLastOnMobile && "col-span-2 lg:col-span-1",
                )}
              >
                {/* Step Top Bar */}
                <div className="flex items-center justify-between border-b border-border pb-2.5 sm:pb-4">
                  <div className="flex items-center gap-1.5 sm:gap-2">
                    <span className="grid size-5 min-[400px]:size-6 sm:size-7 place-items-center bg-primary  text-xs sm:text-xs font-bold text-primary-foreground">
                      {item.step}
                    </span>
                    <span className="text-xs sm:text-xs font-bold text-foreground">
                      ধাপ {item.step}
                    </span>
                  </div>

                  <MutedChip>{item.badge}</MutedChip>
                </div>

                {/* Content */}
                <div className="my-3 min-[400px]:my-4 sm:my-6 flex-1">
                  <CardIconTile icon={Icon} className="sm:size-11" />

                  <h3 className="mt-2.5 min-[400px]:mt-3 sm:mt-5 text-xs min-[400px]:text-sm sm:text-lg lg:text-xl font-bold leading-snug text-foreground">
                    {item.title}
                  </h3>

                  <p className="mt-1.5 min-[400px]:mt-2 sm:mt-3 text-xs min-[400px]:text-[13px] sm:text-xs lg:text-sm leading-normal sm:leading-relaxed text-muted-foreground line-clamp-3 sm:line-clamp-none">
                    {item.description}
                  </p>
                </div>

                {/* Helpful Tip Footer */}
                <div className="border-t border-border/80 pt-2 sm:pt-3 text-xs min-[400px]:text-xs sm:text-xs italic text-muted-foreground">
                  {item.tip}
                </div>
              </article>
            );
          })}
        </div>

        {/* Action Prompt Banner */}
        <div className="mt-8 sm:mt-12 flex flex-col items-start justify-between gap-3 sm:gap-4 border border-dashed border-border bg-muted/30 p-4 sm:p-6 sm:flex-row sm:items-center sm:px-8">
          <div>
            <p className="text-xs sm:text-sm font-bold text-foreground">
              আপনার কাছে কি কোনো সেবামূলক অনিয়মের অভিজ্ঞতা আছে?
            </p>
            <p className="mt-0.5 text-[13px] sm:text-xs text-muted-foreground">
              সতর্কভাবে দেওয়া একটি তথ্যই অন্য নাগরিকদের একই ভোগান্তি থেকে সচেতন করতে পারে। আগের কেস থাকলে Case ID ও Secret Token দিয়ে ট্র্যাক করুন।
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <CtaLink href="/report/new" size="default" className="text-xs sm:text-sm">
              অভিযোগ নথিভুক্ত করুন
            </CtaLink>
            <CtaLink href="/track" size="default" variant="outline" className="text-xs sm:text-sm">
              কেস ট্র্যাক করুন
            </CtaLink>
          </div>
        </div>
      </SectionContainer>
    </HomeSection>
  );
}
