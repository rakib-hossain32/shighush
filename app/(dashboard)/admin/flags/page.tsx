import {
  FilterActions,
  FilterBar,
  FilterSearch,
  FilterSelect,
} from "@/components/admin/admin-controls";
import { AccessDenied } from "@/components/admin/access-denied";
import { AdminPageHeader } from "@/components/admin/admin-page-header";
import { FlagsTable } from "@/components/admin/flags-table";
import { SectionError } from "@/components/admin/section-state";
import { Pagination } from "@/components/pagination";
import { StatusBadge } from "@/components/ui/status-badge";
import { guard } from "@/lib/auth/dal";
import {
  FLAG_REASONS,
  FLAG_REASON_META,
  FLAG_STATUSES,
  isOneOf,
  type FlagReason,
  type FlagStatus,
} from "@/lib/domain/enums";
import { createPageMetadata } from "@/lib/seo";
import { getFlags, type Flag } from "@/services";
import { userFacingError } from "@/services/_shared/api-error";

export const metadata = createPageMetadata({
  title: "ফ্ল্যাগ",
  description: "নাগরিকদের পাঠানো অপব্যবহার ও গোপনীয়তা রিপোর্ট।",
  index: false,
});

const STATUS_OPTIONS = [
  { value: "", label: "সব অবস্থা" },
  { value: "open", label: "অমীমাংসিত" },
  { value: "reviewed", label: "পর্যালোচিত" },
  { value: "actioned", label: "ব্যবস্থা নেওয়া হয়েছে" },
  { value: "dismissed", label: "খারিজ" },
];

const REASON_OPTIONS = [
  { value: "", label: "সব কারণ" },
  ...FLAG_REASONS.map((reason) => ({
    value: reason,
    label: FLAG_REASON_META[reason].label,
  })),
];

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
  const reasonParam = typeof raw.reason === "string" ? raw.reason : undefined;
  const reason: FlagReason | undefined = isOneOf(FLAG_REASONS, reasonParam)
    ? reasonParam
    : undefined;
  const search =
    typeof raw.search === "string" ? raw.search.trim().slice(0, 200) : undefined;
  const hasFilter = Boolean(status || reason || search);

  let flags: Flag[] = [];
  let meta = { page, limit: 20, total: 0, totalPages: 1 };
  let loadError: string | undefined;
  try {
    const response = await getFlags({ page, limit: 20, status, reason, search });
    flags = response.data;
    meta = response.meta;
  } catch (error) {
    loadError = userFacingError(
      error,
      "ফ্ল্যাগের তালিকা এখন লোড করা যাচ্ছে না। কিছুক্ষণ পরে আবার চেষ্টা করুন।",
    );
  }

  // True open total (limit:1 meta), not a count over this page.
  let openCount: number | null = status === "open" && !loadError ? meta.total : null;
  if (openCount === null && !loadError) {
    try {
      const openRes = await getFlags({ status: "open", page: 1, limit: 1 });
      openCount = openRes.meta?.total ?? openRes.data.length;
    } catch {
      openCount = null;
    }
  }

  return (
    <>
      <AdminPageHeader
        actions={
          openCount === null ? (
            <StatusBadge tone="danger">অমীমাংসিত সংখ্যা লোড হয়নি</StatusBadge>
          ) : (
            openCount > 0 && (
              <StatusBadge tone="warning">{openCount}টি অমীমাংসিত</StatusBadge>
            )
          )
        }
        description="নাগরিকেরা যেসব প্রকাশিত নথিতে গোপনীয়তা ঝুঁকি, ভুল তথ্য বা হুমকি চিহ্নিত করেছেন। গোপনীয়তা-সংক্রান্ত ফ্ল্যাগ সবার আগে দেখুন।"
        title="ফ্ল্যাগ"
      />

      <FilterBar action="/admin/flags">
        <FilterSearch
          defaultValue={search}
          label="ফ্ল্যাগ খুঁজুন"
          placeholder="নথির শিরোনাম বা ফ্ল্যাগের বিবরণ দিয়ে খুঁজুন..."
        />
        <FilterSelect
          defaultValue={status ?? ""}
          label="অবস্থা"
          name="status"
          options={STATUS_OPTIONS}
        />
        <FilterSelect
          defaultValue={reason ?? ""}
          label="কারণ"
          name="reason"
          options={REASON_OPTIONS}
        />
        <FilterActions resetHref={hasFilter ? "/admin/flags" : undefined} />
      </FilterBar>

      {loadError && <SectionError message={loadError} title="ফ্ল্যাগ তালিকা লোড হয়নি" />}

      <FlagsTable
        emptyDescription={
          loadError
            ? "সার্ভার থেকে উত্তর পাওয়া যায়নি। আবার চেষ্টা করুন।"
            : hasFilter
              ? "এই শর্তে কোনো ফ্ল্যাগ মেলেনি। ফিল্টার বদলে বা রিসেট করে দেখুন।"
              : "প্রকাশিত নথি নিয়ে এখনো কেউ আপত্তি জানাননি।"
        }
        emptyTitle={loadError ? "তালিকা পাওয়া যায়নি" : "কোনো ফ্ল্যাগ নেই"}
        flags={flags}
      />

      <Pagination basePath="/admin/flags" meta={meta} params={raw} />
    </>
  );
}
