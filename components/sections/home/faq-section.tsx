import Link from "next/link";
import {
  HelpCircle,
  ShieldCheck,
  MessageSquareShare,
  ArrowUpRight,
  FileQuestion,
} from "lucide-react";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";
import { HomeSection, MutedChip, SectionHeading } from "./home-shared";
import { SectionCard, SectionContainer, StrongText } from "@/components/sections/shared/section-primitives";

const faqs = [
  {
    id: "privacy",
    question: "আমার নাম, ফোন নম্বর বা পরিচয় কি কোনো কর্মকর্তা বা পুলিশ জানতে পারবে?",
    answer:
      "না, কোনো অবস্থাতেই নয়। শিঘুষ প্ল্যাটফর্মে রিপোর্ট দাখিলের জন্য কোনো নাম, মোবাইল নম্বর, ইমেইল বা NID কার্ডের তথ্য দেওয়ার প্রয়োজন হয় না। এছাড়া কোনো প্রমাণ বা ছবি আপলোড করা হলে তাতে থাকা মুখমণ্ডল, স্বাক্ষর বা ব্যক্তিগত সংবেদনশীল অংশ রিভিউয়ার টিম সতর্কতার সাথে মাস্ক (ঢেকে) করে দেয়। আমাদের ডাটাবেজেও কোনো আইপি বা ব্যক্তিগত পরিচিতি সংরক্ষিত থাকে না।",
    badge: "নিরাপত্তা ও গোপনীয়তা",
  },
  {
    id: "evidence",
    question: "আমার কাছে কোনো ছবি বা অডিও রেকর্ড না থাকলে কি অভিযোগ করা যাবে?",
    answer:
      "হ্যাঁ, অবশ্যই করা যাবে। আপনার ঘটনাটি ‘অযাচাইকৃত নাগরিক বিবরণ’ ক্যাটাগরিতে অন্তর্ভুক্ত হবে। বাস্তব তথ্য দিয়ে ঘটনা বিস্তারিত লিখলে পরবর্তীতে একই দপ্তরের বিরুদ্ধে অন্য কারো অনুরূপ অভিযোগ বা প্রমাণ পাওয়া গেলে নথিটি স্বয়ংক্রিয়ভাবে অধিকতর বিশ্বাসযোগ্যতা পায়।",
    badge: "প্রমাণের স্তর",
  },
  {
    id: "right-to-reply",
    question: "কোনো দপ্তরের কর্মকর্তা বা কর্মচারী কি রিপোর্টের বিরুদ্ধে নিজের বক্তব্য দিতে পারবেন?",
    answer:
      "হ্যাঁ, শিঘুষ কাউকে একতরফাভাবে অভিযুক্ত করার প্ল্যাটফর্ম নয়। সংশ্লিষ্ট প্রতিষ্ঠান বা ব্যক্তি তাদের অফিশিয়াল ব্যাখ্যা বা আইনি নিষ্পত্তির তথ্য জানাতে চাইলে, প্ল্যাটফর্মে ‘দাপ্তরিক প্রতিক্রিয়া’ আকারে তা ওই নির্দিষ্ট নথির নিচে সুনির্দিষ্ট টাইমস্ট্যাম্পসহ উন্মুক্তভাবে প্রদর্শন করা হয়।",
    badge: "নিরপেক্ষতা নীতি",
  },
  {
    id: "false-reports",
    question: "ব্যক্তিগত শত্রুতা বা কাউকে ব্ল্যাকমেইল করার উদ্দেশ্যে মিথ্যা রিপোর্ট প্রতিরোধে কী ব্যবস্থা আছে?",
    answer:
      "আমাদের নিরপেক্ষ রিভিউয়ার দল প্রকাশের আগে প্রতিটি রিপোর্ট পুঙ্খানুপুঙ্খভাবে যাচাই করে। অশালীন ভাষা, ব্যক্তিগত আক্রোশ বা যাচাইহীন গুরুতর অভিযোগ সরাসরি বাতিল করা হয়। এছাড়া ভুল বা উদ্দেশ্যপ্রণোদিত তথ্যের ক্ষেত্রে যে কেউ ‘আপিল ও সংশোধন’ ফর্মের মাধ্যমে লিখিত দাবি পাঠাতে পারেন।",
    badge: "নীতিগত ফিল্টারিং",
  },
  {
    id: "tracking",
    question: "রিপোর্ট জমা দেওয়ার পর সেটির অগ্রগতি কীভাবে অনুসরণ বা ট্র্যাক করব?",
    answer:
      "রিপোর্ট জমা দেওয়ার সাথে সাথে আপনি স্ক্রিনে একটি ইউনিক ‘Case ID’ এবং একটি অত্যন্ত গোপনীয় ‘Secret Token’ পাবেন। এই দুটি তথ্য নিজের কাছে সেভ করে রাখুন। ওয়েবসাইটের ‘কেস ট্র্যাক’ অপশনে গিয়ে এই কোড দুটি দিলেই আপনার রিপোর্টটির বর্তমান অবস্থা ও মডারেশন আপডেট দেখতে পাবেন।",
    badge: "কেস ট্র্যাকিং",
  },
  {
    id: "affiliation",
    question: "শিঘুষ কি কোনো রাজনৈতিক দল বা সরকারি দপ্তরের সাথে যুক্ত?",
    answer:
      "না। শিঘুষ সম্পূর্ণ অরাজনৈতিক, স্বাধীন এবং নিরপেক্ষ নাগরিক প্রযুক্তি প্ল্যাটফর্ম। শিবচরের সাধারণ নাগরিকদের সেবামূলক অধিকার ও জবাবদিহিতা প্রতিষ্ঠার লক্ষ্যেই এটি স্থানীয় প্রযুক্তিবিদ ও সচেতন নাগরিকদের দ্বারা পরিচালিত।",
    badge: "স্বাধীন নাগরিক উদ্যোগ",
  },
];

export function FaqSection() {
  return (
    <HomeSection id="faq" spacing="large">
      <SectionContainer>
        <div className="grid gap-12 lg:grid-cols-[0.85fr_1.15fr] lg:items-start">
          {/* Left Column: Context & Support Card */}
          <div className="lg:sticky lg:top-28">
            <SectionHeading
              icon={HelpCircle}
              eyebrow="১১ — সচরাচর জিজ্ঞাসা / নাগরিক সহায়িকা"
              title={
                <>
                  আপনার মনে যত প্রশ্ন,<br className="hidden sm:inline" />
                  স্বচ্ছ ও স্পষ্ট উত্তর।
                </>
              }
              description="নাগরিক হিসেবে আপনার নিরাপত্তা, রিপোর্টের সত্যতা যাচাই এবং আইনগত অধিকার সম্পর্কিত সাধারণ প্রশ্নগুলোর সরাসরি উত্তর এখানে দেওয়া হয়েছে।"
            />

            {/* Support Card */}
            <SectionCard flush className="mt-8 gap-0 p-6">
              <div className="flex items-center gap-3">
                <div className="grid size-10 place-items-center bg-primary/10 text-primary border border-primary/30">
                  <MessageSquareShare className="size-5" />
                </div>
                <div>
                  <StrongText as="h3">
                    আরও কোনো প্রশ্ন বা বিশেষ আপিল আছে?
                  </StrongText>
                  <p className="text-xs text-muted-foreground">
                    আমরা নিরপেক্ষভাবে প্রতিটি বিষয়ে সহায়তা করি।
                  </p>
                </div>
              </div>

              <div className="mt-5 flex flex-col gap-2.5 border-t border-border/70 pt-4">
                <Button
                  asChild
                  variant="ghost"
                  size="sm"
                  className="w-full justify-between px-2 text-xs"
                >
                  <Link href="/safety">
                    <span className="flex items-center gap-2">
                      <ShieldCheck className="size-3.5 text-primary" />
                      সম্পূর্ণ নিরাপত্তা ও সুরক্ষা গাইডলাইন
                    </span>
                    <ArrowUpRight className="size-3.5" />
                  </Link>
                </Button>

                <Button
                  asChild
                  variant="ghost"
                  size="sm"
                  className="w-full justify-between px-2 text-xs"
                >
                  <Link href="/appeal">
                    <span className="flex items-center gap-2">
                      <FileQuestion className="size-3.5 text-primary" />
                      নথির বিরুদ্ধে আপিল বা সংশোধন ফরম
                    </span>
                    <ArrowUpRight className="size-3.5" />
                  </Link>
                </Button>
              </div>
            </SectionCard>
          </div>

          {/* Right Column: shadcn Accordion (Base UI; value is an array) */}
          <Accordion
            defaultValue={["privacy"]}
            className="space-y-3 border-0 bg-transparent shadow-none"
          >
            {faqs.map((faq) => (
              <AccordionItem
                key={faq.id}
                value={faq.id}
                className="border-2 border-border bg-card/40 transition-all duration-200 last:border-b-2 hover:border-foreground/50 data-open:border-foreground data-open:bg-card data-open:shadow-hard"
              >
                <AccordionTrigger className="items-start p-5 hover:bg-transparent sm:p-6">
                  <span className="space-y-1.5 text-left">
                    <MutedChip className="px-2">{faq.badge}</MutedChip>
                    <span className="block text-base font-bold text-foreground sm:text-lg">
                      {faq.question}
                    </span>
                  </span>
                </AccordionTrigger>
                <AccordionContent className="border-t border-border px-5 pt-3 pb-5 sm:px-6 sm:pb-6">
                  <p className="text-xs leading-relaxed text-muted-foreground sm:text-sm sm:leading-7">
                    {faq.answer}
                  </p>
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </div>
      </SectionContainer>
    </HomeSection>
  );
}
