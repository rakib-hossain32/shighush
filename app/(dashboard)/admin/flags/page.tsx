import Link from "next/link";
import { ExternalLinkIcon } from "lucide-react";

import { AccessDenied } from "@/components/admin/access-denied";
import { FlagStatusActions } from "@/components/admin/flag-status-actions";
import { SectionError } from "@/components/admin/section-state";
import { Pagination } from "@/components/pagination";
import { userFacingError } from "@/services/_shared/api-error";
import { AdminPageHeader } from "@/components/admin/admin-page-header";
import { CellStack, DataTable, type Column } from "@/components/admin/data-table";
import { MetaBadge, StatusBadge } from "@/components/ui/status-badge";
import { guard } from "@/lib/auth/dal";
import { FLAG_REASON_META, FLAG_STATUSES, isOneOf, type FlagStatus } from "@/lib/domain/enums";
import { formatBnRelative } from "@/lib/format";
import { getFlags, type Flag } from "@/services";
import { createPageMetadata } from "@/lib/seo";

export const metadata = createPageMetadata({
  title: "ফ্ল্যাগ",
  description: "নাগরিকদের পাঠানো অপব্যবহার ও গোপনীয়তা রিপোর্ট।",
  index: false,
});

const STATUS_META = {
  open: { label: "অমীমাংসিত", short: "খোলা", tone: "warning" as const },
  reviewed: { label: "পর্যালোচিত", short: "পর্যালোচিত", tone: "info" as const },
  actioned: { label: "ব্যবস্থা নেওয়া হয়েছে", short: "ব্যবস্থা", tone: "success" as const },
  dismissed: { label: "খারিজ", short: "খারিজ", tone: "muted" as const },
};

export default async function AdminFlagsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const access = await guard("flag:handle", "/admin/flags");
  if (!access.allowed) {
    return <AccessDenied capability={access.capability} role={access.session.role} />;
  }

  const raw = await searchParams;
  const page = Math.max(1, Number(raw.page) || 1);
  const statusParam = typeof raw.status === "string" ? raw.status : undefined;
  const status: FlagStatus | undefined = isOneOf(FLAG_STATUSES, statusParam)
    ? statusParam
    : undefined;

  let flags: Flag[] = [];
  let meta = { page, limit: 20, total: 0, totalPages: 1 };
  let loadError: string | undefined;
  try {
    const response = await getFlags({ page, limit: 20, status });
    flags = response.data;
    meta = response.meta;
  } catch (error) {
    loadError = userFacingError(
      error,
      "ফ্ল্যাগের তালিকা এখন লোড করা যাচ্ছে না। কিছুক্ষণ পরে আবার চেষ্টা করুন।",
    );
  }

  const columns: Array<Column<Flag>> = [
    {
      key: "report",
      header: "নথি",
      primary: true,
      cell: (flag) => <CellStack subtitle={flag.detail} title={flag.reportTitle} />,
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
      cell: (flag) => <FlagStatusActions flagId={flag.id} status={flag.status} />,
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

  const openCount =
    status === "open"
      ? meta.total
      : flags.filter((flag) => flag.status === "open").length;

  return (
    <>
      <AdminPageHeader
        actions={
          openCount > 0 && (
            <StatusBadge tone="warning">{openCount}টি অমীমাংসিত</StatusBadge>
          )
        }
        description="নাগরিকেরা যেসব প্রকাশিত নথিতে গোপনীয়তা ঝুঁকি, ভুল তথ্য বা হুমকি চিহ্নিত করেছেন। গোপনীয়তা-সংক্রান্ত ফ্ল্যাগ সবার আগে দেখুন।"
        title="ফ্ল্যাগ"
      />

      <form
        action="/admin/flags"
        className="flex flex-wrap items-center gap-3 border border-border bg-card p-4"
        method="GET"
      >
        <label className="flex items-center gap-2 text-xs font-bold">
          অবস্থা
          <select
            className="h-9 border-2 border-border bg-background px-2 text-xs font-bold outline-none focus:border-primary"
            defaultValue={status ?? ""}
            name="status"
          >
            <option value="">সব</option>
            {FLAG_STATUSES.map((value) => (
              <option key={value} value={value}>
                {STATUS_META[value].label}
              </option>
            ))}
          </select>
        </label>
        <button
          className="border-2 border-foreground bg-primary px-3 py-1.5 text-xs font-bold shadow-hard-sm"
          type="submit"
        >
          ছাঁকুন
        </button>
      </form>

      {loadError && <SectionError message={loadError} title="ফ্ল্যাগ তালিকা লোড হয়নি" />}

      <DataTable
        columns={columns}
        empty={{
          title: loadError ? "তালিকা পাওয়া যায়নি" : "কোনো ফ্ল্যাগ নেই",
          description: loadError
            ? "সার্ভার থেকে উত্তর পাওয়া যায়নি। আবার চেষ্টা করুন।"
            : "প্রকাশিত নথি নিয়ে এখনো কেউ আপত্তি জানাননি।",
        }}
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

      <Pagination basePath="/admin/flags" meta={meta} params={raw} />
    </>
  );
}
