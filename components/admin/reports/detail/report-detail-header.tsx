"use client";

import { toast } from "sonner";
import Link from "next/link";
import { useState, type ComponentType, type ReactNode } from "react";
import {
  ArrowLeft,
  Banknote,
  Building2,
  CalendarClock,
  Check,
  Copy,
  ExternalLink,
  FileCheck,
  Gavel,
  MapPin,
  ShieldAlert,
  ShieldCheck,
  Tags,
  UserCheck,
  UserX,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { MetaBadge, StatusBadge } from "@/components/ui/status-badge";
import {
  MONEY_TYPE_META,
  REPORT_CATEGORY_META,
  REPORT_STATUS_META,
  VERIFICATION_LEVEL_META,
} from "@/lib/domain/enums";
import { areaName } from "@/lib/domain/geo";
import { officeNameBn } from "@/lib/domain/office-name";
import { detectPii } from "@/lib/domain/pii";
import {
  formatBnCurrency,
  formatBnDateTime,
  formatBnDateWithPrecision,
  formatBnNumber,
  formatCaseId,
} from "@/lib/format";
import { cn } from "@/lib/utils";
import type { ModerationReport } from "@/services/_shared/types";

type ReportDetailHeaderProps = {
  report: ModerationReport;
  isPublished: boolean;
  /**
   * Queue age ("৩ দিন ৪ ঘণ্টা") computed on the server in the page, so this
   * client component never compares the server clock with the browser's
   * during hydration. See `formatBnAge`.
   */
  ageLabel?: string;
};

/**
 * The dossier overview: everything a moderator needs to triage the report
 * before reading a word of it — case, status, category, institution, area,
 * money, verification, age, assignee, evidence and risk/PII flags — in one
 * ledger grid, so no fact is buried in a section further down the page.
 * The sections below remain the place where each fact is worked on.
 */
export function ReportDetailHeader({
  report,
  isPublished,
  ageLabel,
}: ReportDetailHeaderProps) {
  const [copied, setCopied] = useState(false);
  const caseIdFormatted = formatCaseId(report.publicId);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(caseIdFormatted);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error("কপি করা যায়নি। নম্বরটি নিজে লিখে রাখুন।");
    }
  };

  const money = report.money;
  const overcharge =
    money?.amount !== undefined && money?.officialFee !== undefined
      ? money.amount - money.officialFee
      : undefined;
  const evidenceCount = report.evidence?.length ?? 0;
  const office = officeNameBn(report.location?.officeName);
  const institutionName =
    report.institution?.nameBn || report.institutionName || "প্রতিষ্ঠান চিহ্নিত হয়নি";

  // Risk flags, derived exactly as the PII alert below derives them, so the
  // overview and the alert can never disagree.
  const piiCount = detectPii(report.rawNarrative).length;
  const accusedWithNames = (report.accused ?? []).filter(
    (person) => person.nameSubmitted && person.nameSubmitted !== "—",
  ).length;
  const flags: Array<{ label: string; tone: "danger" | "warning" }> = [
    ...(piiCount > 0
      ? [
          {
            label: `${formatBnNumber(piiCount)}টি ব্যক্তিগত তথ্য (PII) শনাক্ত`,
            tone: "danger" as const,
          },
        ]
      : []),
    ...(accusedWithNames > 0
      ? [
          {
            label: `${formatBnNumber(accusedWithNames)} জন অভিযুক্তের নাম জমা (§৭)`,
            tone: "danger" as const,
          },
        ]
      : []),
    ...(!report.assignedTo
      ? [{ label: "দায়িত্বপ্রাপ্ত নেই", tone: "warning" as const }]
      : []),
    ...(evidenceCount === 0
      ? [{ label: "কোনো প্রমাণ সংযুক্ত নেই", tone: "warning" as const }]
      : []),
    ...(report.reporterMessages?.at(-1)?.from === "reporter"
      ? [{ label: "অভিযোগকারীর উত্তর অপেক্ষমাণ", tone: "warning" as const }]
      : []),
  ];
  const hasDangerFlag = flags.some((flag) => flag.tone === "danger");

  return (
    <header className="border-2 border-foreground bg-card shadow-hard">
      {/* Top bar: back to queue · copy case id · public page · jump to decision */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border px-4 py-3 sm:px-6 sm:py-4">
        <Button asChild size="sm" variant="outline">
          <Link href="/admin/reports">
            <ArrowLeft className="size-3.5" />
            কিউতে ফিরুন
          </Link>
        </Button>

        <div className="flex flex-wrap items-center gap-2">
          <Button onClick={handleCopy} size="sm" type="button" variant="outline">
            {copied ? (
              <>
                <Check className="size-3 text-primary" />
                <span>কপি হয়েছে</span>
              </>
            ) : (
              <>
                <Copy className="size-3 text-muted-foreground" />
                <span>{caseIdFormatted}</span>
              </>
            )}
          </Button>

          {isPublished && (
            <Button asChild size="sm" variant="outline">
              <Link href={`/reports/${report.slug}`} rel="noreferrer" target="_blank">
                <span>পাবলিক পেজ</span>
                <ExternalLink className="size-3" />
              </Link>
            </Button>
          )}

          <Button asChild size="sm">
            <Link href="#decision-panel">
              <Gavel className="size-3.5" />
              সিদ্ধান্ত প্যানেল
            </Link>
          </Button>
        </div>
      </div>

      {/* Title block */}
      <div className="space-y-2 px-4 pt-5 sm:px-6">
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-mono text-[13px] font-bold uppercase tracking-[.15em] text-primary">
            Case Dossier · {caseIdFormatted}
          </span>
          <MetaBadge meta={REPORT_STATUS_META[report.status]} />
          <MetaBadge meta={REPORT_CATEGORY_META[report.category]} />
          <MetaBadge meta={VERIFICATION_LEVEL_META[report.verificationLevel]} />
        </div>

        <h1 className="font-heading text-2xl font-black tracking-tight text-balance text-foreground sm:text-3xl">
          {report.title || `নথি ${caseIdFormatted}`}
        </h1>

        {report.summary && (
          <p className="max-w-3xl text-sm leading-6 text-muted-foreground">
            {report.summary}
          </p>
        )}
      </div>

      {/* Overview ledger: the whole report at a glance */}
      <dl className="mt-5 grid grid-cols-2 gap-px border-t-2 border-foreground bg-border md:grid-cols-3 xl:grid-cols-4">
        <OverviewFact icon={Building2} label="প্রতিষ্ঠান">
          <span className="font-bold">{institutionName}</span>
          {office && (
            <span className="block text-xs font-normal text-muted-foreground">
              শাখা/দপ্তর: {office}
            </span>
          )}
        </OverviewFact>

        <OverviewFact icon={MapPin} label="এলাকা">
          <span className="font-bold">{areaName(report.location?.area)}</span>
        </OverviewFact>

        <OverviewFact icon={Banknote} label="অর্থের দাবি">
          {money?.amount !== undefined ? (
            <>
              <span className="text-base font-black">
                {formatBnCurrency(money.amount)}
              </span>{" "}
              {money.type && (
                <MetaBadge meta={MONEY_TYPE_META[money.type]} short size="sm" />
              )}
              {overcharge !== undefined && overcharge > 0 && (
                <span className="block text-xs font-bold text-destructive">
                  সরকারি ফি’র অতিরিক্ত +{formatBnCurrency(overcharge)}
                </span>
              )}
            </>
          ) : (
            <span className="text-muted-foreground">অঙ্ক উল্লেখ নেই</span>
          )}
        </OverviewFact>

        <OverviewFact icon={ShieldCheck} label="যাচাইয়ের স্তর">
          <MetaBadge meta={VERIFICATION_LEVEL_META[report.verificationLevel]} />
        </OverviewFact>

        <OverviewFact icon={CalendarClock} label="জমা ও বয়স">
          <span className="font-bold">
            {ageLabel ?? formatBnDateTime(report.submittedAt)}
          </span>
          <span className="block text-xs font-normal text-muted-foreground">
            জমা: {formatBnDateTime(report.submittedAt)} · ঘটনা:{" "}
            {formatBnDateWithPrecision(
              report.incidentDate?.from,
              report.incidentDate?.precision ?? "unknown",
            )}
          </span>
        </OverviewFact>

        <OverviewFact icon={report.assignedTo ? UserCheck : UserX} label="দায়িত্বপ্রাপ্ত">
          {report.assignedTo ? (
            <span className="font-bold">{report.assignedTo.name}</span>
          ) : (
            <span className="font-bold text-destructive">দায়িত্বহীন কিউ</span>
          )}
        </OverviewFact>

        <OverviewFact icon={FileCheck} label="সংযুক্ত প্রমাণ">
          <span className="font-bold">
            {evidenceCount > 0
              ? `${formatBnNumber(evidenceCount)}টি ফাইল`
              : "প্রমাণহীন"}
          </span>
          {(report.publicEvidenceCount ?? 0) > 0 && (
            <span className="block text-xs font-normal text-muted-foreground">
              এর মধ্যে {formatBnNumber(report.publicEvidenceCount)}টি পাবলিক
              (রিডাক্টেড)
            </span>
          )}
        </OverviewFact>

        <OverviewFact icon={Tags} label="শ্রেণি ও অবস্থা">
          <span className="font-bold">
            {REPORT_CATEGORY_META[report.category].label}
          </span>
          <span className="block text-xs font-normal text-muted-foreground">
            অবস্থা: {REPORT_STATUS_META[report.status].label}
          </span>
        </OverviewFact>
      </dl>

      {/* Risk / PII flags strip */}
      <div
        className={cn(
          "flex flex-wrap items-center gap-2 border-t-2 border-foreground px-4 py-3 sm:px-6",
          hasDangerFlag
            ? "bg-destructive/10"
            : flags.length > 0
              ? "bg-[var(--chart-5)]/15"
              : "bg-secondary/40",
        )}
      >
        <span className="inline-flex items-center gap-1.5 text-xs font-black tracking-wide text-foreground uppercase">
          {flags.length > 0 ? (
            <ShieldAlert
              className={cn(
                "size-4",
                hasDangerFlag ? "text-destructive" : "text-foreground",
              )}
            />
          ) : (
            <ShieldCheck className="size-4 text-primary" />
          )}
          ঝুঁকি পতাকা
        </span>
        {flags.length > 0 ? (
          flags.map((flag) => (
            <StatusBadge key={flag.label} size="sm" tone={flag.tone}>
              {flag.label}
            </StatusBadge>
          ))
        ) : (
          <span className="text-xs font-medium text-muted-foreground">
            কোনো ঝুঁকি পতাকা নেই — তবু প্রকাশের আগে বিবরণ নিজে পড়ে দেখুন।
          </span>
        )}
      </div>
    </header>
  );
}

function OverviewFact({
  icon: Icon,
  label,
  children,
}: {
  icon: ComponentType<{ className?: string }>;
  label: string;
  children: ReactNode;
}) {
  return (
    <div className="min-w-0 bg-card px-4 py-3.5 sm:px-5">
      <dt className="mb-1.5 flex items-center gap-1.5 text-[11px] font-bold tracking-wider text-muted-foreground uppercase">
        <Icon className="size-3.5 shrink-0 text-primary" />
        {label}
      </dt>
      <dd className="text-sm leading-6 break-words text-foreground">{children}</dd>
    </div>
  );
}
