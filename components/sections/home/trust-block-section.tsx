import { ShieldCheck } from "lucide-react";
import { HomeSection, HomeSubHeading } from "./home-shared";
import { SectionHeader } from "./section-header";
import { PrinciplesGrid } from "./platform-intro-section";
import { VerificationGrid } from "./verification-section";
import { SectionContainer } from "@/components/sections/shared/section-primitives";

/**
 * Section ০৩ — one trust block: platform principles + the four
 * verification levels, previously split across sections ০৩ and ০৯.
 */
export function TrustBlockSection() {
  return (
    <HomeSection tone="card">
      <SectionContainer>
        <SectionHeader
          badgeIcon={ShieldCheck}
          badgeText="০৩ — বিশ্বাসের ভিত্তি / নীতি ও যাচাই"
          title={
            <>
              শুধু অভিযোগ জমা নয়,
              <br className="hidden sm:inline" />
              একটি প্রামাণ্য নাগরিক রেকর্ড।
            </>
          }
          description="নাম ছাড়া জমা দেওয়া যায়, কিন্তু ঝুঁকি কখনো শূন্য নয়। প্রতিটি নথিতে যাচাইয়ের স্তর স্পষ্ট লেবেলে থাকে, যাতে নাগরিক বক্তব্য আর যাচাই করা তথ্য আলাদা করে পড়া যায়।"
          action={{
            href: "/safety",
            label: "নিরাপত্তা ও সতর্কতা পড়ুন",
          }}
        />

        <HomeSubHeading title="মৌলিক নীতিমালা" className="mt-10 sm:mt-14" />
        <PrinciplesGrid />

        <HomeSubHeading
          title="যাচাইয়ের চারটি স্তর"
          description="প্রতিটি নথি তার প্রমাণের গভীরতা অনুযায়ী চারটি স্তরের একটিতে চিহ্নিত থাকে। স্তর যত উঁচু, স্বাধীন সমর্থন তত বেশি — তবে কোনো স্তরই আদালতের চূড়ান্ত রায় নয়।"
          className="mt-12 sm:mt-16"
        />
        <VerificationGrid />
      </SectionContainer>
    </HomeSection>
  );
}
