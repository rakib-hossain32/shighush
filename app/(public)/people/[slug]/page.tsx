import type { Metadata } from "next";
import type React from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Building2, ExternalLink, FileText, Scale, ShieldCheck, UserRound } from "lucide-react";

import { PageFrame } from "@/components/page-frame";
import { InstitutionReportList } from "@/components/sections/institution-detail/institution-report-list";
import { InstitutionMetrics } from "@/components/sections/institution-detail/institution-metrics";
import { InstitutionReportAnalysis } from "@/components/sections/institution-detail/institution-report-analysis";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { formatBnNumber } from "@/lib/format";
import { areaName } from "@/lib/domain/geo";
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
      // Generic share title: the approved name stays on the page itself,
      // not in link previews that travel further than the record.
      title: "ব্যক্তি-রেকর্ড",
      description: "মডারেটর-অনুমোদনের পর প্রকাশিত সীমিত ব্যক্তি-রেকর্ড ও সংশ্লিষ্ট রিপোর্ট।",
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
      copy="এই পৃষ্ঠায় কেবল মডারেটর-অনুমোদিত ও প্রকাশযোগ্য তথ্য দেখানো হয়। এটি কোনো আদালতের সিদ্ধান্ত বা অপরাধের চূড়ান্ত প্রমাণ নয়।"
      eyebrow="সংযুক্ত ব্যক্তি-রেকর্ড"
      title={person.fullName || "নাম প্রকাশ করা হয়নি"}
    >
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
        <div className="space-y-6">
          <Card>
            <CardHeader className="border-b border-border/70">
              <div className="flex items-start gap-4">
                <span className="grid size-11 shrink-0 place-items-center border-2 border-foreground bg-primary/10 text-primary shadow-hard-sm"><UserRound aria-hidden="true" className="size-5" /></span>
                <div>
                  <Badge variant="secondary">
                    <ShieldCheck />{" "}
                    {person.nameVisibility === "official_record"
                      ? "সরকারি নথিভিত্তিক প্রকাশ"
                      : "অনুমোদিত প্রকাশ"}
                  </Badge>
                  <CardTitle className="mt-3 text-2xl font-bold">{person.fullName}</CardTitle>
                  {person.designation && <p className="mt-1 text-sm text-muted-foreground">{person.designation}</p>}
                  {person.institution?.nameBn && (
                    <p className="mt-2 flex items-center gap-1.5 text-sm text-muted-foreground">
                      <Building2 aria-hidden="true" className="size-4 shrink-0 text-primary" />
                      {person.institution.slug ? (
                        <Link
                          className="font-bold text-foreground transition-colors hover:text-primary hover:underline"
                          href={`/institutions/${encodeURIComponent(person.institution.slug)}`}
                        >
                          {person.institution.nameBn}
                        </Link>
                      ) : (
                        <span className="font-bold text-foreground">
                          {person.institution.nameBn}
                        </span>
                      )}
                    </p>
                  )}
                  {person.publicNote && (
                    <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                      {person.publicNote}
                    </p>
                  )}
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
                <Button asChild className="mt-3" size="sm" variant="outline">
                  <Link href="/appeal">আপিল বা সংশোধনী পাঠান</Link>
                </Button>
              </InfoTile>
            </CardContent>
          </Card>

          <InstitutionMetrics
            metrics={person.metrics}
            totalReports={person.reportCount || reports.length || undefined}
          />

          <InstitutionReportList
            reports={reports}
            totalReports={person.reportCount || undefined}
            variant="person"
          />

          <InstitutionReportAnalysis
            metrics={person.metrics}
            reports={reports}
          />

          {((person.institutionsInvolved?.length ?? 0) > 0 ||
            (person.areasInvolved?.length ?? 0) > 0) && (
            <Card>
              <CardHeader className="border-b border-border/70">
                <CardTitle className="text-base font-bold">
                  রিপোর্টে জড়িত প্রতিষ্ঠান ও এলাকা
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {(person.institutionsInvolved?.length ?? 0) > 0 && (
                  <ul className="space-y-2">
                    {person.institutionsInvolved?.map((item) => (
                      <li
                        className="flex min-h-11 flex-wrap items-center justify-between gap-2 border border-border bg-background px-3 py-2 text-sm"
                        key={`${item.slug ?? item.name}-${item.count}`}
                      >
                        {item.linked && item.slug ? (
                          <Link
                            className="font-bold text-foreground transition-colors hover:text-primary hover:underline"
                            href={`/institutions/${encodeURIComponent(item.slug)}`}
                          >
                            {item.name}
                          </Link>
                        ) : (
                          <span className="font-bold text-foreground">
                            {item.name}
                            <span className="ml-2 text-[13px] font-medium text-muted-foreground">
                              রিপোর্টে উল্লিখিত নাম
                            </span>
                          </span>
                        )}
                        <Badge variant="secondary">
                          {formatBnNumber(item.count)}টি রিপোর্ট
                        </Badge>
                      </li>
                    ))}
                  </ul>
                )}
                {(person.areasInvolved?.length ?? 0) > 0 && (
                  <ul className="flex flex-wrap gap-1.5">
                    {person.areasInvolved?.map((item) => (
                      <li key={item.area}>
                        <Badge variant="outline">
                          {areaName(item.area)} ·{" "}
                          {formatBnNumber(item.count)}টি
                        </Badge>
                      </li>
                    ))}
                  </ul>
                )}
              </CardContent>
            </Card>
          )}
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
                মডারেটর-অনুমোদিত প্রকাশযোগ্য রেকর্ডই দেখানো হয়।
              </p>
              <Button asChild size="sm" variant="outline">
                <Link href="/people">সব অনুমোদিত রেকর্ড দেখুন</Link>
              </Button>
            </CardContent>
          </Card>
          {person.sourceLinks.length > 0 && (
            <Card>
              <CardContent className="space-y-2 text-sm">
                <p className="font-heading font-bold text-foreground">
                  প্রকাশের ভিত্তি: সূত্র
                </p>
                <ul className="space-y-1.5">
                  {person.sourceLinks.map((link) => (
                    <li key={link}>
                      <a
                        className="inline-flex min-h-11 items-center gap-1.5 font-bold break-all text-primary hover:underline"
                        href={link}
                        rel="noreferrer noopener"
                        target="_blank"
                      >
                        <ExternalLink aria-hidden="true" className="size-3.5 shrink-0" />
                        {link}
                      </a>
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </PageFrame>
  );
}
