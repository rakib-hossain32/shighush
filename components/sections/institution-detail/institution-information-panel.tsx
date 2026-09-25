import Link from "next/link";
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
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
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

export function InstitutionInformationPanel({
  institution,
  responses = [],
}: {
  institution: Institution;
  responses?: InstitutionResponse[];
}) {
  const verifiedCount = responses.filter((r) => r.verified).length;

  return (
    <aside className="space-y-5" aria-label="প্রতিষ্ঠান সম্পর্কিত অতিরিক্ত তথ্য">
      {/* 1. Institution Metadata Dossier Card */}
      <Card className="rounded-none border-2 border-foreground bg-card p-0 shadow-[3px_3px_0_var(--foreground)] ring-0">
        <CardHeader className="border-b-2 border-foreground bg-muted/40 p-4">
          <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-primary">
            <Building2 className="size-3.5" />
            <span>দপ্তর পরিচিতি রেকর্ড</span>
          </div>
          <CardTitle className="mt-1 font-heading text-base font-black text-foreground">
            প্রতিষ্ঠান ও প্রশাসনিক বিবরণ
          </CardTitle>
        </CardHeader>

        <CardContent className="p-4 space-y-3.5 text-xs sm:text-sm">
          {/* Geographical Area */}
          <div className="flex items-start justify-between gap-3">
            <span className="text-muted-foreground flex items-center gap-1.5 font-medium">
              <MapPin className="size-3.5 text-primary shrink-0" />
              <span>ভৌগোলিক এলাকা</span>
            </span>
            <span className="font-bold text-foreground text-right">
              {areaName(institution.location.area)}, {DISTRICT_BN}
            </span>
          </div>
          <Separator className="bg-border" />

          {/* Service Category */}
          <div className="flex items-start justify-between gap-3">
            <span className="text-muted-foreground flex items-center gap-1.5 font-medium">
              <Tag className="size-3.5 text-primary shrink-0" />
              <span>সেবার ধরন</span>
            </span>
            <span className="font-bold text-foreground text-right">
              {INSTITUTION_CATEGORY_META[institution.category]?.label || institution.category}
            </span>
          </div>
          <Separator className="bg-border" />

          {/* Institution Type */}
          <div className="flex items-start justify-between gap-3">
            <span className="text-muted-foreground flex items-center gap-1.5 font-medium">
              <Building2 className="size-3.5 text-primary shrink-0" />
              <span>প্রতিষ্ঠানের কাঠামো</span>
            </span>
            <span className="font-bold text-foreground text-right">
              {INSTITUTION_TYPE_META[institution.type]?.label || institution.type}
            </span>
          </div>

          {/* Office Level if available */}
          {institution.officeLevel && (
            <>
              <Separator className="bg-border" />
              <div className="flex items-start justify-between gap-3">
                <span className="text-muted-foreground flex items-center gap-1.5 font-medium">
                  <Layers className="size-3.5 text-primary shrink-0" />
                  <span>দপ্তরের প্রশাসনিক স্তর</span>
                </span>
                <span className="font-bold text-foreground text-right">
                  {OFFICE_LEVEL_META[institution.officeLevel]?.label || institution.officeLevel}
                </span>
              </div>
            </>
          )}

          {/* Website Link if available */}
          {institution.website && (
            <>
              <Separator className="bg-border" />
              <div className="flex items-start justify-between gap-3">
                <span className="text-muted-foreground flex items-center gap-1.5 font-medium">
                  <Globe className="size-3.5 text-primary shrink-0" />
                  <span>সরকারি ওয়েব পোর্টাল</span>
                </span>
                <a
                  href={institution.website}
                  target="_blank"
                  rel="noreferrer noopener"
                  className="font-bold text-primary underline underline-offset-4 inline-flex items-center gap-1 hover:text-foreground"
                >
                  <span>অনলাইন পোর্টাল</span>
                  <ExternalLink className="size-3" />
                </a>
              </div>
            </>
          )}

          <Separator className="bg-border" />

          {/* Registry Status */}
          <div className="flex items-start justify-between gap-3">
            <span className="text-muted-foreground font-medium">
              রেকর্ডের অবস্থা
            </span>
            <Badge
              variant={institution.source === "reported_name" ? "secondary" : "default"}
              className="rounded-none border border-foreground text-[10px] font-bold"
            >
              {institution.source === "reported_name"
                ? "রিপোর্ট-উৎস (যাচাইাধীন)"
                : institution.status === "active"
                  ? "সক্রিয় রেজিস্ট্রি"
                  : "সংরক্ষিত রেকর্ড"}
            </Badge>
          </div>
        </CardContent>
      </Card>

      {/* 2. Institutional Response Card (Neo-Brutalist Inverted Box) */}
      <Card className="rounded-none border-2 border-foreground bg-foreground text-background p-0 shadow-[3px_3px_0_var(--foreground)]">
        <CardContent className="p-5 space-y-3">
          <div className="flex items-center gap-2">
            <div className="grid size-8 place-items-center border border-background bg-secondary text-foreground">
              <MessageSquareText className="size-4 text-foreground" />
            </div>
            <h3 className="font-heading text-base font-black text-background">
              কর্তৃপক্ষের আনুষ্ঠানিক জবাব
            </h3>
          </div>

          {responses.length > 0 ? (
            <p className="text-xs sm:text-sm leading-relaxed text-background/80">
              এই প্রতিষ্ঠানের সাথে সম্পর্কিত মোট <strong>{formatBnCount(responses.length)}টি</strong> আনুষ্ঠানিক জবাব নথিভুক্ত হয়েছে
              {verifiedCount > 0 && <>, যার মধ্যে <strong>{formatBnCount(verifiedCount)}টি</strong> সম্পূর্ণ যাচাইকৃত</>}।
              নাগরিক স্বচ্ছতার স্বার্থে মূল রিপোর্ট অপরিবর্তিত রেখে কর্তৃপক্ষের ব্যাখ্যা প্রদর্শিত হয়।
            </p>
          ) : (
            <p className="text-xs sm:text-sm leading-relaxed text-background/80">
              প্রতিষ্ঠানের পক্ষ থেকে কোনো আনুষ্ঠানিক লিখিত ব্যাখ্যা বা সংশোধনী এখনো জমা দেওয়া হয়নি।
              কর্তৃপক্ষের যাচাইকৃত জবাব প্রাপ্তিমাত্র আলাদা টাইমস্ট্যাম্পসহ যুক্ত করা হবে।
            </p>
          )}

          <div className="pt-2">
            <Button
              asChild
              className="w-full rounded-none border-2 border-background bg-primary px-3 py-2 text-xs font-bold text-foreground shadow-[2px_2px_0_#fff] hover:translate-x-0.5 hover:translate-y-0.5 hover:shadow-none transition-all cursor-pointer"
            >
              <Link href="/appeal">
                <span>দপ্তরের পক্ষ থেকে জবাব বা ব্যাখ্যা দিন</span>
                <ArrowUpRight className="size-3.5 ml-1" />
              </Link>
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* 3. Transparency Legal Caveat Alert */}
      <Alert
        variant="default"
        className="rounded-none border-2 border-foreground bg-amber-500/10 p-4 text-foreground shadow-[2px_2px_0_var(--foreground)]"
      >
        <ShieldAlert className="size-4 text-amber-700 dark:text-amber-400" />
        <AlertTitle className="font-heading font-black text-xs sm:text-sm text-foreground">
          নাগরিক তথ্য সতর্কতা
        </AlertTitle>
        <AlertDescription className="mt-1 text-xs leading-relaxed text-muted-foreground">
          রিপোর্টের মোট সংখ্যা কোনো অপরাধের চূড়ান্ত প্রমাণ নয়। এটি নাগরিক অভিযোগের একটি
          সংরক্ষিত খতিয়ান। প্রতিষ্ঠানের পরিধি, সেবাগ্রহীতার সংখ্যা এবং প্রতিটি রিপোর্টের
          স্বতন্ত্র প্রমাণপত্র বিবেচনা করা বাঞ্ছনীয়।
        </AlertDescription>
      </Alert>
    </aside>
  );
}
