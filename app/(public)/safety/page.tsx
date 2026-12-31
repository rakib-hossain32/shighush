import type React from "react";
import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  EyeOff,
  FileCheck,
  FileWarning,
  HeartHandshake,
  Lock,
  Shield,
  ShieldAlert,
  ShieldCheck,
  UserX,
  type LucideIcon,
} from "lucide-react";

import { PageFrame } from "@/components/page-frame";
import { QuickExitButton } from "@/components/quick-exit-button";
import {
  EditorialHeading,
  EditorialIconTile,
  EditorialToc,
  editorialBodyClass,
} from "@/components/sections/editorial";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { createPageMetadata } from "@/lib/seo";
import { CtaCard } from "../_shared/page-primitives";
import { cn } from "@/lib/utils";

export const metadata = createPageMetadata({
  title: "অভিযোগকারীর নিরাপত্তা ও সুরক্ষা নীতি",
  description:
    "পরিচয় না দিয়েই কীভাবে শিবচরে নাগরিক প্রতিবেদন জমা দেবেন এবং নিজের সুরক্ষায় কী সতর্কতা নেবেন, তা বিস্তারিত জানুন।",
  path: "/safety",
});

interface Guarantee {
  icon: LucideIcon;
  title: string;
  description: string;
}

const guarantees: Guarantee[] = [
  {
    icon: EyeOff,
    title: "পরিচয় বাধ্যতামূলক নয়",
    description:
      "অভিযোগ জানাতে নাম, ফোন নম্বর, ইমেইল বা অ্যাকাউন্টের প্রয়োজন নেই। নিজের পরিচয় নিজে লিখে দেবেন না।",
  },
  {
    icon: FileCheck,
    title: "মেটাডাটা সতর্কতা",
    description:
      "ছবির EXIF ডেটা (GPS স্থানাঙ্ক, ক্যামেরা মডেল) স্বয়ংক্রিয়ভাবে মোছা হয় না। আপলোডের আগে নিজে যাচাই করে সংবেদনশীল অংশ ঢেকে দিন।",
  },
  {
    icon: Lock,
    title: "গোপন টোকেন",
    description:
      "কেস ট্র্যাকিংয়ের জন্য জমা দেওয়ার পর একটি গোপন Secret Token দেওয়া হয়। এটি পাসওয়ার্ডের মতোই গোপন রাখুন — URL-এ এটি কখনো পাঠানো হয় না।",
  },
];

interface Pillar {
  icon: LucideIcon;
  tag: string;
  title: string;
  description: string;
  dos: string[];
  donts: string[];
}

const securityPillars: Pillar[] = [
  {
    icon: UserX,
    tag: "পরিচয় সুরক্ষা",
    title: "পরিচয় না দিয়েই জমা দিন",
    description:
      "প্ল্যাটফর্মে নাগরিক প্রতিবেদন জমা দিতে কোনো নাম, অ্যাকাউন্ট, ফোন নম্বর বা জাতীয় পরিচয়পত্রের প্রয়োজন নেই।",
    dos: [
      "ঘটনার স্থান, সময় ও সরকারি দফতরের নাম স্পষ্টভাবে উল্লেখ করুন",
      "ব্যক্তিগত যোগাযোগের তথ্য ছাড়াই জমা দিন",
    ],
    donts: [
      "নিজের নাম, বাসার ঠিকানা বা পরিবারের পরিচয় লিখবেন না",
      "অভিযোগের মধ্যে নিজের কোনো ব্যক্তিগত নথিপত্র যুক্ত করবেন না",
    ],
  },
  {
    icon: FileWarning,
    tag: "মেটাডাটা সুরক্ষা",
    title: "প্রমাণের মেটাডাটা ও ছবি মাস্কিং",
    description:
      "ছবি বা স্ক্যান ফাইলে স্বয়ংক্রিয়ভাবে গোপন তথ্য লুকিয়ে থাকতে পারে। প্রকাশের আগে এগুলো মুছে নেওয়া জরুরি।",
    dos: [
      "সংযুক্ত ছবিতে স্বাক্ষর, মুখাবয়ব ও কিউআর কোড ব্লার বা মাস্ক করুন",
      "ছবি দেওয়ার আগে নিজে মুখ, স্বাক্ষর ও নম্বর ঢেকে দিন — EXIF/GPS স্বয়ংক্রিয়ভাবে মোছা হয় না",
    ],
    donts: [
      "ব্যাংক অ্যাকাউন্ট বা চেকের মূল নম্বর উন্মুক্ত রাখবেন না",
      "অপ্রাসঙ্গিক কারও ব্যক্তিগত নথি আপলোড করবেন না",
    ],
  },
  {
    icon: HeartHandshake,
    tag: "তথ্যভিত্তিক ভাষা",
    title: "শান্ত ও তথ্যভিত্তিক ভাষা",
    description:
      "আবেগ বা উত্তেজনার ভাষা প্রতিবেদনের বিশ্বাসযোগ্যতা কমায়। নিরপেক্ষ, তথ্যভিত্তিক বর্ণনা পর্যালোচনায় সহায়ক হয়।",
    dos: [
      "সুনির্দিষ্ট দাবিকৃত টাকার অঙ্ক ও ঘুষ চাওয়ার প্রক্রিয়া বর্ণনা করুন",
      "ঘটনাক্রম ও সাক্ষীর উপস্থিতি (যদি থাকে) শান্তভাবে তুলে ধরুন",
    ],
    donts: [
      "গালিগালাজ, ব্যক্তিগত কুৎসা বা হুমকি প্রদর্শন পরিহার করুন",
      "অযাচাইকৃত অনুমানের ভিত্তিতে কাউকে একক অপরাধী ঘোষণা করবেন না",
    ],
  },
  {
    icon: Lock,
    tag: "ডিজিটাল ট্রেস",
    title: "ব্রাউজার ও নেটওয়ার্ক সতর্কতা",
    description:
      "আপনার স্থানীয় ডিভাইস বা ওয়াইফাই নেটওয়ার্কে যাতে কোনো প্রমাণ না থাকে, তার জন্য কিছু সতর্কতা অবলম্বন করুন।",
    dos: [
      "প্রাইভেট/ইনকগনিটো উইন্ডোতে ফর্ম পূরণ করতে পারেন",
      "প্রাপ্ত Case ID ও Secret Token নিরাপদে আলাদা স্থানে লিখে রাখুন",
    ],
    donts: [
      "অফিসের কম্পিউটার বা মনিটর করা পাবলিক ওয়াইফাই ব্যবহার না করাই ভালো",
      "প্রাপ্ত গোপন টোকেন কোনো সামাজিক যোগাযোগ মাধ্যমে শেয়ার করবেন না",
    ],
  },
];

const publicRows = [
  { label: "সরকারি প্রতিষ্ঠানের নাম", example: "যেমন: শিবচর ভূমি অফিস" },
  { label: "অনিয়মের বিভাগ ও প্রকৃতি", example: "যেমন: অতিরিক্ত অর্থ দাবি" },
  { label: "ঘটনাস্থল ও ইউনিয়ন", example: "যেমন: শিবচর পৌরসভা" },
  { label: "প্রাসঙ্গিক প্রমাণপত্র", example: "মডারেটর-অনুমোদিত মূল ফাইল (নিজে ঢেকে দেওয়া রশিদ/মেমো)" },
];

const redactedRows = [
  { label: "অভিযোগকারীর নাম ও ঠিকানা", stamp: "REDACTED" },
  { label: "ফোন নম্বর ও ইমেইল আইডি", stamp: "REDACTED" },
  { label: "এনআইডি, ব্যাংক কার্ড বা মুখাবয়ব", stamp: "REDACTED" },
  { label: "অভিযোগকারীর পরিচয়-তথ্য", stamp: "NOT PUBLISHED" },
];

const faqs = [
  {
    value: "identity",
    question: "রিপোর্ট করতে কি নাম বা ফোন নম্বর দিতেই হবে?",
    answer:
      "না। নাম, ফোন নম্বর, ইমেইল বা অ্যাকাউন্ট ছাড়াই রিপোর্ট জমা দেওয়া যায়। তবে নিজের পরিচয় বর্ণনার মধ্যে লিখে দিলে তা প্রকাশের আগে ফিল্টার করা হলেও ঝুঁকি থেকে যায় — তাই পরিচয়-তথ্য একেবারেই লিখবেন না।",
  },
  {
    value: "token",
    question: "Secret Token হারিয়ে ফেললে কী হবে?",
    answer:
      "টোকেনটি একবারই দেখানো হয়, কিন্তু এককালীন নয় — এর মেয়াদ নেই এবং ফাঁস হলে বদলানো যায় না। এটি URL-এ পাঠানো হয় না। জমা দেওয়ার পর নিরাপদ আলাদা জায়গায় লিখে রাখুন, কারও সঙ্গে শেয়ার করবেন না। ট্র্যাকে ব্যবহারের পর এটি ব্রাউজারে ৭ দিনের httpOnly কুকিতে থাকতে পারে — শেয়ার করা ডিভাইসে সতর্ক থাকুন।",
  },
  {
    value: "exif",
    question: "ছবি আপলোড করলে কি মেটাডাটা নিজে থেকে মুছে যায়?",
    answer:
      "না, ছবির EXIF ডেটা (GPS স্থানাঙ্ক, ক্যামেরা মডেল) স্বয়ংক্রিয়ভাবে মোছা হয় না। আপলোডের আগে নিজে মুখ, স্বাক্ষর, কিউআর কোড ও নম্বর ঢেকে বা ব্লার করে দিন।",
  },
  {
    value: "appeal",
    question: "কোনো তথ্য ভুল প্রকাশিত হলে কী করা যাবে?",
    answer:
      "প্রকাশিত নথির বিরুদ্ধে আপিল / সংশোধনী অনুরোধ জানানো যায় (একই নথিতে একসঙ্গে একটি সক্রিয় আপিল); প্রতিষ্ঠানের জবাব স্টাফ যাচাই করে যুক্ত করেন। প্রকাশিত নথি অপরাধের চূড়ান্ত প্রমাণ বা আদালতের রায় নয়।",
  },
];

function GuidancePanel({
  tone,
  items,
}: {
  tone: "do" | "dont";
  items: string[];
}) {
  const isDo = tone === "do";
  const Icon = isDo ? CheckCircle2 : ShieldAlert;
  return (
    <div
      className={cn(
        "border-2 p-3.5 sm:p-4",
        isDo
          ? "border-success/40 bg-success/10"
          : "border-destructive/40 bg-destructive/10",
      )}
    >
      <p
        className={cn(
          "flex items-center gap-1.5 text-sm font-bold",
          isDo ? "text-success" : "text-destructive",
        )}
      >
        <Icon aria-hidden="true" className="size-4 shrink-0" />
        {isDo ? "করণীয়" : "বর্জনীয়"}
        <span className="font-mono text-xs">{isDo ? "(DO)" : "(DON'T)"}</span>
      </p>
      <ul className="mt-2 list-disc space-y-1.5 pl-5 text-sm leading-6 text-muted-foreground marker:text-current">
        {items.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
    </div>
  );
}

/** Anchored editorial section; scroll offset clears the sticky header. */
function SafetySection({
  id,
  children,
}: {
  id: string;
  children: React.ReactNode;
}) {
  return (
    <section className="scroll-mt-24 space-y-6" id={id}>
      {children}
    </section>
  );
}

export default function SafetyPage() {
  return (
    <PageFrame
      badgeText="নাম ছাড়াই অভিযোগ"
      breadcrumbs={[{ label: "নিরাপত্তা নীতি" }]}
      copy="শিঘুষে নাম, ফোন বা অ্যাকাউন্ট ছাড়াই অভিযোগ জানানো যায়। তবে কোনো ব্যবস্থাই ঝুঁকি শূন্য করতে পারে না — নিচের সতর্কতাগুলো মেনে চললে আপনার ঝুঁকি অনেক কমবে।"
      eyebrow="নিরাপত্তা নির্দেশিকা / নাগরিক সুরক্ষা"
      title="সাহসী হোন, সতর্কও থাকুন"
      action={
        <div className="flex flex-wrap items-center gap-2.5">
          <Button asChild>
            <Link href="/report/new">
              <ShieldCheck aria-hidden="true" />
              <span>রিপোর্ট করুন</span>
            </Link>
          </Button>
          <QuickExitButton />
        </div>
      }
    >
      <p className="-mt-2 text-xs leading-6 text-muted-foreground">
        “দ্রুত প্রস্থান” শুধু বর্তমান পাতাটি বদলে দেয় — ব্রাউজারের আগের
        ইতিহাস মুছে যায় না। শেয়ার করা ডিভাইসে প্রাইভেট/ইনকগনিটো উইন্ডো
        ব্যবহার করুন।
      </p>
      <div className="space-y-10 sm:space-y-14">
        <EditorialToc
          items={[
            { href: "#guarantees", label: "মূল সুরক্ষা" },
            { href: "#pillars", label: "৪টি স্তম্ভ" },
            { href: "#transparency", label: "কী প্রকাশ হয়" },
            { href: "#faq", label: "সাধারণ প্রশ্ন" },
          ]}
        />

        {/* Core guarantees */}
        <section id="guarantees" className="scroll-mt-24">
          <div className="grid gap-4 sm:grid-cols-3">
            {guarantees.map((item) => (
              <Card
                key={item.title}
                className="transition-transform duration-200 hover:-translate-y-0.5"
              >
                <CardHeader>
                  <EditorialIconTile>
                    <item.icon aria-hidden="true" className="size-5" />
                  </EditorialIconTile>
                  <CardTitle className="mt-2">{item.title}</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className={editorialBodyClass}>
                    {item.description}
                  </p>
                </CardContent>
              </Card>
            ))}
          </div>
        </section>

        {/* Four security pillars */}
        <SafetySection id="pillars">
          <EditorialHeading
            eyebrow="Core Protocols"
            title="নাগরিক নিরাপত্তার ৪টি মৌলিক স্তম্ভ"
            aside={
              <p className="text-sm font-medium text-muted-foreground">
                প্রতিটি নিয়ম আপনার ঝুঁকি কমাতে সাহায্য করে
              </p>
            }
          />
          <div className="grid gap-4 sm:gap-6 md:grid-cols-2">
            {securityPillars.map((pillar, index) => (
              <Card
                key={pillar.title}
                className="transition-transform duration-200 hover:-translate-y-0.5"
              >
                <CardHeader>
                  <div className="flex items-center justify-between gap-3">
                    <Badge variant="secondary">{pillar.tag}</Badge>
                    <span className="font-mono text-sm font-bold text-muted-foreground">
                      {String(index + 1).padStart(2, "0")} / ০৪
                    </span>
                  </div>
                  <div className="mt-3 flex items-start gap-3.5">
                    <EditorialIconTile>
                      <pillar.icon aria-hidden="true" className="size-5" />
                    </EditorialIconTile>
                    <div className="min-w-0">
                      <CardTitle className="text-lg">{pillar.title}</CardTitle>
                      <p className={cn(editorialBodyClass, "mt-1.5")}>
                        {pillar.description}
                      </p>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="mt-auto grid gap-3">
                  <GuidancePanel tone="do" items={pillar.dos} />
                  <GuidancePanel tone="dont" items={pillar.donts} />
                </CardContent>
              </Card>
            ))}
          </div>
        </SafetySection>

        {/* What is published vs redacted */}
        <SafetySection id="transparency">
          <EditorialHeading
            eyebrow="Transparency in Practice"
            title="রিপোর্টে কী রাখা হয় বনাম কী গোপন করা হয়"
            description="আমাদের মডারেশন টিম প্রতিটি রিপোর্ট প্রকাশের আগে ব্যক্তিগত তথ্য ফিল্টার করে।"
          />
          <div className="grid gap-4 sm:gap-6 lg:grid-cols-2">
            <Card>
              <CardHeader>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <CardTitle className="flex items-center gap-2.5">
                    <span aria-hidden="true" className="size-2.5 bg-success" />
                    যা প্রকাশ্যে প্রদর্শিত হবে (পাবলিক)
                  </CardTitle>
                  <Badge>স্বচ্ছতা</Badge>
                </div>
              </CardHeader>
              <CardContent>
                <ul className="divide-y divide-border border-2 border-border">
                  {publicRows.map((row) => (
                    <li
                      key={row.label}
                      className="flex flex-col gap-0.5 bg-background px-3.5 py-3 sm:flex-row sm:items-center sm:justify-between sm:gap-4"
                    >
                      <span className="text-sm font-semibold text-foreground">
                        {row.label}
                      </span>
                      <span className="text-sm text-muted-foreground">
                        {row.example}
                      </span>
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <CardTitle className="flex items-center gap-2.5">
                    <span
                      aria-hidden="true"
                      className="size-2.5 bg-destructive"
                    />
                    যা প্রকাশ করা হয় না (রিডাক্টেড)
                  </CardTitle>
                  <Badge variant="destructive">সুরক্ষিত</Badge>
                </div>
              </CardHeader>
              <CardContent>
                <ul className="divide-y divide-destructive/20 border-2 border-destructive/30">
                  {redactedRows.map((row) => (
                    <li
                      key={row.label}
                      className="flex flex-wrap items-center justify-between gap-2 bg-destructive/5 px-3.5 py-3"
                    >
                      <span className="text-sm font-semibold text-foreground">
                        {row.label}
                      </span>
                      <Badge variant="destructive" className="font-mono">
                        {row.stamp}
                      </Badge>
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          </div>
        </SafetySection>

        {/* FAQ */}
        <SafetySection id="faq">
          <EditorialHeading
            eyebrow="Common Questions"
            title="সাধারণ প্রশ্নের উত্তর"
          />
          <Accordion defaultValue={["identity"]}>
            {faqs.map((faq) => (
              <AccordionItem key={faq.value} value={faq.value}>
                <AccordionTrigger className="px-4 text-base sm:px-6">
                  {faq.question}
                </AccordionTrigger>
                <AccordionContent className="px-4 sm:px-6">
                  <p className={cn(editorialBodyClass, "max-w-3xl")}>
                    {faq.answer}
                  </p>
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </SafetySection>

        {/* Legal reminder */}
        <Card className="bg-secondary/50">
          <CardContent className="flex items-start gap-4">
            <EditorialIconTile>
              <Shield aria-hidden="true" className="size-5" />
            </EditorialIconTile>
            <div>
              <h2 className="font-heading text-base font-bold text-foreground">
                আইনি ও নৈতিক অনুস্মারক
              </h2>
              <p className={cn(editorialBodyClass, "mt-1.5 max-w-3xl")}>
                শিঘুষ একটি স্বাধীন নাগরিক তথ্যভাণ্ডার। এখানে প্রকাশিত কোনো নথি
                অপরাধের চূড়ান্ত প্রমাণ বা আদালতের রায় নয়। কোনো প্রতিষ্ঠান বা
                ব্যক্তির ভুল তথ্যে আপত্তি থাকলে প্রাতিষ্ঠানিক জবাব যুক্ত করার বা{" "}
                <Link
                  href="/appeal"
                  className="font-bold text-primary underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                >
                  আপিল / সংশোধনী অনুরোধ
                </Link>{" "}
                জানানোর পূর্ণ অধিকার রয়েছে।
              </p>
            </div>
          </CardContent>
        </Card>

        <CtaCard
          description="আপনার ৫ মিনিটের অবদান শিবচরে নাগরিক সেবায় স্বচ্ছতা আনতে সাহায্য করবে।"
          title="নাগরিক প্রতিবেদন দিতে প্রস্তুত?"
        >
          <Button asChild>
            <Link href="/report/new">
              <span>নতুন রিপোর্ট শুরু করুন</span>
              <ArrowRight aria-hidden="true" />
            </Link>
          </Button>
          <Button asChild variant="outline">
            <Link href="/track">পূর্বের কেস ট্র্যাক করুন</Link>
          </Button>
        </CtaCard>
      </div>
    </PageFrame>
  );
}
