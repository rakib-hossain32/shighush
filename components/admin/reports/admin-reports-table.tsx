"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { toast } from "sonner";

import { bulkAssignModeratorAction } from "@/app/(dashboard)/admin/reports/actions";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  AlertTriangle,
  ArrowRight,
  Coins,
  MapPin,
  ShieldCheck,
  UserCheck,
  UserX,
} from "lucide-react";
import {
  Table,
  TableBody,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  AdminTableCell,
  AdminTableHead,
} from "@/components/admin/admin-primitives";
import { MetaBadge, StatusBadge } from "@/components/ui/status-badge";
import {
  REPORT_CATEGORY_META,
  REPORT_STATUS_META,
  VERIFICATION_LEVEL_META,
} from "@/lib/domain/enums";
import { areaName } from "@/lib/domain/geo";
import { officeNameBn } from "@/lib/domain/office-name";
import { formatBnNumber, formatBnRelative, formatCaseId } from "@/lib/format";
import type { ModerationReport } from "@/services";
import { AdminReportsEmptyState } from "./admin-reports-empty-state";

type AdminReportsTableProps = {
  reports: ModerationReport[];
  hasActiveFilters?: boolean;
  /** Staff who can take assignments; only passed for Admins (user:write). */
  moderators?: Array<{ id: string; name: string }>;
  canBulkAssign?: boolean;
};

/**
 * Queue table with Admin bulk assignment. Bulk work loops the existing
 * per-report assign action sequentially server-side (no bulk endpoint),
 * and the toast reports partial failure honestly.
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

  const selectedIds = reports
    .filter((report) => selected.has(report.id))
    .map((report) => report.id);
  const allSelected = selectedIds.length === reports.length;

  const toggle = (reportId: string, checked: boolean) =>
    setSelected((current) => {
      const next = new Set(current);
      if (checked) next.add(reportId);
      else next.delete(reportId);
      return next;
    });

  const moderatorOptions = [
    { value: "auto", label: "স্বয়ংক্রিয় বণ্টন (Round Robin)" },
    ...moderators.map((moderator) => ({
      value: moderator.id,
      label: moderator.name,
    })),
    { value: "", label: "দায়িত্ব সরিয়ে নিন" },
  ];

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
        toast.warning(
          `${formatBnNumber(succeeded)}টি নথির দায়িত্ব হালনাগাদ হয়েছে, ${formatBnNumber(failed)}টি হয়নি। ব্যর্থগুলো আবার চেষ্টা করুন।`,
        );
      } else {
        toast.success(
          `${formatBnNumber(succeeded)}টি নথির দায়িত্ব হালনাগাদ হয়েছে।`,
        );
      }
      setSelected(new Set());
    });

  return (
    <div className="space-y-4">
      {canBulkAssign && selectedIds.length > 0 && (
        <div
          className="flex flex-wrap items-center gap-3 border-2 border-foreground bg-card p-3 shadow-hard-sm"
          role="status"
        >
          <span className="text-sm font-bold">
            {formatBnNumber(selectedIds.length)}টি নথি নির্বাচিত
          </span>
          <Select
            disabled={pending}
            items={moderatorOptions}
            onValueChange={(value) => setModeratorId(value ?? "auto")}
            value={moderatorId}
          >
            <SelectTrigger
              aria-label="দায়িত্বপ্রাপ্ত মডারেটর"
              className="min-w-56"
              size="sm"
            >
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
          <Button disabled={pending} onClick={runBulkAssign} size="sm" type="button">
            দায়িত্ব দিন
          </Button>
          <Button
            disabled={pending}
            onClick={() => setSelected(new Set())}
            size="sm"
            type="button"
            variant="ghost"
          >
            নির্বাচন মুছুন
          </Button>
        </div>
      )}
      {/* Mobile Card List (Hidden on md and up) */}
      <div className="flex flex-col gap-3 md:hidden">
        {reports.map((report) => {
          const categoryMeta = REPORT_CATEGORY_META[report.category];
          const statusMeta = REPORT_STATUS_META[report.status];
          const institutionName =
            report.institution?.nameBn ||
            report.institutionName ||
            "প্রতিষ্ঠানের নাম জানা নেই";
          const institutionUnknown =
            report.institutionNameUnknown ||
            institutionName === "অজানা প্রতিষ্ঠান" ||
            institutionName === "প্রতিষ্ঠানের নাম জানা নেই";
          const officeName = officeNameBn(report.location?.officeName);
          const piiCount = report.piiFindings?.length || 0;
          const href = `/admin/reports/${report.id}`;

          return (
            <div
              key={report.id}
              className="border-2 border-foreground bg-card p-4 shadow-hard-sm"
            >
              <div className="flex items-center justify-between gap-2 border-b border-border/60 pb-2">
                <span className="flex items-center gap-2">
                  {canBulkAssign && (
                    <Checkbox
                      aria-label={`নথি নির্বাচন করুন: ${report.title || formatCaseId(report.publicId)}`}
                      checked={selected.has(report.id)}
                      disabled={pending}
                      onChange={(event) => toggle(report.id, event.target.checked)}
                    />
                  )}
                  <span className="border-2 border-primary/40 bg-primary/10 px-2 py-0.5 text-xs font-bold text-primary">
                    {formatCaseId(report.publicId)}
                  </span>
                </span>
                {statusMeta && <MetaBadge meta={statusMeta} short size="sm" />}
              </div>

              <div className="mt-2.5">
                <h3 className="font-heading text-sm font-bold text-foreground">
                  {report.title || "শিরোনাম উল্লেখ করা হয়নি"}
                </h3>
                <p className="mt-1 text-xs text-muted-foreground">
                  <span className={institutionUnknown ? "font-semibold text-warning dark:text-warning" : ""}>
                    {institutionName}
                  </span>
                  {officeName && <span> · শাখা: {officeName}</span>}
                </p>
              </div>

              <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-border/40 pt-2.5 text-xs text-muted-foreground">
                {categoryMeta && <MetaBadge meta={categoryMeta} short size="sm" />}

                {report.location?.area && report.location.area !== "unknown" && (
                  <span className="inline-flex items-center gap-1 text-[13px]">
                    <MapPin className="size-3 text-primary" />
                    <span>{areaName(report.location.area)}</span>
                  </span>
                )}

                {report.money?.amount !== undefined && report.money?.amount !== null && (
                  <span className="inline-flex items-center gap-1 font-semibold text-destructive">
                    <Coins className="size-3" />৳{formatBnNumber(report.money.amount)}
                  </span>
                )}

                {piiCount > 0 ? (
                  <span className="inline-flex items-center gap-1 border border-destructive/50 bg-destructive/10 px-1.5 py-0.5 text-[13px] font-bold text-destructive">
                    <AlertTriangle className="size-3" />
                    PII ঝুঁকি ({formatBnNumber(piiCount)})
                  </span>
                ) : null}
              </div>

              <div className="mt-3 flex items-center justify-between border-t border-border/60 pt-2 text-xs">
                <span className="text-[13px] text-muted-foreground">
                  {formatBnRelative(report.submittedAt)}
                </span>

                <Button asChild size="sm">
                  <Link href={href}>
                    রিভিউ
                    <ArrowRight />
                  </Link>
                </Button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Desktop Data Table (Hidden on sm and down) */}
      <div className="hidden overflow-x-auto border-2 border-foreground bg-card shadow-hard md:block">
        <Table>
          <TableHeader>
            <TableRow className="border-b-2 border-foreground bg-muted/40 hover:bg-muted/40">
              {canBulkAssign && (
                <AdminTableHead className="w-10 pl-4">
                  <Checkbox
                    aria-label="এই পৃষ্ঠার সব নথি নির্বাচন করুন"
                    checked={allSelected}
                    disabled={pending}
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
              <AdminTableHead>প্রমাণ / যাচাই</AdminTableHead>
              <AdminTableHead>গোপনীয়তা (PII)</AdminTableHead>
              <AdminTableHead>অর্থ</AdminTableHead>
              <AdminTableHead>দায়িত্বে</AdminTableHead>
              <AdminTableHead align="right">জমা</AdminTableHead>
              <AdminTableHead align="right">অবস্থা</AdminTableHead>
              <AdminTableHead align="right" className="pr-4">একশন</AdminTableHead>
            </TableRow>
          </TableHeader>

          <TableBody>
            {reports.map((report) => {
              const categoryMeta = REPORT_CATEGORY_META[report.category];
              const statusMeta = REPORT_STATUS_META[report.status];
              const institutionName =
                report.institution?.nameBn ||
                report.institutionName ||
                "প্রতিষ্ঠানের নাম জানা নেই";
              const institutionUnknown =
                report.institutionNameUnknown ||
                institutionName === "অজানা প্রতিষ্ঠান" ||
                institutionName === "প্রতিষ্ঠানের নাম জানা নেই";
              const officeName = officeNameBn(report.location?.officeName);
              const piiCount = report.piiFindings?.length || 0;
              const piiList = report.piiFindings || [];
              const href = `/admin/reports/${report.id}`;

              return (
                <TableRow
                  key={report.id}
                  className="group transition-colors hover:bg-primary/5"
                >
                  {canBulkAssign && (
                    <AdminTableCell className="pl-4">
                      <Checkbox
                        aria-label={`নথি নির্বাচন করুন: ${report.title || formatCaseId(report.publicId)}`}
                        checked={selected.has(report.id)}
                        disabled={pending}
                        onChange={(event) => toggle(report.id, event.target.checked)}
                      />
                    </AdminTableCell>
                  )}
                  {/* Title & Case / Institution */}
                  <AdminTableCell className="pl-4">
                    <div className="flex flex-col gap-1">
                      <div className="flex items-center gap-2">
                        <span className="border border-primary/40 bg-primary/10 px-1.5 py-0.5  text-[13px] font-bold text-primary">
                          {formatCaseId(report.publicId)}
                        </span>
                        <Link
                          href={href}
                          className="font-heading text-sm font-bold text-foreground transition-colors group-hover:text-primary hover:underline"
                        >
                          {report.title || "শিরোনাম উল্লেখ করা হয়নি"}
                        </Link>
                      </div>

                      <div className="flex flex-wrap items-center gap-x-1.5 text-xs text-muted-foreground">
                        <span
                          className={
                            institutionUnknown
                              ? "font-semibold text-warning dark:text-warning"
                              : ""
                          }
                        >
                          {institutionName}
                        </span>
                        {officeName && (
                          <>
                            <span>·</span>
                            <span>শাখা: {officeName}</span>
                          </>
                        )}
                      </div>
                    </div>
                  </AdminTableCell>

                  {/* Administrative Area */}
                  <AdminTableCell>
                    <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
                      <MapPin className="size-3.5 shrink-0 text-primary" />
                      <span className="truncate max-w-28">
                        {report.location?.area && report.location.area !== "unknown"
                          ? areaName(report.location.area)
                          : "উল্লেখ নেই"}
                      </span>
                    </span>
                  </AdminTableCell>

                  {/* Category */}
                  <AdminTableCell>
                    {categoryMeta ? (
                      <MetaBadge meta={categoryMeta} short size="sm" />
                    ) : (
                      <span className="text-xs text-muted-foreground">{report.category}</span>
                    )}
                  </AdminTableCell>

                  {/* Evidence + verification: prioritise corroborated cases */}
                  <AdminTableCell>
                    <span className="flex flex-col items-start gap-1">
                      <span className="text-xs font-bold">
                        {(report.evidence?.length ?? 0) > 0
                          ? `${formatBnNumber(report.evidence.length)}টি প্রমাণ`
                          : (report.publicEvidenceCount ?? 0) > 0
                            ? `${formatBnNumber(report.publicEvidenceCount ?? 0)}টি প্রকাশ্য প্রমাণ`
                            : "প্রমাণ নেই"}
                      </span>
                      <MetaBadge
                        meta={VERIFICATION_LEVEL_META[report.verificationLevel]}
                        short
                        size="sm"
                      />
                    </span>
                  </AdminTableCell>

                  {/* Privacy / PII Findings */}
                  <AdminTableCell>
                    {piiCount > 0 ? (
                      <StatusBadge icon={<AlertTriangle className="size-3" />} size="sm" tone="danger">
                        {piiList.length > 1 ? `${piiList[0]} +${piiList.length - 1}` : piiList[0]}
                      </StatusBadge>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-xs text-muted-foreground/80">
                        <ShieldCheck className="size-3.5 text-success dark:text-success" />
                        ঝুঁকি নেই
                      </span>
                    )}
                  </AdminTableCell>

                  {/* Money / Bribe */}
                  <AdminTableCell>
                    {report.money?.amount !== undefined && report.money?.amount !== null ? (
                      <span className="inline-flex items-center gap-1 text-xs font-bold text-destructive">
                        <Coins className="size-3.5" />৳{formatBnNumber(report.money.amount)}
                      </span>
                    ) : (
                      <span className="text-xs text-muted-foreground">—</span>
                    )}
                  </AdminTableCell>

                  {/* Assigned Moderator */}
                  <AdminTableCell>
                    {report.assignedTo ? (
                      <span className="inline-flex items-center gap-1 text-xs font-medium text-foreground">
                        <UserCheck className="size-3 text-success" />
                        {report.assignedTo.name}
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 border border-warning/40 bg-warning/10 px-1.5 py-0.5 text-[13px] font-bold text-warning dark:text-warning">
                        <UserX className="size-3" />
                        দায়িত্বহীন
                      </span>
                    )}
                  </AdminTableCell>

                  {/* Submitted Time */}
                  <AdminTableCell align="right" className="text-xs text-muted-foreground">
                    {formatBnRelative(report.submittedAt)}
                  </AdminTableCell>

                  {/* Status */}
                  <AdminTableCell align="right">
                    {statusMeta ? (
                      <MetaBadge meta={statusMeta} short size="sm" />
                    ) : (
                      <span className="text-xs text-muted-foreground">{report.status}</span>
                    )}
                  </AdminTableCell>

                  {/* Review Action */}
                  <AdminTableCell align="right" className="pr-4">
                    <Button asChild size="sm" variant="outline">
                      <Link href={href}>
                        রিভিউ
                        <ArrowRight />
                      </Link>
                    </Button>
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
