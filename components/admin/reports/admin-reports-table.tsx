"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { toast } from "sonner";
import {
  AlertTriangle,
  ArrowRight,
  Coins,
  Loader2,
  MapPin,
  ShieldCheck,
  UserCheck,
  UserX,
} from "lucide-react";

import { bulkAssignModeratorAction } from "@/app/(dashboard)/admin/reports/actions";
import {
  AdminTableCell,
  AdminTableHead,
  AgeChip,
  BulkActionBar,
  CaseIdBadge,
  UnknownBadge,
} from "@/components/admin/admin-primitives";
import { ConfirmActionDialog } from "@/components/admin/confirm-action-dialog";
import {
  AdminMobileCard,
  StretchedLink,
  raiseInteractiveClass,
} from "@/components/admin/data-table";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Table, TableBody, TableHeader, TableRow } from "@/components/ui/table";
import { MetaBadge, StatusBadge } from "@/components/ui/status-badge";
import {
  MODERATION_STATUSES,
  REPORT_CATEGORY_META,
  REPORT_STATUS_META,
  VERIFICATION_LEVEL_META,
} from "@/lib/domain/enums";
import { areaName } from "@/lib/domain/geo";
import { officeNameBn } from "@/lib/domain/office-name";
import { formatBnNumber, formatBnRelative, formatCaseId } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { ModerationReport } from "@/services";
import { AdminReportsEmptyState } from "./admin-reports-empty-state";

type AdminReportsTableProps = {
  reports: ModerationReport[];
  hasActiveFilters?: boolean;
  /** Staff who can take assignments; only passed for Admins (user:write). */
  moderators?: Array<{ id: string; name: string }>;
  canBulkAssign?: boolean;
};

function institutionOf(report: ModerationReport) {
  const name =
    report.institution?.nameBn || report.institutionName || "প্রতিষ্ঠানের নাম জানা নেই";
  const unknown =
    report.institutionNameUnknown ||
    name === "অজানা প্রতিষ্ঠান" ||
    name === "প্রতিষ্ঠানের নাম জানা নেই";
  return { name, unknown, office: officeNameBn(report.location?.officeName) };
}

/** PII cell: absent internal data is "unknown", never "ঝুঁকি নেই". */
function PiiCell({ report }: { report: ModerationReport }) {
  if (report.internalVisible === false) return <UnknownBadge>PII অজানা</UnknownBadge>;
  const findings = report.piiFindings;
  if (findings.length > 0) {
    return (
      <StatusBadge icon={<AlertTriangle />} size="sm" tone="danger">
        {findings.length > 1
          ? `${findings[0]} +${formatBnNumber(findings.length - 1)}`
          : findings[0]}
      </StatusBadge>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
      <ShieldCheck className="size-3.5" />
      ঝুঁকি নেই
    </span>
  );
}

/** Assignment cell: absent internal data is "unknown", never "দায়িত্বহীন". */
function AssignmentCell({ report }: { report: ModerationReport }) {
  if (report.internalVisible === false) return <UnknownBadge>দায়িত্ব অজানা</UnknownBadge>;
  if (report.assignedTo) {
    return (
      <span className="inline-flex items-center gap-1 text-xs font-medium text-foreground">
        <UserCheck className="size-3.5" />
        {report.assignedTo.name}
      </span>
    );
  }
  return (
    <StatusBadge icon={<UserX />} size="sm" tone="warning">
      দায়িত্বহীন
    </StatusBadge>
  );
}

function isActive(report: ModerationReport) {
  return (MODERATION_STATUSES as readonly string[]).includes(report.status);
}

/**
 * Queue table with Admin bulk assignment. Rows/cards are fully clickable
 * via the shared stretched-link pattern (checkbox + রিভিউ raised above
 * it). Bulk work loops the per-report assign action server-side, asks for
 * confirmation with the current-owner breakdown first, and the toast
 * reports partial failure honestly, keeping the selection for retry.
 */
export function AdminReportsTable({
  reports,
  hasActiveFilters,
  moderators = [],
  canBulkAssign = false,
}: AdminReportsTableProps) {
  const [selected, setSelected] = useState<ReadonlySet<string>>(new Set());
  const [moderatorId, setModeratorId] = useState("auto");
  const [pending, startTransition] = useTransition();

  if (reports.length === 0) {
    return <AdminReportsEmptyState hasActiveFilters={hasActiveFilters} />;
  }

  const selectedReports = reports.filter((report) => selected.has(report.id));
  const selectedIds = selectedReports.map((report) => report.id);
  const allSelected = selectedIds.length === reports.length;
  const someSelected = selectedIds.length > 0 && !allSelected;

  const toggle = (reportId: string, checked: boolean) =>
    setSelected((current) => {
      const next = new Set(current);
      if (checked) next.add(reportId);
      else next.delete(reportId);
      return next;
    });

  const moderatorOptions = [
    { value: "auto", label: "স্বয়ংক্রিয় বণ্টন (Round Robin)" },
    ...moderators.map((moderator) => ({ value: moderator.id, label: moderator.name })),
    { value: "", label: "দায়িত্ব সরিয়ে নিন" },
  ];
  const targetLabel =
    moderatorOptions.find((option) => option.value === moderatorId)?.label ?? moderatorId;
  const ownerBreakdown = (() => {
    const counts = new Map<string, number>();
    for (const report of selectedReports) {
      const owner =
        report.internalVisible === false
          ? "দায়িত্ব অজানা"
          : (report.assignedTo?.name ?? "দায়িত্বহীন");
      counts.set(owner, (counts.get(owner) ?? 0) + 1);
    }
    return [...counts.entries()]
      .map(([owner, count]) => `${owner}: ${formatBnNumber(count)}টি`)
      .join(" · ");
  })();

  const runBulkAssign = () =>
    startTransition(async () => {
      const result = await bulkAssignModeratorAction(selectedIds, moderatorId);
      if (result.error) {
        toast.error(result.error);
        return;
      }
      const succeeded = result.succeeded ?? 0;
      const failed = result.failed ?? 0;
      if (failed > 0) {
        // Keep the selection: failed rows can be retried without
        // re-selecting; re-assigning a succeeded row is harmless.
        toast.warning(
          `${formatBnNumber(succeeded)}টি নথির দায়িত্ব হালনাগাদ হয়েছে, ${formatBnNumber(failed)}টি হয়নি। নির্বাচন রাখা হয়েছে — আবার চেষ্টা করুন।`,
        );
      } else {
        toast.success(`${formatBnNumber(succeeded)}টি নথির দায়িত্ব হালনাগাদ হয়েছে।`);
        setSelected(new Set());
      }
    });

  return (
    <div className="space-y-4">
      {canBulkAssign && selectedIds.length > 0 && (
        <BulkActionBar count={selectedIds.length} unitLabel="নথি">
          <Select
            disabled={pending}
            items={moderatorOptions}
            onValueChange={(value) => setModeratorId(value ?? "auto")}
            value={moderatorId}
          >
            <SelectTrigger aria-label="দায়িত্বপ্রাপ্ত মডারেটর" className="min-w-56" size="sm">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {moderatorOptions.map((option) => (
                <SelectItem key={option.value || "unassign"} value={option.value}>
                  {option.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <ConfirmActionDialog
            confirmLabel="দায়িত্ব দিন"
            confirmVariant={moderatorId === "" ? "destructive" : "default"}
            description={`${formatBnNumber(selectedIds.length)}টি নথি “${targetLabel}”-এর কাছে যাবে। বর্তমান দায়িত্ব — ${ownerBreakdown}।${
              moderatorId === ""
                ? " দায়িত্ব সরালে নথিগুলো মালিকহীন হয়ে যাবে এবং আগের মডারেটর সিদ্ধান্ত নিতে পারবেন না।"
                : ""
            } কোনোটি ব্যর্থ হলে তা আলাদা করে জানানো হবে।`}
            onConfirm={runBulkAssign}
            pending={pending}
            title="দায়িত্ব বণ্টন নিশ্চিত করবেন?"
            triggerIcon={pending ? <Loader2 className="animate-spin" /> : undefined}
            triggerLabel="দায়িত্ব দিন"
          />
          <Button
            disabled={pending}
            onClick={() => setSelected(new Set())}
            size="sm"
            type="button"
            variant="ghost"
          >
            নির্বাচন মুছুন
          </Button>
        </BulkActionBar>
      )}

      {/* Mobile cards — whole card clickable, controls raised above link */}
      <div className="flex flex-col gap-3 md:hidden">
        {reports.map((report) => {
          const institution = institutionOf(report);
          const href = `/admin/reports/${report.id}`;
          return (
            <AdminMobileCard key={report.id}>
              <div className="flex items-center justify-between gap-2 border-b border-border pb-2">
                <span className="flex items-center gap-2">
                  {canBulkAssign && (
                    <span className={raiseInteractiveClass}>
                      <Checkbox
                        aria-label={`নথি নির্বাচন করুন: ${report.title || formatCaseId(report.publicId)}`}
                        checked={selected.has(report.id)}
                        disabled={pending}
                        onChange={(event) => toggle(report.id, event.target.checked)}
                      />
                    </span>
                  )}
                  <CaseIdBadge>{formatCaseId(report.publicId)}</CaseIdBadge>
                </span>
                <MetaBadge meta={REPORT_STATUS_META[report.status]} short size="sm" />
              </div>

              <h3 className="mt-2.5 font-heading text-sm font-bold text-foreground">
                <StretchedLink href={href}>
                  {report.title || "শিরোনাম উল্লেখ করা হয়নি"}
                </StretchedLink>
              </h3>
              <p className="mt-1 text-xs text-muted-foreground">
                <span className={cn(institution.unknown && "font-semibold text-destructive")}>
                  {institution.name}
                </span>
                {institution.office && <span> · শাখা: {institution.office}</span>}
              </p>

              <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-border pt-2.5">
                <MetaBadge meta={REPORT_CATEGORY_META[report.category]} short size="sm" />
                <PiiCell report={report} />
                <AssignmentCell report={report} />
                {report.location?.area && report.location.area !== "unknown" && (
                  <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
                    <MapPin className="size-3 text-primary" />
                    {areaName(report.location.area)}
                  </span>
                )}
                {(report.money?.amount ?? 0) > 0 && (
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-destructive">
                    <Coins className="size-3" />৳{formatBnNumber(report.money?.amount)}
                  </span>
                )}
              </div>

              <div className="mt-3 flex items-center justify-between gap-2 border-t border-border pt-2.5">
                <AgeChip active={isActive(report)} since={report.submittedAt} />
                <span className={raiseInteractiveClass}>
                  <Button asChild size="sm">
                    <Link href={href}>
                      রিভিউ
                      <ArrowRight />
                    </Link>
                  </Button>
                </span>
              </div>
            </AdminMobileCard>
          );
        })}
      </div>

      {/* Desktop table — same stretched-link row, same badges */}
      <div className="hidden overflow-x-auto border-2 border-foreground bg-card shadow-hard-sm md:block">
        <Table>
          <TableHeader>
            <TableRow className="border-b-2 border-foreground bg-muted/40 hover:bg-muted/40">
              {canBulkAssign && (
                <AdminTableHead className="w-10 pl-4">
                  <Checkbox
                    aria-label="এই পৃষ্ঠার সব নথি নির্বাচন করুন"
                    checked={allSelected}
                    disabled={pending}
                    ref={(el) => {
                      if (el) el.indeterminate = someSelected;
                    }}
                    onChange={(event) =>
                      setSelected(
                        event.target.checked
                          ? new Set(reports.map((report) => report.id))
                          : new Set(),
                      )
                    }
                  />
                </AdminTableHead>
              )}
              <AdminTableHead className="pl-4">শিরোনাম ও প্রতিষ্ঠান</AdminTableHead>
              <AdminTableHead>প্রশাসনিক এলাকা</AdminTableHead>
              <AdminTableHead>ধরন</AdminTableHead>
              <AdminTableHead>প্রকাশ্য প্রমাণ / যাচাই</AdminTableHead>
              <AdminTableHead>গোপনীয়তা (PII)</AdminTableHead>
              <AdminTableHead>অর্থ</AdminTableHead>
              <AdminTableHead>দায়িত্বে</AdminTableHead>
              <AdminTableHead align="right">জমা ও বয়স</AdminTableHead>
              <AdminTableHead align="right">অবস্থা</AdminTableHead>
              <AdminTableHead align="right" className="pr-4">
                একশন
              </AdminTableHead>
            </TableRow>
          </TableHeader>

          <TableBody>
            {reports.map((report) => {
              const institution = institutionOf(report);
              const href = `/admin/reports/${report.id}`;
              const publicEvidence = report.publicEvidenceCount ?? report.evidence?.length ?? 0;
              return (
                <TableRow
                  className="group relative transition-colors hover:bg-primary/5 focus-within:bg-primary/5"
                  key={report.id}
                >
                  {canBulkAssign && (
                    <AdminTableCell className="pl-4">
                      <span className={raiseInteractiveClass}>
                        <Checkbox
                          aria-label={`নথি নির্বাচন করুন: ${report.title || formatCaseId(report.publicId)}`}
                          checked={selected.has(report.id)}
                          disabled={pending}
                          onChange={(event) => toggle(report.id, event.target.checked)}
                        />
                      </span>
                    </AdminTableCell>
                  )}
                  <AdminTableCell className="max-w-80 pl-4">
                    <div className="flex flex-col gap-1">
                      <div className="flex items-center gap-2">
                        <CaseIdBadge>{formatCaseId(report.publicId)}</CaseIdBadge>
                        <StretchedLink
                          className="truncate font-heading text-sm font-bold text-foreground group-hover:text-primary"
                          href={href}
                        >
                          {report.title || "শিরোনাম উল্লেখ করা হয়নি"}
                        </StretchedLink>
                      </div>
                      <div className="flex flex-wrap items-center gap-x-1.5 text-xs text-muted-foreground">
                        <span
                          className={cn(
                            institution.unknown && "font-semibold text-destructive",
                          )}
                        >
                          {institution.name}
                        </span>
                        {institution.office && <span>· শাখা: {institution.office}</span>}
                      </div>
                    </div>
                  </AdminTableCell>

                  <AdminTableCell>
                    <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
                      <MapPin className="size-3.5 shrink-0 text-primary" />
                      <span className="max-w-28 truncate">
                        {report.location?.area && report.location.area !== "unknown"
                          ? areaName(report.location.area)
                          : "উল্লেখ নেই"}
                      </span>
                    </span>
                  </AdminTableCell>

                  <AdminTableCell>
                    <MetaBadge meta={REPORT_CATEGORY_META[report.category]} short size="sm" />
                  </AdminTableCell>

                  <AdminTableCell>
                    <span className="flex flex-col items-start gap-1">
                      <span className="text-xs font-bold tabular-nums">
                        {publicEvidence > 0
                          ? `${formatBnNumber(publicEvidence)}টি প্রকাশ্য প্রমাণ`
                          : "প্রকাশ্য প্রমাণ নেই"}
                      </span>
                      <MetaBadge
                        meta={VERIFICATION_LEVEL_META[report.verificationLevel]}
                        short
                        size="sm"
                      />
                    </span>
                  </AdminTableCell>

                  <AdminTableCell>
                    <PiiCell report={report} />
                  </AdminTableCell>

                  <AdminTableCell>
                    {(report.money?.amount ?? 0) > 0 ? (
                      <span className="inline-flex items-center gap-1 text-xs font-bold tabular-nums text-destructive">
                        <Coins className="size-3.5" />৳{formatBnNumber(report.money?.amount)}
                      </span>
                    ) : (
                      <span className="text-xs text-muted-foreground">—</span>
                    )}
                  </AdminTableCell>

                  <AdminTableCell>
                    <AssignmentCell report={report} />
                  </AdminTableCell>

                  <AdminTableCell align="right">
                    <span className="flex flex-col items-end gap-1">
                      <span className="text-xs text-muted-foreground">
                        {formatBnRelative(report.submittedAt)}
                      </span>
                      <AgeChip active={isActive(report)} since={report.submittedAt} />
                    </span>
                  </AdminTableCell>

                  <AdminTableCell align="right">
                    <MetaBadge meta={REPORT_STATUS_META[report.status]} short size="sm" />
                  </AdminTableCell>

                  <AdminTableCell align="right" className="pr-4">
                    <span className={raiseInteractiveClass}>
                      <Button asChild size="sm" variant="outline">
                        <Link href={href}>
                          রিভিউ
                          <ArrowRight />
                        </Link>
                      </Button>
                    </span>
                  </AdminTableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
