import { notFound } from "next/navigation";
import type { Metadata } from "next";
import Link from "next/link";
import { Gavel, ShieldAlert, User } from "lucide-react";

import { Button } from "@/components/ui/button";
import { MetaBadge } from "@/components/ui/status-badge";
import { REPORT_STATUS_META } from "@/lib/domain/enums";
import { detectPii } from "@/lib/domain/pii";
import { formatBnAge, formatBnNumber, formatCaseId } from "@/lib/format";
import { cn } from "@/lib/utils";

import { AccessDenied } from "@/components/admin/access-denied";
import { AssignReportButton } from "@/components/admin/assign-report-button";
import { InstitutionResponseForm } from "@/components/admin/institution-response-form";
import { RedactReportForm } from "@/components/admin/redact-report-form";
import { ModerationDecisionForm } from "@/components/admin/moderation-decision-form";
import {
  ReportContextGrid,
  ReportDetailHeader,
  ReportEvidenceSection,
  ReportModerationChecklist,
  ReportNotesTimeline,
  ReportPiiAlert,
  ReportRawNarrative,
  ReportReporterThread,
} from "@/components/admin/reports/detail";
import { guard } from "@/lib/auth/dal";
import { can } from "@/lib/auth/permissions";
import { isReviewable } from "@/lib/domain/moderation";
import { createPageMetadata } from "@/lib/seo";
import { getAdminInstitutions, getModerationReport, getReportEvidence, getUsers } from "@/services";
import { userFacingError } from "@/services/_shared/api-error";

export function generateMetadata(): Metadata {
  return createPageMetadata({
    title: "নথি রিভিউ ও মডারেশন",
    description: "নাগরিক অভিযোগ মডারেশন রিভিউ ও প্রকাশের সিদ্ধান্ত প্যানেল।",
    index: false,
  });
}

export default async function ModerationDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  const access = await guard("report:review", `/admin/reports/${id}`);
  if (!access.allowed) {
    return (
      <AccessDenied capability={access.capability} role={access.session.role} />
    );
  }

  const canAssign = can(access.session.role, "user:write");
  const [response, moderatorsResponse, evidenceResult, institutionsResult] =
    await Promise.allSettled([
      getModerationReport(id),
      canAssign
        ? getUsers({ role: "Moderator", limit: 100 })
        : Promise.resolve(null),
      getReportEvidence(id),
      getAdminInstitutions({ limit: 100, status: "active" }),
    ]);

  if (response.status !== "fulfilled" || !response.value?.data) notFound();

  const report = response.value.data;
  // The dedicated evidence endpoint is authoritative when it answers;
  // the report payload's embedded evidence is the fallback.
  const evidenceLoadError =
    evidenceResult.status === "rejected"
      ? userFacingError(
          evidenceResult.reason,
          "প্রমাণের তালিকা এখন লোড করা যাচ্ছে না। নথির অন্য অংশ ঠিক আছে।",
        )
      : undefined;
  if (evidenceResult.status === "fulfilled" && evidenceResult.value.data.length > 0) {
    report.evidence = evidenceResult.value.data;
  }
  const moderatorsData =
    moderatorsResponse.status === "fulfilled" ? moderatorsResponse.value : null;
  const canRemove = can(access.session.role, "report:remove");
  const isPublished = report.status === "published" || report.status === "resolved";
  const moderators = Array.isArray(moderatorsData?.data)
    ? moderatorsData.data.map((user) => ({ id: user.id, name: user.name }))
    : [];
  const institutionOptions =
    institutionsResult.status === "fulfilled"
      ? institutionsResult.value.data
          .filter((institution) => institution.id)
          .map((institution) => ({ id: institution.id, nameBn: institution.nameBn }))
      : [];

  // Layout-only derivations for the overview header, section nav and the
  // mobile sticky decision bar. Age is computed here (server) so the client
  // header never hydrates against a different clock.
  const age = formatBnAge(report.submittedAt);
  const ageLabel =
    age === "—" ? undefined : age === "১ ঘণ্টার কম" ? age : `${age} আগে`;
  const piiCount = detectPii(report.rawNarrative).length;
  const evidenceCount = report.evidence?.length ?? 0;
  const notesCount = report.moderatorNotes?.length ?? 0;
  const sectionNav = [
    { href: "#narrative", label: "মূল বিবরণ" },
    { href: "#context", label: "বিশদ ও অভিযুক্ত" },
    {
      href: "#evidence",
      label: `প্রমাণ (${formatBnNumber(evidenceCount)})`,
    },
    {
      href: "#reporter-thread",
      label: `অভিযোগকারীর ইনবক্স (${formatBnNumber(report.reporterMessages?.length ?? 0)})`,
    },
    { href: "#institution-response", label: "প্রতিষ্ঠানের জবাব" },
    {
      href: "#timeline",
      label: `নোট ও সময়রেখা (${formatBnNumber(notesCount)})`,
    },
    { href: "#decision-panel", label: "সিদ্ধান্ত", accent: true },
  ];

  return (
    <div className="space-y-5 pb-24 lg:pb-12">
      {/* 1. Full overview header — whole report at a glance */}
      <ReportDetailHeader
        ageLabel={ageLabel}
        isPublished={isPublished}
        report={report}
      />

      {/* 2. Section map: where everything is, one tap away. Sticky inside
          the dashboard scroll area so it survives the long dossier. */}
      <nav
        aria-label="নথির অংশসমূহ"
        className="no-scrollbar sticky top-0 z-30 -mx-4 flex gap-2 overflow-x-auto border-b-2 border-foreground bg-background/95 px-4 py-2 backdrop-blur md:-mx-6 md:px-6"
      >
        {sectionNav.map((item) => (
          <Button
            asChild
            className={cn(
              "shrink-0 shadow-hard-sm",
              !item.accent && "bg-card",
            )}
            key={item.href}
            size="sm"
            variant={item.accent ? "default" : "outline"}
          >
            <Link href={item.href}>
              {item.accent && <Gavel className="size-3.5" />}
              {item.label}
            </Link>
          </Button>
        ))}
      </nav>

      {/* Mobile/tablet sticky decision bar. Zero-height sticky wrapper: the
          bar pins to the bottom of the scroll area for the whole page
          without taking flow height at the top, and page bottom padding
          (pb-24) keeps the last section clear of it. Desktop has the
          sticky rail instead. */}
      <div className="sticky bottom-3 z-40 mt-0! h-0 lg:hidden">
        <div className="absolute inset-x-0 bottom-0 flex items-center gap-2 border-2 border-foreground bg-card p-2.5 shadow-hard">
          <div className="min-w-0 flex-1">
            <p className="truncate font-mono text-[11px] font-bold tracking-wider text-muted-foreground uppercase">
              {formatCaseId(report.publicId)}
              {ageLabel ? ` · ${ageLabel}` : ""}
            </p>
            <div className="mt-0.5 flex flex-wrap items-center gap-1.5">
              <MetaBadge meta={REPORT_STATUS_META[report.status]} short size="sm" />
              {piiCount > 0 && (
                <span className="inline-flex items-center gap-1 text-[11px] font-bold text-destructive">
                  <ShieldAlert className="size-3" />
                  {formatBnNumber(piiCount)}টি PII
                </span>
              )}
            </div>
          </div>
          <Button asChild className="shrink-0" size="lg">
            <Link href="#decision-panel">
              <Gavel className="size-4" />
              সিদ্ধান্ত
            </Link>
          </Button>
        </div>
      </div>

      {/* 3. Dossier + decision rail.
          Mobile: single column, decision reached via the sticky bar.
          Tablet: single wide column with two-column section interiors and
          a two-column rail-card grid below.
          Desktop (lg+): main dossier + sticky decision rail. */}
      <div className="grid items-start gap-5 xl:gap-6 lg:grid-cols-[minmax(0,1fr)_340px] xl:grid-cols-[minmax(0,1fr)_400px]">
        {/* Main column. @container so section interiors respond to the
            column width (which shrinks when the rail appears), not the
            viewport. */}
        <div className="@container min-w-0 space-y-5">
          {/* PII & privacy safeguard alert */}
          <ReportPiiAlert report={report} />

          <section className="scroll-mt-16" id="narrative">
            <ReportRawNarrative report={report} />
          </section>

          <section className="scroll-mt-16" id="context">
            <ReportContextGrid report={report} />
          </section>

          <section className="scroll-mt-16" id="evidence">
            <ReportEvidenceSection
              canDelete={canRemove}
              loadError={evidenceLoadError}
              report={report}
            />
          </section>

          <section className="scroll-mt-16" id="reporter-thread">
            <ReportReporterThread report={report} />
          </section>

          <section className="scroll-mt-16" id="institution-response">
            <InstitutionResponseForm
              institutionId={report.institution?.id || undefined}
              institutionName={report.institution?.nameBn || report.institutionName}
              institutionSlug={report.institution?.slug || undefined}
              reportId={report.id}
              responses={report.responses ?? []}
            />
          </section>

          <section className="scroll-mt-16" id="timeline">
            <ReportNotesTimeline report={report} />
          </section>
        </div>

        {/* Decision rail: assignment → checklist → redaction → decision.
            Tablet: cards pair up two-across, decision spans full width.
            Desktop: sticky rail with its own scroll, so the decision form
            (taller than the viewport when publishing) is always reachable
            without losing the dossier beside it. */}
        <div
          className="grid scroll-mt-16 gap-5 md:grid-cols-2 lg:sticky lg:top-14 lg:max-h-[calc(100svh-9rem)] lg:grid-cols-1 lg:overflow-y-auto lg:pr-1.5 lg:pb-1.5 lg:[scrollbar-width:thin]"
          id="decision-panel"
        >
          {/* Assignment card (admin only) */}
          {canAssign && (
            <div className="border-2 border-foreground bg-card p-5 shadow-hard">
              <div className="mb-4 flex items-start gap-3">
                <span className="grid size-9 min-h-11 min-w-11 shrink-0 place-items-center border border-foreground bg-primary/20 text-primary">
                  <User className="size-4 text-foreground" />
                </span>
                <div>
                  <h3 className="font-heading text-sm font-bold text-foreground">
                    রিভিউ দায়িত্ব বণ্টন
                  </h3>
                  <p className="text-xs text-muted-foreground">
                    নথিটির দায়িত্ব নির্দিষ্ট মডারেটরের বরাদ্দে দিন
                  </p>
                </div>
              </div>
              <AssignReportButton
                assignedId={report.assignedTo?.id}
                moderators={moderators}
                reportId={report.id}
              />
            </div>
          )}

          {/* Quick SOP checklist for moderators */}
          <ReportModerationChecklist />

          {/* Standalone redaction save */}
          <div className="md:col-span-2 lg:col-span-1">
            <RedactReportForm
              initialNarrative={report.rawNarrative}
              reportId={report.id}
            />
          </div>

          {/* Moderation decision form */}
          <div className="md:col-span-2 lg:col-span-1">
            <ModerationDecisionForm
              canRemove={canRemove}
              institutionOptions={institutionOptions}
              report={report}
            />
          </div>

          {/* Notice for non-reviewable reports */}
          {!isReviewable(report) && !canRemove && (
            <div className="border-2 border-border bg-muted/40 p-5 shadow-hard-sm md:col-span-2 lg:col-span-1">
              <p className="text-sm font-bold text-foreground">
                এই নথির পর্যালোচনা সম্পন্ন।
              </p>
              <p className="mt-1 text-xs leading-5 text-muted-foreground">
                নথিটি ইতোমধ্যে চূড়ান্ত বা প্রকাশিত অবস্থায় রয়েছে; মডারেটর স্তরে কোনো
                নতুন অ্যাকশন আবশ্যক নয়।
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
