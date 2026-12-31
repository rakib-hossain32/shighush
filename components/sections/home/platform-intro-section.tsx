import { EyeOff, FileCheck2, Scale, CheckCircle2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { CardIconTile, MutedChip, homeCardClassName } from "./home-shared";

const principles = [
  {
    icon: EyeOff,
    number: "০১",
    badge: "গোপনীয়তা",
    title: "পরিচয় নয়, তথ্য মুখ্য",
    description:
      "রিপোর্ট করতে নাম, ফোন, ইমেইল বা অ্যাকাউন্ট লাগে না। তবে কোনো ব্যবস্থাই ঝুঁকি শূন্য করতে পারে না — নিজের পরিচয় বিবরণে লিখবেন না।",
    points: [
      "নাম, ফোন বা অ্যাকাউন্ট ছাড়াই জমা",
      "Case ID ও Secret Token দিয়ে ট্র্যাকিং",
      "আপলোডের আগে মুখ/স্বাক্ষর নিজে ঢেকে দিন",
    ],
  },
  {
    icon: FileCheck2,
    number: "০২",
    badge: "স্বচ্ছতা নীতি",
    title: "প্রমাণের স্তর আলাদা ও দৃশ্যমান",
    description:
      "নথিতে কোন তথ্য প্রত্যক্ষ প্রমাণের ভিত্তিতে যাচাই করা হয়েছে আর কোনটি নাগরিক বক্তব্য—তা স্পষ্ট লেবেল দিয়ে আলাদা রাখা হয়।",
    points: [
      "রসিদ ও অডিও/ভিডিও ফাইল সংযুক্তি",
      "চারটি যাচাই স্তরের স্পষ্ট লেবেল",
      "প্রকাশ মানেই চূড়ান্ত সিদ্ধান্ত নয়",
    ],
  },
  {
    icon: Scale,
    number: "০৩",
    badge: "নিরপেক্ষতা",
    title: "সংশোধনী ও জবাবের পূর্ণ সুযোগ",
    description:
      "একপাক্ষিক রায় নয়; সংশ্লিষ্ট প্রতিষ্ঠান বা ব্যক্তি ব্যাখ্যা জানালে রিভিউ শেষে তা নথিতে যুক্ত হতে পারে।",
    points: [
      "প্রতিষ্ঠানের ব্যাখ্যা জানানোর পথ",
      "আপিল ও সংশোধনের আবেদন",
      "ভুল থাকলে সংশোধনের সুযোগ",
    ],
  },
];

/** Principle cards — rendered inside the merged trust block (section ০৫). */
export function PrinciplesGrid() {
  return (
        <div className="mt-6 grid grid-cols-2 gap-2.5 min-[480px]:gap-3.5 sm:gap-5 lg:grid-cols-3 lg:gap-6">
          {principles.map((item, index) => {
            const Icon = item.icon;
            const isLastOnMobile = index === 2;

            return (
              <article
                key={item.title}
                className={cn(
                  homeCardClassName,
                  "p-3 min-[400px]:p-4 sm:p-6 lg:p-7",
                  isLastOnMobile && "col-span-2 lg:col-span-1",
                )}
              >
                <div>
                  <div className="flex items-center justify-between">
                    <CardIconTile icon={Icon} className="lg:size-11" />
                    <div className="flex items-center gap-1.5 sm:gap-2">
                      <MutedChip className="font-bold sm:text-[13px]">
                        {item.badge}
                      </MutedChip>
                      <span className=" text-xs sm:text-xs font-bold text-muted-foreground/70">
                        {item.number}
                      </span>
                    </div>
                  </div>

                  <h3 className="mt-3 min-[400px]:mt-4 sm:mt-6 text-xs min-[400px]:text-sm sm:text-lg lg:text-xl font-bold leading-snug text-foreground">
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
