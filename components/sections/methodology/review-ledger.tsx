import {
  Check,
  EyeOff,
  FileCheck2,
  MessageSquareText,
  SearchCheck,
  Users,
  type LucideIcon,
} from "lucide-react";

import {
  EditorialHeading,
  EditorialIconTile,
  editorialBodyClass,
} from "@/components/sections/editorial";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

interface ReviewStep {
  step: string;
  title: string;
  subtitle: string;
  icon: LucideIcon;
  tag: string;
  description: string;
  points: string[];
}

const reviewSteps: ReviewStep[] = [
  {
    step: "০১",
    title: "গোপনীয়তা ও ব্যক্তিগত তথ্য ফিল্টার (PII Scrubbing)",
    subtitle: "সবার আগে নাগরিক নিরাপত্তা",
    icon: EyeOff,
    tag: "PII-শনাক্তকরণ + মানব পর্যালোচনা",
    description:
      "প্রকাশের আগে মডারেটর প্রকাশযোগ্য সংস্করণ থেকে সংবেদনশীল ব্যক্তিগত তথ্য (ফোন নম্বর, এনআইডি, ঠিকানা ইত্যাদি) বাদ দেন; স্বয়ংক্রিয় PII-শনাক্তকরণ শুধু সতর্ক করে, নিজে কিছু মোছে বা মাস্ক করে না। মূল বিবরণ শুধু মডারেশন টিমের কাছে সংরক্ষিত থাকে, প্রকাশিত হয় না — তাই নিজের পরিচয় লিখেই দেবেন না।",
    points: [
      "ছবির EXIF মেটাডাটা (GPS স্থানাঙ্ক) স্বয়ংক্রিয়ভাবে মোছা হয় না এবং মুখ/স্বাক্ষর ঢাকার কোনো টুল নেই — আপলোডের আগেই নিজে ঢেকে দিন",
      "আপিল/ফ্ল্যাগে দেওয়া যোগাযোগের ইমেইল শুধু স্টাফের কাছে সংরক্ষিত থাকে, প্রকাশিত হয় না",
    ],
  },
  {
    step: "০২",
    title: "প্রমাণ ও পারিপার্শ্বিকতা যাচাই (Evidence Review)",
    subtitle: "তথ্যের ভিত্তি নিশ্চিতকরণ",
    icon: SearchCheck,
    tag: "মানব মডারেটর",
    description:
      "সংযুক্ত রসিদ, চালানপত্র, অডিও-ভিডিও ক্লিপ বা সরকারি আদেশনামার সত্যতা ও সংশ্লিষ্ট দফতরের সঙ্গে সামঞ্জস্য খতিয়ে দেখা হয়। প্রমাণ না থাকলেও প্রতিবেদন সংরক্ষণ করা হয় কিন্তু যাচাই স্তর 'অযাচাইকৃত' থাকে।",
    points: [
      "সরকারি ফি জানা থাকলে দাবিকৃত অতিরিক্ত টাকার সঙ্গে মিলিয়ে দেখা হতে পারে",
      "একই দফতর নিয়ে অন্য প্রতিবেদন আছে কিনা মডারেটর দেখতে পারেন — কোনো স্বয়ংক্রিয় মিল-শনাক্তকরণ নেই",
    ],
  },
  {
    step: "০৩",
    title: "নিরপেক্ষ ও শান্ত ভাষায় রূপান্তর (Neutral Tone)",
    subtitle: "আইনি ও তথ্যভিত্তিক মানদণ্ড",
    icon: FileCheck2,
    tag: "ভাষাগত মানদণ্ড",
    description:
      "আবেগী ভাষা, ব্যক্তিগত আক্রোশ, গালিগালাজ বা অপবাদমূলক বাক্য পরিহার করে প্রতিবেদনটিকে একটি পেশাদার নাগরিক নথির কাঠামো প্রদান করা হয়। কাউকে একতরফাভাবে দোষী সাব্যস্ত না করে শুধু ঘটনার বিবরণ লিপিবদ্ধ থাকে।",
    points: [
      "সংক্ষিপ্ত ও স্পষ্ট শিরোনাম নির্ধারণ করা হয় (যেমন: 'নামজারি আবেদন বাবদ অতিরিক্ত ফি দাবি')",
      "প্রকাশযোগ্য শিরোনাম, সারাংশ ও বিবরণ মডারেটর লেখেন; মূল জমা অভ্যন্তরীণ রেকর্ডে থাকে",
    ],
  },
  {
    step: "০৪",
    title: "প্রকাশ, প্রাতিষ্ঠানিক জবাব ও আপিল (Open Ledger)",
    subtitle: "দ্বিপাক্ষিক জবাবদিহিতা",
    icon: MessageSquareText,
    tag: "জনস্বার্থে উন্মুক্ত",
    description:
      "রিপোর্ট প্রকাশের পর সংশ্লিষ্ট প্রতিষ্ঠান আপিল/ইমেইলের মাধ্যমে জবাব পাঠাতে পারে; স্টাফ যাচাই করে তা নথির সঙ্গে যুক্ত করেন — সরাসরি পোস্ট করার সুবিধা নেই। তথ্য ভুল প্রমাণিত হলে পর্যালোচনা শেষে সংশোধন, সরানো বা আর্কাইভ করা হয়; সময় মডারেশন সক্ষমতার ওপর নির্ভর করে, তাৎক্ষণিক নয়।",
    points: [
      "প্রতিটি নথির সঙ্গে টাইমস্ট্যাম্প ও যাচাইকরণের স্তর স্পষ্ট চিহ্নিত থাকে",
      "প্রকাশিত নথির বিরুদ্ধে আপিল করা যায়; একই নথিতে একসঙ্গে একটি সক্রিয় আপিলই চলতে পারে",
    ],
  },
];

export function ReviewLedger() {
  return (
    <section id="review" className="scroll-mt-24 space-y-6">
      <EditorialHeading
        eyebrow="Publication Pipeline"
        title="প্রতিটি নাগরিক নথির ৪-স্তরের পর্যালোচনা"
        aside={
          <Badge variant="outline">
            <Users aria-hidden="true" />
            মানুষ দ্বারা পর্যালোচিত; স্বয়ংক্রিয় PII-শনাক্তকরণ শুধু সহায়ক
          </Badge>
        }
      />

      <ol className="grid list-none gap-4 p-0 sm:gap-6 md:grid-cols-2">
        {reviewSteps.map((step) => (
          <li key={step.step} className="flex">
            <Card className="w-full transition-transform duration-200 hover:-translate-y-0.5">
              <CardHeader>
                <div className="flex items-center justify-between gap-3">
                  <span className="font-heading text-3xl font-extrabold text-primary">
                    {step.step}
                  </span>
                  <Badge variant="secondary">{step.tag}</Badge>
                </div>
                <div className="mt-3 flex items-start gap-3.5">
                  <EditorialIconTile>
                    <step.icon aria-hidden="true" className="size-5" />
                  </EditorialIconTile>
                  <div className="min-w-0">
                    <CardTitle className="leading-snug">{step.title}</CardTitle>
                    <p className="mt-1 text-sm font-bold text-primary">
                      {step.subtitle}
                    </p>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="mt-auto space-y-4">
                <p className={editorialBodyClass}>
                  {step.description}
                </p>
                <ul className="space-y-2 border-2 border-border bg-background p-3.5 sm:p-4">
                  {step.points.map((point) => (
                    <li
                      key={point}
                      className="flex items-start gap-2.5 text-sm leading-6 text-foreground/85"
                    >
                      <Check
                        aria-hidden="true"
                        className="mt-1 size-4 shrink-0 text-primary"
                      />
                      <span>{point}</span>
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          </li>
        ))}
      </ol>
    </section>
  );
}
