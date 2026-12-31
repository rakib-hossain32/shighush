import {
  AlertTriangle,
  Clock,
  FileSearch,
  MessageSquareWarning,
  Shield,
  ShieldCheck,
  Zap,
} from "lucide-react";

import { CardContent } from "@/components/ui/card";
import { Eyebrow, MutedText, PanelHeader, PanelHeading, SectionCard, StatTile, StrongText } from "@/components/sections/shared/section-primitives";

const PROCESS_STEPS = [
  {
    icon: FileSearch,
    step: "১",
    title: "নথির Case ID প্রদান করুন",
    description:
      "যে প্রকাশিত নথি নিয়ে আপত্তি, তার শনাক্তকারী ID প্রদান করুন। রিপোর্টের শীর্ষে বা URL-এ এটি পাবেন।",
  },
  {
    icon: MessageSquareWarning,
    step: "২",
    title: "কারণ ও বিস্তারিত উল্লেখ করুন",
    description:
      "ভুল তথ্য, গোপনীয়তার ঝুঁকি বা প্রতিষ্ঠানের আনুষ্ঠানিক জবাব—কারণটি স্পষ্ট ও নিরপেক্ষভাবে বর্ণনা করুন।",
  },
  {
    icon: ShieldCheck,
    step: "৩",
    title: "গোপন পর্যালোচনা হবে",
    description:
      "মডারেশন টিম নথি ও আবেদন পর্যালোচনা করে সিদ্ধান্ত নেবে। আপিলটি প্রকাশ্যে দেখানো হয় না। প্রতিষ্ঠানের জবাব হলে স্টাফ যাচাই করে আলাদাভাবে নথিতে যুক্ত করেন।",
  },
];

const SERVICE_GUARANTEES = [
  {
    icon: Zap,
    label: "গোপনীয়তা ঝুঁকি",
    value: "আগে দেখার চেষ্টা",
    note: "ব্যক্তিগত তথ্য ফাঁসের আশঙ্কা থাকলে; সময়ের নিশ্চয়তা নেই",
    variant: "priority" as const,
  },
  {
    icon: Clock,
    label: "সাধারণ আবেদন",
    value: "পর্যালোচনাধীন",
    note: "সময় মডারেশন সক্ষমতার ওপর নির্ভর করে",
    variant: "default" as const,
  },
  {
    icon: Shield,
    label: "আপিলের গোপনীয়তা",
    value: "প্রকাশ্য নয়",
    note: "আপিল ওয়েবসাইটে প্রকাশ করা হয় না",
    variant: "secure" as const,
  },
];

const GUIDELINES = [
  {
    icon: ShieldCheck,
    title: "সত্য ও নিরপেক্ষ থাকুন",
    text: "শুধুমাত্র যাচাইযোগ্য তথ্য দিন। ব্যক্তিগত আক্রমণ এড়িয়ে চলুন।",
  },
  {
    icon: AlertTriangle,
    title: "ব্যক্তিগত তথ্য দেবেন না",
    text: "আপনার বা অন্যের ফোন নম্বর, NID, বা পূর্ণ নাম দেবেন না।",
  },
  {
    icon: FileSearch,
    title: "সূত্র উল্লেখ করুন",
    text: "ফাইল সংযুক্তির সুবিধা নেই — দাপ্তরিক নথির রেফারেন্স বা লিংক বিবরণে লিখুন।",
  },
];

export function AppealGuidanceRedesigned() {
  return (
    <aside className="space-y-5 lg:sticky lg:top-6 lg:self-start">
      {/* How it Works */}
      <SectionCard flush>
        <PanelHeader tone="soft" density="spacious">
          <Eyebrow>
            HOW IT WORKS
          </Eyebrow>
          <PanelHeading className="mt-1 sm:text-lg">
            আপিল প্রক্রিয়া কীভাবে কাজ করে
          </PanelHeading>
        </PanelHeader>
        <CardContent className="p-5 space-y-5">
          {PROCESS_STEPS.map((item) => {
            const Icon = item.icon;
            return (
              <div key={item.step} className="flex items-start gap-3">
                <StatTile className="size-9 px-0 py-0">
                  {item.step}
                </StatTile>
                <div className="space-y-1.5 flex-1">
                  <div className="flex items-center gap-2">
                    <Icon className="size-4 text-primary shrink-0" />
                    <StrongText>{item.title}</StrongText>
                  </div>
                  <MutedText size="small">
                    {item.description}
                  </MutedText>
                </div>
              </div>
            );
          })}
        </CardContent>
      </SectionCard>

      {/* Service Guarantees */}
      <SectionCard flush>
        <PanelHeader tone="soft" density="spacious">
          <Eyebrow>
            SERVICE PLEDGE
          </Eyebrow>
          <PanelHeading size="base" className="mt-1 text-sm sm:text-base">
            পরিষেবা প্রতিশ্রুতি
          </PanelHeading>
        </PanelHeader>
        <CardContent className="p-5 space-y-3">
          {SERVICE_GUARANTEES.map((g) => {
            const Icon = g.icon;
            const bgColor =
              g.variant === "priority"
                ? "bg-primary/10 border-primary"
                : g.variant === "secure"
                  ? "bg-success/10 border-success"
                  : "bg-muted/50 border-border";

            return (
              <div
                key={g.label}
                className={`flex items-center justify-between gap-3 border-2 p-3 ${bgColor}`}
              >
                <div className="flex items-center gap-2.5">
                  <Icon className="size-4 text-primary shrink-0" />
                  <div>
                    <p className="text-xs font-semibold text-foreground leading-tight">
                      {g.label}
                    </p>
                    <p className="text-[13px] text-muted-foreground">{g.note}</p>
                  </div>
                </div>
                <StatTile className="tabular-nums">
                  {g.value}
                </StatTile>
              </div>
            );
          })}
        </CardContent>
      </SectionCard>

      {/* Guidelines */}
      <SectionCard flush>
        <PanelHeader tone="soft" density="spacious">
          <Eyebrow>
            GUIDELINES
          </Eyebrow>
          <PanelHeading size="base" className="mt-1 text-sm sm:text-base">
            আবেদন করার নির্দেশিকা
          </PanelHeading>
        </PanelHeader>
        <CardContent className="p-5 space-y-4">
          {GUIDELINES.map((guideline) => {
            const Icon = guideline.icon;
            return (
              <div key={guideline.title} className="flex items-start gap-3">
                <div className="grid size-8 shrink-0 place-items-center border-2 border-foreground bg-primary/10">
                  <Icon className="size-4 text-primary" />
                </div>
                <div>
                  <StrongText as="h4" size="xs">{guideline.title}</StrongText>
                  <MutedText size="meta" className="mt-0.5">
                    {guideline.text}
                  </MutedText>
                </div>
              </div>
            );
          })}
        </CardContent>
      </SectionCard>

      {/* Privacy Notice */}
      <div className="border-2 border-primary bg-primary/10 p-4 shadow-hard-sm">
        <div className="flex items-start gap-2.5">
          <Shield className="size-5 text-primary shrink-0 mt-0.5" />
          <div>
            <h4 className="text-xs font-bold text-primary">আপিল প্রকাশ্য নয়</h4>
            <MutedText size="meta" className="mt-1">
              আপনার আপিল শুধুমাত্র মডারেশন টিম দেখবে। এটি কখনো ওয়েবসাইটে প্রকাশ করা হবে না এবং
              আপনার পরিচয় সুরক্ষিত রাখা হবে।
            </MutedText>
          </div>
        </div>
      </div>

      {/* Quick Tips */}
      <div className="border-2 border-foreground bg-muted/30 p-4 shadow-hard-sm">
        <StrongText as="h4" size="xs" className="uppercase tracking-wider mb-3">
          দ্রুত টিপস
        </StrongText>
        <ul className="space-y-2 text-[13px] text-muted-foreground">
          {[
            "রিপোর্টের URL বা শিরোনাম থেকে Case ID খুঁজে নিন",
            "সংক্ষিপ্ত ও স্পষ্ট ভাষায় লিখুন",
            "প্রমাণ থাকলে লিংক বা রেফারেন্স যুক্ত করুন",
            "ব্যক্তিগত আক্রমণ এড়িয়ে তথ্যে মনোনিবেশ করুন",
          ].map((tip) => (
            <li key={tip} className="flex items-start gap-2">
              <span aria-hidden="true" className="mt-0.5 font-bold text-primary">•</span>
              <span>{tip}</span>
            </li>
          ))}
        </ul>
      </div>
    </aside>
  );
}
