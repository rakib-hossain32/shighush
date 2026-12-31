import {
  CheckCircle2,
  MessageSquareText,
  ShieldCheck,
} from "lucide-react";
import { Eyebrow } from "@/components/sections/shared/section-primitives";

const capabilities = [
  {
    icon: CheckCircle2,
    badge: "বর্তমান অবস্থা",
    title: "বর্তমান পর্যায় পর্যবেক্ষণ",
    description:
      "দাখিল, পর্যালোচনা, প্রমাণ যাচাই, অতিরিক্ত তথ্যের প্রয়োজন বা চূড়ান্ত প্রকাশনা—কেসের বর্তমান পর্যায় ও হালনাগাদের সময় দেখতে পাবেন।",
  },
  {
    icon: MessageSquareText,
    badge: "মডারেটর বার্তা",
    title: "মডারেটরের বার্তা (যদি থাকে)",
    description:
      "জমার সময় গোপন Inbox চালু রাখলে মডারেটরের সাধারণ বার্তা এই কেস স্পেসে দেখা যাবে এবং এখান থেকেই উত্তর দেওয়া যাবে। Inbox বন্ধ থাকলেও সিদ্ধান্তের বার্তা (তথ্য চাওয়া, প্রত্যাখ্যান বা সরানোর কারণ) এখানে দেখা যাবে; সাধারণ যোগাযোগ হবে না।",
  },
  {
    icon: ShieldCheck,
    badge: "টোকেন-সুরক্ষিত",
    title: "তথ্য ও ক্রেডেনশিয়াল পৃথকীকরণ",
    description:
      "ট্র্যাকিং টোকেন URL-এ পাঠানো হয় না; এটি আপনার ব্রাউজারের নিরাপদ কুকিতে থাকে এবং সার্ভারে হেডার হিসেবে যায়। টোকেন কারও সঙ্গে শেয়ার করবেন না।",
  },
];

export function TrackExpectations() {
  return (
    <section className="mt-12 space-y-6">
      <div className="border-b-2 border-border pb-4">
        <Eyebrow>
          PRIVATE CASE CAPABILITIES
        </Eyebrow>
        <h2 className="text-2xl font-extrabold tracking-tight text-foreground font-heading mt-1">
          গোপন কেস স্পেসে আপনি কী কী দেখতে পাবেন
        </h2>
        <p className="text-xs text-muted-foreground mt-1 ">
          Case ID ও Secret Token থাকলেই কেবল এই তথ্য দেখা যাবে
        </p>
      </div>

      <div className="grid gap-5 md:grid-cols-3">
        {capabilities.map((item) => {
          const Icon = item.icon;
          return (
            <article
              key={item.title}
              className="flex flex-col justify-between border-2 border-border bg-card p-5 sm:p-6 transition-all hover:border-foreground hover:shadow-hard hover:-translate-y-0.5"
            >
              <div>
                <div className="flex items-center justify-between gap-2 border-b-2 border-border pb-3">
                  <span className="min-h-11 min-w-11 grid size-9 place-items-center border-2 border-border bg-background text-primary">
                    <Icon className="size-4.5" />
                  </span>
                  <span className="border border-primary/40 bg-primary/10 px-2 py-0.5  text-xs font-bold text-primary">
                    {item.badge}
                  </span>
                </div>

                <h3 className="text-base font-bold mt-3 font-heading text-foreground">
                  {item.title}
                </h3>
                <p className="text-xs leading-relaxed text-muted-foreground mt-2">
                  {item.description}
                </p>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
