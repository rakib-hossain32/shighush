import Link from "next/link";
import { redirect } from "next/navigation";
import { AlertCircle, ArrowLeft, KeyRound, LockKeyhole, Trash2 } from "lucide-react";
import type { Metadata } from "next";

import { PageFrame } from "@/components/page-frame";
import { CaseStatusTimeline } from "@/components/sections/track/case-status-timeline";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { createPageMetadata } from "@/lib/seo";
import { readTrackToken } from "@/lib/track/track-session";
import { getReportByCase } from "@/services";
import { userFacingError } from "@/services/_shared/api-error";
import type { CaseTrackResult } from "@/services/reports/reports.service";

import { beginTrackingFormAction, clearTrackingAction } from "../actions";

type CaseStatusPageProps = {
  params: Promise<{ caseId: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export async function generateMetadata({
  params,
}: CaseStatusPageProps): Promise<Metadata> {
  const { caseId } = await params;
  return createPageMetadata({
    title: "কেস ট্র্যাকিং",
    description: "ব্যক্তিগত কেসের অবস্থা দেখতে Secret Token প্রয়োজন।",
    path: `/track/${encodeURIComponent(caseId)}`,
    index: false,
  });
}

export default async function CaseStatusPage({ params, searchParams }: CaseStatusPageProps) {
  const { caseId: rawCaseId } = await params;
  // Next already decodes route params; decoding again throws on a
  // malformed "%" sequence and can corrupt ids containing "%".
  const caseId = rawCaseId.trim();

  // The token lives only in an httpOnly cookie. A `?token=` query value
  // (old shared links) is never used; strip it from the URL so the
  // secret leaves the address bar/history and logs.
  const query = await searchParams;
  if ("token" in query) {
    redirect(`/track/${encodeURIComponent(caseId)}`);
  }
  const token = await readTrackToken(caseId);

  if (!token) {
    return (
      <PageFrame
        badgeText="নিরাপত্তা যাচাই"
        breadcrumbs={[
          { label: "কেস ট্র্যাকিং", href: "/track" },
          { label: caseId },
        ]}
        copy="এই কেসের বিবরণ দেখতে আপনার গোপন Secret Token প্রয়োজন। টোকেনটি নিরাপদ কুকিতে সংরক্ষিত হবে — URL-এ কখনো দেখা যাবে না।"
        eyebrow={`গোপন কেস / ${caseId}`}
        title={`টোকেন আবশ্যক: ${caseId}`}
      >
        <div className="mx-auto max-w-lg space-y-6">
          <div className="border-2 border-border bg-card p-6 shadow-hard">
            <div className="flex items-center gap-3 border-b-2 border-border pb-4">
              <span className="grid size-10 place-items-center border border-border bg-background text-primary">
                <LockKeyhole aria-hidden="true" className="size-5" />
              </span>
              <div>
                <span className="font-mono text-xs font-bold tracking-wider text-primary uppercase">
                  Authentication required
                </span>
                <h2 className="mt-0.5 font-heading text-lg font-bold text-foreground">
                  Secret Token প্রদান করুন
                </h2>
              </div>
            </div>

            <p className="mt-4 text-xs leading-relaxed text-muted-foreground">
              অভিযোগ দাখিলের সময় আপনাকে একটি গোপন{" "}
              <strong className="text-foreground">Secret Token</strong>{" "}
              দেওয়া হয়েছিল। সুরক্ষার স্বার্থে টোকেন ছাড়া কোনো কেসের
              অগ্রগতি দেখা সম্ভব নয়। টোকেনটি কারও সঙ্গে শেয়ার করবেন না।
            </p>

            <form action={beginTrackingFormAction} className="mt-5 space-y-4">
              <input name="caseId" type="hidden" value={caseId} />
              <div className="space-y-1.5">
                <label
                  className="text-xs font-bold tracking-wider text-foreground uppercase"
                  htmlFor="tokenInput"
                >
                  Secret Token লিখুন
                </label>
                <input
                  autoComplete="current-password"
                  className="h-10 w-full border-2 border-border bg-background px-3 font-mono text-sm text-foreground placeholder:text-muted-foreground focus:border-foreground focus:outline-none"
                  id="tokenInput"
                  name="token"
                  placeholder="••••••••••••••••••••••••"
                  required
                  type="password"
                />
              </div>

              <div className="flex items-center justify-between pt-2">
                <Button asChild size="sm" variant="ghost">
                  <Link href="/track">
                    <ArrowLeft aria-hidden="true" className="mr-1.5 size-3.5" />
                    পেছনে যান
                  </Link>
                </Button>
                <Button
                  className="cursor-pointer border-2 border-foreground bg-primary px-5 py-2 text-xs font-bold text-primary-foreground shadow-hard-sm hover:translate-x-0.5 hover:translate-y-0.5 hover:shadow-none"
                  type="submit"
                >
                  <KeyRound aria-hidden="true" className="mr-1.5 size-3.5" />
                  যাচাই করুন
                </Button>
              </div>
            </form>
          </div>
        </div>
      </PageFrame>
    );
  }

  let reportData: CaseTrackResult | null = null;
  let errorMessage =
    "এই Case ID এবং Secret Token দিয়ে কোনো নথি খুঁজে পাওয়া যায়নি।";

  try {
    const response = await getReportByCase(caseId, token);
    reportData = response?.data ?? null;
  } catch (error) {
    console.error("Case tracking failed:", error);
    errorMessage = userFacingError(
      error,
      "কেসের বিবরণ লোড করা যায়নি। Case ID ও Secret Token যাচাই করে আবার চেষ্টা করুন।",
    );
  }

  if (!reportData) {
    return (
      <PageFrame
        badgeText="যাচাই ব্যর্থ"
        breadcrumbs={[
          { label: "কেস ট্র্যাকিং", href: "/track" },
          { label: caseId },
        ]}
        copy="প্রদত্ত তথ্য অনুযায়ী কেসের বিবরণ লোড করা যায়নি।"
        eyebrow={`গোপন কেস / ${caseId}`}
        title="নথি যাচাই ব্যর্থ হয়েছে"
      >
        <div className="mx-auto max-w-lg space-y-6">
          <Alert className="border-destructive/40 bg-destructive/10">
            <AlertCircle aria-hidden="true" className="size-4 text-destructive" />
            <AlertTitle className="text-sm font-bold text-destructive">
              অনুমতি প্রত্যাখ্যাত বা নথি অনুপস্থিত
            </AlertTitle>
            <AlertDescription className="mt-1 text-xs leading-relaxed text-muted-foreground">
              {errorMessage} অনুগ্রহ করে নিশ্চিত হন যে Case ID এবং Secret
              Token উভয়ই নির্ভুলভাবে প্রবেশ করানো হয়েছে।
            </AlertDescription>
          </Alert>

          <div className="flex flex-col gap-3 sm:flex-row sm:justify-center">
            <form action={clearTrackingAction.bind(null, caseId)}>
              <Button
                className="w-full cursor-pointer border-2 border-foreground sm:w-auto"
                type="submit"
                variant="outline"
              >
                <Trash2 aria-hidden="true" className="mr-1.5 size-3.5" />
                সংরক্ষিত টোকেন মুছে আবার চেষ্টা করুন
              </Button>
            </form>
            <Button
              asChild
              className="border-2 border-foreground"
              variant="outline"
            >
              <Link href="/track">
                <ArrowLeft aria-hidden="true" className="mr-1.5 size-3.5" />
                ট্র্যাকিং পেজে ফিরে যান
              </Link>
            </Button>
          </div>
        </div>
      </PageFrame>
    );
  }

  return (
    <PageFrame
      badgeText="ব্যক্তিগত কেস"
      breadcrumbs={[
        { label: "কেস ট্র্যাকিং", href: "/track" },
        { label: caseId },
      ]}
      copy="Case ID ও Secret Token সফলভাবে যাচাই করা হয়েছে। নিচে আপনার রিপোর্টের বর্তমান অগ্রগতি ও টাইমলাইন প্রদর্শিত হচ্ছে।"
      eyebrow={`গোপন কেস / ${caseId}`}
      title={`অভিযোগের অগ্রগতি: ${caseId}`}
    >
      <CaseStatusTimeline report={reportData} />
      <form
        action={clearTrackingAction.bind(null, caseId)}
        className="mt-8 flex justify-center"
      >
        <Button
          className="cursor-pointer border-2 border-border text-xs font-bold"
          type="submit"
          variant="outline"
        >
          <Trash2 aria-hidden="true" className="mr-1.5 size-3.5" />
          এই ডিভাইস থেকে সংরক্ষিত টোকেন মুছুন
        </Button>
      </form>
    </PageFrame>
  );
}
