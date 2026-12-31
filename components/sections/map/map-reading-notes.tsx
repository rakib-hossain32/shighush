import Link from "next/link";
import { ArrowUpRight, FileSearch, Layers3, Scale } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { mapEyebrowClass, mapHeadingClass } from "./map-styles";
import { MutedText } from "@/components/sections/shared/section-primitives";

const notes = [
  {
    icon: Layers3,
    badge: "ডেটা ব্যাখ্যা",
    title: "এলাকা ≠ অভিযোগকারীর অবস্থান",
    description:
      "ম্যাপে শুধু ঘটনার সাথে প্রাসঙ্গিক ইউনিয়ন বা সেবা এলাকার সমষ্টিগত চিত্র দেখা যায়। বিন্দুগুলোর অবস্থান আনুমানিক রূপরেখা — প্রকৃত সীমানা বা দূরত্ব নয়। অভিযোগকারীর বাসস্থান বা ডিভাইসের জিপিএস তথ্য কখনোই ব্যবহৃত হয় না।",
  },
  {
    icon: FileSearch,
    badge: "সতর্কতা",
    title: "রিপোর্ট সংখ্যা চূড়ান্ত প্রমাণ নয়",
    description:
      "একটি এলাকায় বেশি রিপোর্ট মানে ওই অঞ্চলের নাগরিকরা বেশি সচেতন বা সক্রিয় হতে পারেন—এটি সরাসরি অপরাধের পরিমাপ হিসেবে ব্যবহার করবেন না।",
  },
  {
    icon: Scale,
    badge: "পরামর্শ",
    title: "তুলনা করার আগে পদ্ধতি পড়ুন",
    description:
      "প্রমাণের স্তর, সময়সীমা এবং প্রতিষ্ঠানের আকার বিবেচনা করে তথ্য পড়ুন। দুটি ভিন্ন ইউনিয়নে একই সংখ্যক রিপোর্ট থাকলেও গুরুত্ব ভিন্ন হতে পারে।",
  },
];

export function MapReadingNotes() {
  return (
    <section aria-label="ম্যাপ পড়ার নির্দেশনা" className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <span className={mapEyebrowClass}>তথ্য পড়ার নির্দেশনা</span>
          <h2 className={mapHeadingClass + " mt-1 text-xl"}>
            এই ম্যাপ পড়ার আগে জেনে নিন
          </h2>
        </div>
        <Button asChild size="sm" variant="outline">
          <Link href="/methodology">
            <span>পূর্ণ পদ্ধতি পড়ুন</span>
            <ArrowUpRight aria-hidden />
          </Link>
        </Button>
      </div>

      <div className="grid gap-3 md:grid-cols-3">
        {notes.map((note) => {
          const Icon = note.icon;
          return (
            <article
              className="space-y-2.5 border-2 border-border bg-card p-4 transition-colors hover:border-foreground sm:p-5"
              key={note.title}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="grid size-9 place-items-center border-2 border-foreground bg-background text-primary">
                  <Icon aria-hidden className="size-4" />
                </span>
                <Badge variant="outline">{note.badge}</Badge>
              </div>
              <h3 className="font-heading text-base font-black text-foreground">
                {note.title}
              </h3>
              <MutedText>
                {note.description}
              </MutedText>
            </article>
          );
        })}
      </div>
    </section>
  );
}
