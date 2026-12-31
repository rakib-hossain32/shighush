"use client";

import { useMemo, useState, useTransition } from "react";
import Link from "next/link";
import { ExternalLinkIcon, Loader2Icon } from "lucide-react";
import { toast } from "sonner";

import { bulkUpdateFlagStatusAction } from "@/app/(dashboard)/admin/flags/actions";
import { ConfirmActionDialog } from "@/components/admin/confirm-action-dialog";
import { CellStack, DataTable, type Column } from "@/components/admin/data-table";
import { FlagStatusActions } from "@/components/admin/flag-status-actions";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { MetaBadge } from "@/components/ui/status-badge";
import { FLAG_REASON_META } from "@/lib/domain/enums";
import { formatBnNumber, formatBnRelative } from "@/lib/format";
import type { Flag } from "@/services";
import { reportActionLabel } from "@/components/admin/report-action";

const STATUS_META = {
  open: { label: "অমীমাংসিত", short: "খোলা", tone: "warning" as const },
  reviewed: { label: "পর্যালোচিত", short: "পর্যালোচিত", tone: "info" as const },
  actioned: { label: "ব্যবস্থা নেওয়া হয়েছে", short: "ব্যবস্থা", tone: "success" as const },
  dismissed: { label: "খারিজ", short: "খারিজ", tone: "muted" as const },
};

/**
 * Flags table with row selection and bulk decisions. Bulk work loops the
 * existing per-flag server action sequentially (no bulk endpoint), and the
 * toast reports partial failure honestly instead of claiming success.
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

  const selectable = useMemo(
    () =>
      flags.filter(
        (flag) => flag.status === "open" || flag.status === "reviewed",
      ),
    [flags],
  );
  const selectedIds = selectable
    .filter((flag) => selected.has(flag.id))
    .map((flag) => flag.id);
  const allSelected =
    selectable.length > 0 && selectedIds.length === selectable.length;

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
          `${formatBnNumber(succeeded)}টি ফ্ল্যাগ হালনাগাদ হয়েছে, ${formatBnNumber(failed)}টি হয়নি। ব্যর্থগুলো আবার চেষ্টা করুন।`,
        );
      } else {
        toast.success(
          status === "dismissed"
            ? `${formatBnNumber(succeeded)}টি ফ্ল্যাগ খারিজ করা হয়েছে।`
            : `${formatBnNumber(succeeded)}টি ফ্ল্যাগ পর্যালোচিত হিসেবে চিহ্নিত হয়েছে।`,
        );
      }
      setSelected(new Set());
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
              event.target.checked
                ? new Set(selectable.map((flag) => flag.id))
                : new Set(),
            )
          }
        />
      ),
      cell: (flag) =>
        flag.status === "open" || flag.status === "reviewed" ? (
          <Checkbox
            aria-label={`ফ্ল্যাগ নির্বাচন করুন: ${flag.reportTitle}`}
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
          title={flag.reportTitle}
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
      header: "জানানো হয়েছে",
      align: "end",
      hideBelow: "sm",
      cell: (flag) => (
        <span className="text-xs text-muted-foreground">{formatBnRelative(flag.raisedAt)}</span>
      ),
    },
    {
      key: "status",
      header: "অবস্থা",
      align: "end",
      cell: (flag) => <MetaBadge meta={STATUS_META[flag.status]} size="sm" />,
    },
    {
      key: "actions",
      header: "সিদ্ধান্ত",
      hideBelow: "lg",
      cell: (flag) => <FlagStatusActions flagId={flag.id} reason={flag.reason} status={flag.status} />,
    },
    {
      key: "public",
      header: "",
      align: "end",
      hideBelow: "md",
      cell: (flag) => (
        <Link
          className="inline-flex items-center gap-1 text-xs font-bold underline"
          href={
            flag.reportId
              ? `/admin/reports/${encodeURIComponent(flag.reportId)}`
              : `/reports/${encodeURIComponent(flag.reportSlug)}`
          }
        >
          নথি দেখুন <ExternalLinkIcon className="size-3" />
        </Link>
      ),
    },
  ];

  return (
    <div className="space-y-3">
      {selectedIds.length > 0 && (
        <div
          className="flex flex-wrap items-center gap-3 border-2 border-foreground bg-card p-3 shadow-hard-sm"
          role="status"
        >
          <span className="text-sm font-bold">
            {formatBnNumber(selectedIds.length)}টি ফ্ল্যাগ নির্বাচিত
          </span>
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
            description={`নির্বাচিত ${formatBnNumber(selectedIds.length)}টি ফ্ল্যাগ খারিজ করা হবে। কোনোটি ব্যর্থ হলে তা আলাদা করে জানানো হবে।`}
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
        </div>
      )}

      <DataTable
        columns={columns}
        empty={{ title: emptyTitle, description: emptyDescription }}
        rowHref={(flag) =>
          flag.reportId
            ? `/admin/reports/${encodeURIComponent(flag.reportId)}`
            : flag.reportSlug
              ? `/reports/${encodeURIComponent(flag.reportSlug)}`
              : undefined
        }
        rowKey={(flag) => flag.id}
        rows={flags}
      />
    </div>
  );
}
