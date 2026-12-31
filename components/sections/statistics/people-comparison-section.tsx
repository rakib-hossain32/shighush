import Link from "next/link";
import { ArrowUpRight, Scale, ShieldAlert, Users } from "lucide-react";

import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Eyebrow, SectionCard } from "@/components/sections/shared/section-primitives";
import { formatBnNumber } from "@/lib/format";
import type { Statistics } from "@/services/_shared/types";

export function PeopleComparisonSection({
  statistics,
}: {
  statistics?: Statistics;
}) {
  const peopleCount = statistics?.totals.people;
  const responsesCount = statistics?.totals.responses;
  return (
    <SectionCard flush>
      <div className="border-b-2 border-border bg-card p-4 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <span className="grid size-8 place-items-center border-2 border-border bg-background text-primary">
              <Users className="size-4" />
            </span>
            <div>
              <Eyebrow>
                ব্যক্তি ও জবাবদিহিতা
              </Eyebrow>
              <h3 className="font-heading text-lg font-extrabold break-words text-foreground sm:text-xl">
                ব্যক্তি সংক্রান্ত রিপোর্ট ও দায়িত্বশীলতার মানদণ্ড
              </h3>
            </div>
          </div>
          <Badge
            className="border-warning bg-warning/10 text-warning"
            variant="outline"
          >
            কঠোর নিরপেক্ষতা নীতি
          </Badge>
        </div>
      </div>

      <div className="space-y-5 p-4 sm:p-6">
        <div className="grid gap-6 lg:grid-cols-[1fr_auto]">
          <div className="space-y-3 max-w-3xl">
            <p className="text-sm text-foreground font-semibold leading-relaxed">
              শিঘুষ কোনো ব্যক্তিশত্রুতা বা চরিত্রহননের মাধ্যম নয়। এখানে কাউকে একতরফাভাবে দোষী সাব্যস্ত করা হয় না।
            </p>
            <p className="text-xs text-muted-foreground leading-relaxed">
              নাম প্রকাশের নীতিগত শর্ত পূরণ না হলে কোনো ব্যক্তির নাম এই প্ল্যাটফর্মে দেখানো হয় না। ভুল তথ্যের ক্ষেত্রে সংশোধনী ও আপিলের পথ খোলা আছে।
            </p>

            {(peopleCount !== undefined || responsesCount !== undefined) && (
              <p className="text-sm font-bold text-foreground">
                {peopleCount !== undefined &&
                  `অনুমোদিত ব্যক্তি-রেকর্ড: ${formatBnNumber(peopleCount)}টি`}
                {peopleCount !== undefined && responsesCount !== undefined
                  ? " · "
                  : ""}
                {responsesCount !== undefined &&
                  `প্রতিষ্ঠানের প্রকাশিত জবাব: ${formatBnNumber(responsesCount)}টি`}
              </p>
            )}

            <Alert className="mt-4">
              <ShieldAlert aria-hidden="true" />
              <AlertDescription className="text-xs text-muted-foreground">
                ব্যক্তির নাম শুধু নীতিগত অনুমোদনের পরই প্রকাশ করা হয়;
                অনুমোদন না থাকলে নাম গোপন থাকে।
              </AlertDescription>
            </Alert>
          </div>

          <div className="flex flex-col justify-center gap-2 [&>*]:w-full sm:items-end sm:[&>*]:w-auto">
            <Button asChild size="sm">
              <Link href="/people">
                <Users aria-hidden="true" />
                <span>অনুমোদিত ব্যক্তি-রেকর্ড দেখুন</span>
              </Link>
            </Button>
            <Button asChild size="sm" variant="outline">
              <Link href="/methodology">
                <Scale aria-hidden="true" className="text-primary" />
                <span>পূর্ণ মেথডোলজি ও আপিল নীতি</span>
                <ArrowUpRight aria-hidden="true" />
              </Link>
            </Button>
          </div>
        </div>
      </div>
    </SectionCard>
  );
}
