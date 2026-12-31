import Link from "next/link";
import type { LucideIcon } from "lucide-react";
import {
  ArrowUpRight,
  Building2,
  ExternalLink,
  Globe,
  Layers,
  MapPin,
  MessageSquareText,
  ShieldAlert,
  Tag,
} from "lucide-react";

import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { CardContent } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import {
  INSTITUTION_CATEGORY_META,
  INSTITUTION_TYPE_META,
  OFFICE_LEVEL_META,
} from "@/lib/domain/enums";
import { areaName, DISTRICT_BN } from "@/lib/domain/geo";
import { formatBnCount } from "@/lib/format";
import type {
  Institution,
  InstitutionResponse,
} from "@/services/_shared/types";
import { PanelHeader, PanelTitle, SectionCard } from "@/components/sections/shared/section-primitives";


/** One dossier row: muted icon label above a bold value. */
function InfoRow({
  icon: Icon,
  label,
  children,
}: {
  icon: LucideIcon;
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="grid gap-1">
      <span className="flex items-center gap-1.5 font-medium text-muted-foreground">
        <Icon className="size-3.5 shrink-0 text-primary" />
        <span>{label}</span>
      </span>
      <span className="font-bold break-words text-foreground">{children}</span>
    </div>
  );
}

export function InstitutionInformationPanel({
  institution,
  responses = [],
}: {
  institution: Institution;
  responses?: InstitutionResponse[];
}) {
  const verifiedCount = responses.filter((r) => r.verified).length;

  return (
    <aside className="min-w-0 space-y-5 md:sticky md:top-20" aria-label="প্রতিষ্ঠান সম্পর্কিত অতিরিক্ত তথ্য">
      {/* 1. Institution Metadata Dossier Card */}
      <SectionCard flush>
        <PanelHeader>
          <div className="flex items-center gap-1.5 text-[13px] font-bold uppercase tracking-wider text-primary">
            <Building2 className="size-3.5" />
            <span>দপ্তর পরিচিতি রেকর্ড</span>
          </div>
          <PanelTitle className="mt-1">
            প্রতিষ্ঠান ও প্রশাসনিক বিবরণ
          </PanelTitle>
        </PanelHeader>

        <CardContent className="space-y-3.5 p-4 text-sm">
          {/* Geographical Area */}
          <InfoRow icon={MapPin} label="ভৌগোলিক এলাকা">
              {areaName(institution.location.area)}, {DISTRICT_BN}
            </InfoRow>
          <Separator />

          {/* Service Category */}
          <InfoRow icon={Tag} label="সেবার ধরন">
              {INSTITUTION_CATEGORY_META[institution.category]?.label || institution.category}
            </InfoRow>
          <Separator />

          {/* Institution Type */}
          <InfoRow icon={Building2} label="প্রতিষ্ঠানের কাঠামো">
              {INSTITUTION_TYPE_META[institution.type]?.label || institution.type}
            </InfoRow>

          {/* Office Level if available */}
          {institution.officeLevel && (
            <>
              <Separator />
              <InfoRow icon={Layers} label="দপ্তরের প্রশাসনিক স্তর">
              {OFFICE_LEVEL_META[institution.officeLevel]?.label || institution.officeLevel}
            </InfoRow>
            </>
          )}

          {/* Website Link if available */}
          {institution.website && (
            <>
              <Separator />
              <InfoRow icon={Globe} label="সরকারি ওয়েব পোর্টাল">
              <a
                  href={institution.website}
                  target="_blank"
                  rel="noreferrer noopener"
                  className="inline-flex min-h-11 items-center gap-1.5 font-bold text-primary underline underline-offset-4 hover:text-foreground"
                >
                  <span>অনলাইন পোর্টাল</span>
                  <ExternalLink className="size-3" />
                </a>
            </InfoRow>
            </>
          )}

          <Separator />

          {/* Registry Status */}
          <div className="grid gap-1">
            <span className="text-muted-foreground font-medium">
              রেকর্ডের অবস্থা
            </span>
            <Badge
              variant={institution.source === "reported_name" ? "secondary" : "default"}
            >
              {institution.source === "reported_name"
                ? "রিপোর্ট-উৎস (যাচাইাধীন)"
                : institution.status === "active"
                  ? "সক্রিয় রেজিস্ট্রি"
                  : "সংরক্ষিত রেকর্ড"}
            </Badge>
          </div>
        </CardContent>
      </SectionCard>

      {/* 2. Institutional Response Card (Neo-Brutalist Inverted Box) */}
      <SectionCard flush className="bg-foreground text-background">
        <CardContent className="p-5 space-y-3">
          <div className="flex items-center gap-2">
            <div className="grid size-9 shrink-0 place-items-center border-2 border-background bg-secondary text-foreground">
              <MessageSquareText className="size-4 text-foreground" />
            </div>
            <h3 className="font-heading text-base font-black text-background">
              কর্তৃপক্ষের আনুষ্ঠানিক জবাব
            </h3>
          </div>

          {responses.length > 0 ? (
            <p className="text-sm leading-relaxed text-background/80">
              এই প্রতিষ্ঠানের সাথে সম্পর্কিত মোট <strong>{formatBnCount(responses.length)}টি</strong> আনুষ্ঠানিক জবাব নথিভুক্ত হয়েছে
              {verifiedCount > 0 && <>, যার মধ্যে <strong>{formatBnCount(verifiedCount)}টি</strong> সম্পূর্ণ যাচাইকৃত</>}।
              নাগরিক স্বচ্ছতার স্বার্থে মূল রিপোর্ট অপরিবর্তিত রেখে কর্তৃপক্ষের ব্যাখ্যা প্রদর্শিত হয়।
            </p>
          ) : (
            <p className="text-sm leading-relaxed text-background/80">
              প্রতিষ্ঠানের পক্ষ থেকে কোনো আনুষ্ঠানিক লিখিত ব্যাখ্যা বা সংশোধনী এখনো জমা দেওয়া হয়নি।
              কর্তৃপক্ষের যাচাইকৃত জবাব প্রাপ্তিমাত্র আলাদা টাইমস্ট্যাম্পসহ যুক্ত করা হবে।
            </p>
          )}

          <div className="pt-2">
            {/* Inverted card: white border/shadow is the deliberate
                contrast treatment, everything else is the Button default. */}
            <Button
              asChild
              className="w-full border-background whitespace-normal shadow-[2px_2px_0_var(--background)]"
            >
              <Link href="/appeal">
                <span>দপ্তরের পক্ষ থেকে জবাব বা ব্যাখ্যা দিন</span>
                <ArrowUpRight aria-hidden="true" />
              </Link>
            </Button>
          </div>
        </CardContent>
      </SectionCard>

      {/* 3. Transparency Legal Caveat Alert */}
      <Alert variant="warning">
        <ShieldAlert aria-hidden="true" />
        <AlertTitle className="font-heading text-sm text-foreground sm:text-base">
          নাগরিক তথ্য সতর্কতা
        </AlertTitle>
        <AlertDescription className="text-muted-foreground">
          রিপোর্টের মোট সংখ্যা কোনো অপরাধের চূড়ান্ত প্রমাণ নয়। এটি নাগরিক অভিযোগের একটি
          সংরক্ষিত খতিয়ান। প্রতিষ্ঠানের পরিধি, সেবাগ্রহীতার সংখ্যা এবং প্রতিটি রিপোর্টের
          স্বতন্ত্র প্রমাণপত্র বিবেচনা করা বাঞ্ছনীয়।
        </AlertDescription>
      </Alert>
    </aside>
  );
}
