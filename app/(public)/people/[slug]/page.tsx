import type { Metadata } from "next";
import type React from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { FileText, Scale, ShieldCheck, UserRound } from "lucide-react";

import { PageFrame } from "@/components/page-frame";
import { InstitutionReportList } from "@/components/sections/institution-detail/institution-report-list";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { formatBnNumber } from "@/lib/format";
import { createPageMetadata } from "@/lib/seo";
import { getPersonBySlug } from "@/services";
import { DataError } from "@/components/data-state";
import { isApiError, userFacingError } from "@/services/_shared/api-error";

type PageProps = { params: Promise<{ slug: string }> };

function InfoTile({
  icon,
  children,
}: {
  icon: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <div className="bg-muted/60 p-4">
      {icon}
      {children}
    </div>
  );
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  try {
    const response = await getPersonBySlug(slug);
    const person = response.data;
    // Same fail-closed rule as the page body: a hidden person's name must
    // not leak through <title>/OG even though the body 404s.
    if (!person || person.nameVisibility === "hidden" || !person.fullName) {
      return createPageMetadata({
        title: "ব্যক্তি-রেকর্ড পাওয়া যায়নি",
        description: "রেকর্ডটি প্রকাশযোগ্য নয় বা পাওয়া যায়নি।",
        path: `/people/${encodeURIComponent(slug)}`,
        index: false,
      });
    }
    return createPageMetadata({
      title: person.fullName,
      description: "নীতিগত যাচাইয়ের পর প্রকাশিত সীমিত ব্যক্তি-রেকর্ড ও সংশ্লিষ্ট রিপোর্ট।",
      path: `/people/${encodeURIComponent(slug)}`,
      index: false,
    });
  } catch {
    return createPageMetadata({
      title: "ব্যক্তি-রেকর্ড পাওয়া যায়নি",
      description: "রেকর্ডটি প্রকাশযোগ্য নয় বা পাওয়া যায়নি।",
      path: `/people/${encodeURIComponent(slug)}`,
      index: false,
    });
  }
}

export default async function PersonDetailPage({ params }: PageProps) {
  const { slug } = await params;
  let person;
  let loadError: string | null = null;
  try {
    person = (await getPersonBySlug(slug)).data;
  } catch (error) {
    // Only a real 404 is "not found"; an outage must say so.
    if (isApiError(error) && error.status === 404) notFound();
    loadError = userFacingError(
      error,
      "ব্যক্তি-রেকর্ডটি এখন লোড করা যাচ্ছে না। কিছুক্ষণ পরে আবার চেষ্টা করুন।",
    );
  }
  if (loadError) {
    return (
      <PageFrame
        badgeText="অনুমোদিত সীমিত রেকর্ড"
        breadcrumbs={[{ label: "রিপোর্টে উল্লিখিত ব্যক্তি" }]}
        copy="রেকর্ডটি এই মুহূর্তে দেখানো যাচ্ছে না।"
        eyebrow="ব্যক্তি-রেকর্ড"
        title="রেকর্ড লোড হয়নি"
      >
        <DataError message={loadError} />
      </PageFrame>
    );
  }

  if (!person || person.nameVisibility === "hidden") notFound();
  const reports = person.reports ?? [];

  return (
    <PageFrame
      badgeText="অনুমোদিত সীমিত রেকর্ড"
      breadcrumbs={[
        { label: "উল্লিখিত ব্যক্তি", href: "/people" },
        { label: person.fullName || "ব্যক্তি-রেকর্ড" },
      ]}
      copy="এই পৃষ্ঠায় কেবল নীতিগত threshold পূরণ করা, মডারেটর-অনুমোদিত এবং প্রকাশযোগ্য তথ্য দেখানো হয়। এটি কোনো আদালতের সিদ্ধান্ত বা অপরাধের চূড়ান্ত প্রমাণ নয়।"
      eyebrow="Report details থেকে সংযুক্ত ব্যক্তি-রেকর্ড"
      title={person.fullName || "নাম প্রকাশ করা হয়নি"}
    >
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
        <div className="space-y-6">
          <Card>
            <CardHeader className="border-b border-border/70">
              <div className="flex items-start gap-4">
                <span className="grid size-11 shrink-0 place-items-center border-2 border-foreground bg-primary/10 text-primary shadow-hard-sm"><UserRound aria-hidden="true" className="size-5" /></span>
                <div>
                  <Badge variant="secondary"><ShieldCheck /> যাচাইকৃত প্রকাশ</Badge>
                  <CardTitle className="mt-3 text-2xl font-bold">{person.fullName}</CardTitle>
                  {person.designation && <p className="mt-1 text-sm text-muted-foreground">{person.designation}</p>}
                  {person.institution && <p className="mt-2 text-xs text-muted-foreground">{person.institution.nameBn}</p>}
                </div>
              </div>
            </CardHeader>
            <CardContent className="grid gap-4 sm:grid-cols-2">
              <InfoTile
                icon={<FileText aria-hidden="true" className="size-4 text-primary" />}
              >
                <p className="mt-3 text-2xl font-bold">{formatBnNumber(person.reportCount || reports.length)}</p>
                <p className="text-xs text-muted-foreground">সংশ্লিষ্ট প্রকাশিত রিপোর্ট</p>
              </InfoTile>
              <InfoTile
                icon={<Scale aria-hidden="true" className="size-4 text-primary" />}
              >
                <p className="mt-3 text-sm font-bold">আপিল ও সংশোধনের অধিকার</p>
                <p className="mt-1 text-xs leading-5 text-muted-foreground">তথ্যে ভুল থাকলে সংশোধনী বা আপিল চাওয়া যাবে।</p>
              </InfoTile>
            </CardContent>
          </Card>

          <InstitutionReportList reports={reports} />
        </div>

        <div className="space-y-5">
          <Alert variant="warning">
            <AlertTitle>নাম দেখানো মানেই দোষ প্রমাণ নয়</AlertTitle>
            <AlertDescription>প্রতিটি রিপোর্ট আলাদা নাগরিক নথি। যাচাইয়ের স্তর, সংযুক্ত প্রমাণ, প্রতিষ্ঠানের জবাব এবং পরবর্তী সংশোধনী একসঙ্গে বিবেচনা করুন।</AlertDescription>
          </Alert>
          <Card>
            <CardContent className="space-y-3 text-sm leading-6 text-muted-foreground">
              <p>
                এই রেকর্ড অনুমোদিত ব্যক্তি-রেকর্ডের তালিকায়ও আছে। সেখানে কেবল
                নীতিগত শর্ত পূরণ করা প্রকাশযোগ্য রেকর্ডই দেখানো হয়।
              </p>
              <Button asChild size="sm" variant="outline">
                <Link href="/people">সব অনুমোদিত রেকর্ড দেখুন</Link>
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </PageFrame>
  );
}
