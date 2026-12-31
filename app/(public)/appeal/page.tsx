import Link from "next/link";
import { ArrowUpRight, Info, ShieldAlert } from "lucide-react";

import { AppealFormRedesigned } from "@/components/sections/appeal/appeal-form-redesigned";
import { AppealGuidanceRedesigned } from "@/components/sections/appeal/appeal-guidance-redesigned";
import { PageFrame } from "@/components/page-frame";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { createPageMetadata } from "@/lib/seo";

export const metadata = createPageMetadata({
  title: "আপিল ও সংশোধনী অনুরোধ পোর্টাল",
  description:
    "ভুল তথ্য, গোপনীয়তার ঝুঁকি বা প্রাতিষ্ঠানিক জবাবের জন্য গোপনীয় পর্যালোচনার অনুরোধ পাঠান।",
  path: "/appeal",
  index: false,
});

export default async function AppealPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const initialCaseId =
    typeof params.caseId === "string"
      ? params.caseId.slice(0, 64)
      : typeof params.reportId === "string"
        ? params.reportId.slice(0, 64)
        : "";
  return (
    <PageFrame
      badgeText="গোপনীয় পর্যালোচনা প্রক্রিয়া"
      breadcrumbs={[{ label: "আপিল ও সংশোধনী" }]}
      copy="প্রকাশিত নথির ভুল তথ্য বা গোপনীয়তার ঝুঁকি নিয়ে আপিল করুন, অথবা প্রতিষ্ঠানের আনুষ্ঠানিক জবাব পাঠান — জবাব সরাসরি প্রকাশিত হয় না, স্টাফ যাচাই করে নথির সঙ্গে যুক্ত করেন। একই নথিতে একসঙ্গে একটি সক্রিয় আপিলই চলতে পারে।"
      eyebrow="আপিল / সংশোধনী অনুরোধ পোর্টাল"
      title="কোনো নথিতে আপত্তি বা সংশোধন দরকার?"
    >
      <div className="space-y-7">
        <Card className="gap-0 border-destructive bg-destructive/5 py-0">
          <div className="border-b-2 border-destructive/30 bg-destructive/10 px-4 py-2.5 sm:px-5 sm:py-3">
            <div className="flex items-center gap-2">
              <ShieldAlert
                aria-hidden="true"
                className="size-5 shrink-0 text-destructive"
              />
              <span className="text-xs font-bold tracking-wide text-destructive uppercase sm:text-sm">
                জরুরি গোপনীয়তা ঝুঁকি সতর্কতা
              </span>
            </div>
          </div>
          <CardContent className="p-4 sm:p-5">
            <p className="text-xs leading-relaxed text-foreground sm:text-sm">
              নথিতে{" "}
              <strong className="font-bold text-destructive">
                ব্যক্তিগত পরিচয়
              </strong>{" "}
              (নাম, ফোন নম্বর, এনআইডি, মুখাবয়ব) প্রকাশ পেয়েছে মনে হলে
              দ্রুত Case ID-সহ আবেদন করুন। গোপনীয়তার আপিল সবার আগে দেখার
              চেষ্টা করা হয়, তবে নথিটি পর্যালোচনা শেষ না হওয়া পর্যন্ত
              প্রকাশিতই থাকে এবং নির্দিষ্ট সময়ের নিশ্চয়তা দেওয়া যায় না —
              সময় মডারেশন সক্ষমতার ওপর নির্ভর করে।
            </p>
          </CardContent>
        </Card>

        <Alert>
          <Info aria-hidden="true" />
          <AlertDescription>
            এই পোর্টালটি প্রকাশিত নথির বিরুদ্ধে আপত্তি জানাতে বা সংশোধনের
            জন্য। নতুন অভিযোগ জমা দিতে চাইলে{" "}
            <Link
              className="font-bold text-primary hover:underline"
              href="/report/new"
            >
              রিপোর্ট ফর্ম
            </Link>{" "}
            ব্যবহার করুন।
          </AlertDescription>
        </Alert>

        {/* Main Layout - Responsive Grid with items-start */}
        <div className="grid gap-6 lg:gap-8 lg:grid-cols-[minmax(0,1.65fr)_minmax(320px,1fr)] lg:items-start">
          <AppealFormRedesigned initialCaseId={initialCaseId} />
          <AppealGuidanceRedesigned />
        </div>

        <div className="border-t-2 border-border pt-6">
          <Card>
            <CardContent className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
              <div>
                <h3 className="font-heading text-base font-bold text-foreground">
                  নিজের দাখিলকৃত রিপোর্টের অগ্রগতি জানতে চান?
                </h3>
                <p className="mt-1 text-sm text-muted-foreground">
                  গোপন ট্র্যাকিং কোড দিয়ে রিপোর্টের স্ট্যাটাস দেখুন
                </p>
              </div>
              <Button asChild>
                <Link href="/track">
                  <span>কেস ট্র্যাকিং পোর্টাল</span>
                  <ArrowUpRight aria-hidden="true" />
                </Link>
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </PageFrame>
  );
}
