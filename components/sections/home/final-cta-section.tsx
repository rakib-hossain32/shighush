import Link from "next/link";
import { ArrowUpRight, LockKeyhole, ShieldCheck, CheckCircle2, FileText } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { SectionContainer } from "@/components/sections/shared/section-primitives";

export function FinalCtaSection() {
  return (
    <section className="relative border-b-2 border-foreground bg-foreground text-background py-20 sm:py-24 lg:py-28 overflow-hidden">
      <SectionContainer>
        <div className="flex flex-col items-start justify-between gap-10 lg:flex-row lg:items-end">
          <div className="max-w-3xl">
            {/* Privacy Badge */}
            <Badge
              variant="outline"
              className="border-background/20 bg-background/10 px-3.5 py-1.5 text-background backdrop-blur-xs"
            >
              <LockKeyhole className="size-3.5 text-primary" />
              <span>নাম, ফোন বা অ্যাকাউন্ট ছাড়াই অভিযোগ জানানো যায়</span>
            </Badge>

            {/* Main Headline */}
            <h2 className="mt-6 text-3xl font-extrabold leading-tight sm:text-4xl lg:text-5xl tracking-tight text-background">
              আপনার অভিজ্ঞতাকে কেবল ক্ষোভ নয়,<br className="hidden sm:inline" />
              একটি প্রামাণ্য নথিতে রূপ দিন।
            </h2>

            <p className="mt-5 text-sm sm:text-base leading-relaxed text-background/80 max-w-2xl">
              ঘটনাটি যত ছোটই মনে হোক না কেন, তা নথিভুক্ত হওয়া জরুরি।
              সতর্কভাবে তথ্য দিন, Case ID ও Secret Token সংরক্ষণ করুন, আর
              শিবচরের নাগরিকদের সঙ্গে জবাবদিহিতার দাবিতে যোগ দিন।
            </p>

            {/* 3 Citizen Guarantees */}
            <div className="mt-8 flex flex-wrap items-center gap-6 text-xs sm:text-sm text-background/90">
              <span className="inline-flex items-center gap-2 font-medium">
                <CheckCircle2 className="size-4 text-primary" />
                কোনো পরিচয় বা ফোন নম্বর লাগবে না
              </span>
              <span className="inline-flex items-center gap-2 font-medium">
                <ShieldCheck className="size-4 text-primary" />
                Case ID ও Secret Token দিয়ে অগ্রগতি দেখুন
              </span>
              <span className="inline-flex items-center gap-2 font-medium">
                <FileText className="size-4 text-primary" />
                আপলোডের আগে মুখ/স্বাক্ষর নিজে ঢেকে দিন
              </span>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-col flex-wrap sm:flex-row items-stretch sm:items-center lg:justify-end gap-4 shrink-0 w-full lg:w-auto">
            <Button
              asChild
              size="lg"
              className="shadow-[4px_4px_0_var(--background)]"
            >
              <Link href="/report/new">
                <span>অভিযোগ নথিভুক্ত করুন</span>
                <ArrowUpRight className="size-5 transition-transform group-hover/button:translate-x-0.5 group-hover/button:-translate-y-0.5" />
              </Link>
            </Button>

            <Button
              asChild
              variant="outline"
              size="lg"
              className="border-background/40 bg-transparent text-sm text-background shadow-none hover:border-background hover:bg-background/10 hover:text-background"
            >
              <Link href="/track">কেস ট্র্যাক করুন</Link>
            </Button>

            <Button
              asChild
              variant="ghost"
              size="lg"
              className="text-sm text-background hover:bg-background/10 hover:text-background"
            >
              <Link href="/safety">নিরাপত্তা নীতি জানুন</Link>
            </Button>
          </div>
        </div>
        <p className="mt-10 text-xs text-background/70">
          শিঘুষ জরুরি সেবা নয় — জরুরি বিপদে ৯৯৯, দুদক হটলাইনে ১০৬
          নম্বরে কল করুন।
        </p>
      </SectionContainer>
    </section>
  );
}
