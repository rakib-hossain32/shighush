"use client";

import { useMemo, useState, useTransition } from "react";
import Link from "next/link";
import { ArrowRight, Loader2Icon } from "lucide-react";
import { toast } from "sonner";

import { bulkUpdateFlagStatusAction } from "@/app/(dashboard)/admin/flags/actions";
import { AgeChip, BulkActionBar } from "@/components/admin/admin-primitives";
import { ConfirmActionDialog } from "@/components/admin/confirm-action-dialog";
import {
  AdminMobileCard,
  CellStack,
  DataTable,
  StretchedLink,
  raiseInteractiveClass,
  type Column,
} from "@/components/admin/data-table";
import { FlagStatusActions } from "@/components/admin/flag-status-actions";
import { reportActionLabel } from "@/components/admin/report-action";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { MetaBadge } from "@/components/ui/status-badge";
import { FLAG_REASON_META, FLAG_STATUS_META } from "@/lib/domain/enums";
import { formatBnNumber, formatBnRelative } from "@/lib/format";
import type { Flag } from "@/services";

function flagHref(flag: Flag) {
  return flag.reportId
    ? `/admin/reports/${encodeURIComponent(flag.reportId)}`
    : flag.reportSlug
      ? `/reports/${encodeURIComponent(flag.reportSlug)}`
      : undefined;
}

function isOpen(flag: Flag) {
  return flag.status === "open" || flag.status === "reviewed";
}

/** Privacy/threat flags carry the 24–48h target; others escalate slower. */
function sla(flag: Flag) {
  return flag.reason === "privacy_leak" || flag.reason === "threat"
    ? { warnAfterHours: 24, dangerAfterHours: 48 }
    : { warnAfterHours: 48, dangerAfterHours: 24 * 7 };
}

/**
 * Flags list: fully clickable rows, and below `md` cards carrying the
 * same decision actions — a privacy leak must be actioned from a phone,
 * not only from a ≥lg desktop. Bulk decisions report partial failure
 * honestly and keep the selection for retry.
 */
export function FlagsTable({
  flags,
  emptyTitle,
  emptyDescription,
}: {
  flags: Flag[];
  emptyTitle: string;
  emptyDescription?: string;
}) {
  const [selected, setSelected] = useState<ReadonlySet<string>>(new Set());
  const [pending, startTransition] = useTransition();

  const selectable = useMemo(() => flags.filter(isOpen), [flags]);
  const selectedIds = selectable
    .filter((flag) => selected.has(flag.id))
    .map((flag) => flag.id);
  const allSelected = selectable.length > 0 && selectedIds.length === selectable.length;
  const someSelected = selectedIds.length > 0 && !allSelected;

  const toggle = (flagId: string, checked: boolean) =>
    setSelected((current) => {
      const next = new Set(current);
      if (checked) next.add(flagId);
      else next.delete(flagId);
      return next;
    });

  const runBulk = (status: "reviewed" | "dismissed") =>
    startTransition(async () => {
      const result = await bulkUpdateFlagStatusAction(selectedIds, status);
      if (result.error) {
        toast.error(result.error);
        return;
      }
      const succeeded = result.succeeded ?? 0;
      const failed = result.failed ?? 0;
      if (failed > 0) {
        toast.warning(
          `${formatBnNumber(succeeded)}টি ফ্ল্যাগ হালনাগাদ হয়েছে, ${formatBnNumber(failed)}টি হয়নি। নির্বাচন রাখা হয়েছে — আবার চেষ্টা করুন।`,
        );
      } else {
        toast.success(
          status === "dismissed"
            ? `${formatBnNumber(succeeded)}টি ফ্ল্যাগ খারিজ করা হয়েছে।`
            : `${formatBnNumber(succeeded)}টি ফ্ল্যাগ পর্যালোচিত হিসেবে চিহ্নিত হয়েছে।`,
        );
        setSelected(new Set());
      }
    });

  const columns: Array<Column<Flag>> = [
    {
      key: "select",
      header: (
        <Checkbox
          aria-label="সব অমীমাংসিত ফ্ল্যাগ নির্বাচন করুন"
          checked={allSelected}
          disabled={pending || selectable.length === 0}
          onChange={(event) =>
            setSelected(
              event.target.checked ? new Set(selectable.map((flag) => flag.id)) : new Set(),
            )
          }
          ref={(el) => {
            if (el) el.indeterminate = someSelected;
          }}
        />
      ),
      interactive: true,
      cell: (flag) =>
        isOpen(flag) ? (
          <Checkbox
            aria-label={`ফ্ল্যাগ নির্বাচন করুন: ${flag.reportTitle || "শিরোনামহীন নথি"}`}
            checked={selected.has(flag.id)}
            disabled={pending}
            onChange={(event) => toggle(flag.id, event.target.checked)}
          />
        ) : null,
    },
    {
      key: "report",
      header: "নথি",
      primary: true,
      cell: (flag) => (
        <CellStack
          subtitle={
            [
              flag.detail,
              flag.contactEmail ? `যোগাযোগ: ${flag.contactEmail}` : undefined,
              flag.status === "actioned" && flag.reportAction
                ? `নথির ব্যবস্থা: ${reportActionLabel(flag.reportAction)}`
                : undefined,
              flag.reviewNotes ? `নোট: ${flag.reviewNotes}` : undefined,
            ]
              .filter(Boolean)
              .join(" · ") || undefined
          }
          title={flag.reportTitle || "শিরোনাম পাওয়া যায়নি"}
        />
      ),
    },
    {
      key: "reason",
      header: "কারণ",
      cell: (flag) => (
        <MetaBadge meta={FLAG_REASON_META[flag.reason] ?? FLAG_REASON_META.other} size="sm" />
      ),
    },
    {
      key: "raised",
      header: "জানানো ও বয়স",
      align: "end",
      hideBelow: "sm",
      cell: (flag) => (
        <span className="flex flex-col items-end gap-1">
          <span className="text-xs text-muted-foreground">
            {formatBnRelative(flag.raisedAt)}
          </span>
          <AgeChip active={isOpen(flag)} since={flag.raisedAt} {...sla(flag)} />
        </span>
      ),
    },
    {
      key: "status",
      header: "অবস্থা",
      align: "end",
      cell: (flag) => <MetaBadge meta={FLAG_STATUS_META[flag.status]} size="sm" />,
    },
    {
      key: "actions",
      header: "সিদ্ধান্ত",
      interactive: true,
      cell: (flag) => (
        <FlagStatusActions canRemoveReport={flag.canRemoveReport} flagId={flag.id} reason={flag.reason} reportTitle={flag.reportTitle} status={flag.status} suggestedReportAction={flag.suggestedReportAction} />
      ),
    },
  ];

  return (
    <div className="space-y-3">
      {selectedIds.length > 0 && (
        <BulkActionBar count={selectedIds.length} unitLabel="ফ্ল্যাগ">
          <Button
            disabled={pending}
            onClick={() => runBulk("reviewed")}
            size="sm"
            type="button"
            variant="outline"
          >
            {pending && <Loader2Icon className="animate-spin" />}
            পর্যালোচিত করুন
          </Button>
          <ConfirmActionDialog
            confirmLabel="খারিজ করুন"
            description={`নির্বাচিত ${formatBnNumber(selectedIds.length)}টি ফ্ল্যাগ খারিজ করা হবে — এই সিদ্ধান্ত চূড়ান্ত, পরে বদলানো যাবে না। কোনোটি ব্যর্থ হলে তা আলাদা করে জানানো হবে এবং নির্বাচন রাখা হবে।`}
            onConfirm={() => runBulk("dismissed")}
            pending={pending}
            title="নির্বাচিত ফ্ল্যাগগুলো খারিজ করবেন?"
            triggerLabel="খারিজ করুন"
            triggerVariant="destructive"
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

      <DataTable
        columns={columns}
        empty={{ title: emptyTitle, description: emptyDescription }}
        mobileCard={(flag) => {
          const href = flagHref(flag);
          return (
            <AdminMobileCard>
              <div className="flex items-center justify-between gap-2 border-b border-border pb-2">
                <span className="flex items-center gap-2">
                  {isOpen(flag) && (
                    <span className={raiseInteractiveClass}>
                      <Checkbox
                        aria-label={`ফ্ল্যাগ নির্বাচন করুন: ${flag.reportTitle || "শিরোনামহীন নথি"}`}
                        checked={selected.has(flag.id)}
                        disabled={pending}
                        onChange={(event) => toggle(flag.id, event.target.checked)}
                      />
                    </span>
                  )}
                  <MetaBadge
                    meta={FLAG_REASON_META[flag.reason] ?? FLAG_REASON_META.other}
                    size="sm"
                  />
                </span>
                <MetaBadge meta={FLAG_STATUS_META[flag.status]} size="sm" />
              </div>

              <h3 className="mt-2.5 font-heading text-sm font-bold">
                {href ? (
                  <StretchedLink href={href}>
                    {flag.reportTitle || "শিরোনাম পাওয়া যায়নি"}
                  </StretchedLink>
                ) : (
                  flag.reportTitle || "শিরোনাম পাওয়া যায়নি"
                )}
              </h3>
              {flag.detail && (
                <p className="mt-1 line-clamp-2 text-xs leading-5 text-muted-foreground">
                  {flag.detail}
                </p>
              )}
              <div className="mt-2 flex flex-wrap items-center gap-2">
                <AgeChip active={isOpen(flag)} since={flag.raisedAt} {...sla(flag)} />
                <span className="text-xs text-muted-foreground">
                  {formatBnRelative(flag.raisedAt)}
                </span>
                {flag.contactEmail && (
                  <span className="text-xs text-muted-foreground">
                    যোগাযোগ: {flag.contactEmail}
                  </span>
                )}
              </div>

              <div
                className={`mt-3 flex flex-wrap items-center gap-2 border-t border-border pt-3 ${raiseInteractiveClass}`}
              >
                <FlagStatusActions canRemoveReport={flag.canRemoveReport} flagId={flag.id} reason={flag.reason} reportTitle={flag.reportTitle} status={flag.status} suggestedReportAction={flag.suggestedReportAction} />
                {href && (
                  <Button asChild size="sm" variant="ghost">
                    <Link href={href}>
                      নথি দেখুন
                      <ArrowRight />
                    </Link>
                  </Button>
                )}
              </div>
            </AdminMobileCard>
          );
        }}
        rowHref={flagHref}
        rowKey={(flag) => flag.id}
        rows={flags}
      />
    </div>
  );
}
