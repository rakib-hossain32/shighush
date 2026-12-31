import {
  FilterActions,
  FilterBar,
  FilterDate,
  FilterSearch,
  FilterSelect,
} from "@/components/admin/admin-controls";
import { AccessDenied } from "@/components/admin/access-denied";
import { SectionError } from "@/components/admin/section-state";
import { Pagination } from "@/components/pagination";
import { userFacingError } from "@/services/_shared/api-error";
import { AdminPageHeader } from "@/components/admin/admin-page-header";
import {
  CellStack,
  DataTable,
  type Column,
} from "@/components/admin/data-table";
import { MetaBadge, StatusBadge } from "@/components/ui/status-badge";
import { guard } from "@/lib/auth/dal";
import { USER_ROLE_META } from "@/lib/domain/enums";
import { formatBnDateTime } from "@/lib/format";
import { getAuditLogs, getUsers, type AuditLogEntry } from "@/services";
import { createPageMetadata } from "@/lib/seo";
import Link from "next/link";

export const metadata = createPageMetadata({
  title: "অডিট লগ",
  description: "স্টাফের প্রতিটি সিদ্ধান্তের অপরিবর্তনীয় রেকর্ড।",
  index: false,
});

/**
 * Canonical backend action slugs (colon form, exactly as stored by
 * `writeAuditLog`) → Bengali label. The filter sends these verbatim;
 * the backend matches `action` exactly, so any other spelling
 * (the old dotted UI slugs) silently returned zero rows.
 */
const ACTION_LABEL: Record<
  string,
  { label: string; tone: "success" | "warning" | "danger" | "info" }
> = {
  "report:moderate:publish": { label: "নথি প্রকাশ", tone: "success" },
  "report:moderate:request_info": { label: "অতিরিক্ত তথ্য চাওয়া", tone: "warning" },
  "report:moderate:await_redaction": { label: "রিডাকশনের অপেক্ষায়", tone: "warning" },
  "report:moderate:under_review": { label: "পর্যালোচনায় ফেরত", tone: "warning" },
  "report:moderate:reject": { label: "নথি প্রত্যাখ্যান", tone: "danger" },
  "report:moderate:remove": { label: "নথি অপসারণ", tone: "danger" },
  "report:moderate:archive": { label: "নথি আর্কাইভ", tone: "warning" },
  "report:moderate:resolve": { label: "নথি সমাধানকৃত", tone: "success" },
  "report:assign": { label: "দায়িত্ব বণ্টন", tone: "info" },
  "report:redact": { label: "তথ্য রিডাকশন", tone: "warning" },
  "appeal:status_change": { label: "আপিলের সিদ্ধান্ত", tone: "warning" },
  "flag:status_change": { label: "ফ্ল্যাগের সিদ্ধান্ত", tone: "warning" },
  "evidence:upload": { label: "প্রমাণ আপলোড", tone: "info" },
  "evidence:verify": { label: "প্রমাণ যাচাই ও প্রকাশযোগ্য", tone: "success" },
  "evidence:delete": { label: "প্রমাণ মোছা", tone: "danger" },
  "institution:create": { label: "প্রতিষ্ঠান যোগ", tone: "info" },
  "institution:update": { label: "প্রতিষ্ঠান হালনাগাদ", tone: "info" },
  "institution:delete": { label: "প্রতিষ্ঠান মোছা", tone: "danger" },
  "institution_response:create": { label: "প্রতিষ্ঠানের জবাব যোগ", tone: "success" },
  "institution_response:update": { label: "প্রতিষ্ঠানের জবাব হালনাগাদ", tone: "info" },
  "person:create": { label: "ব্যক্তি-রেকর্ড তৈরি", tone: "info" },
  "person:visibility_change": { label: "ব্যক্তির নাম-প্রকাশ স্তর বদল", tone: "danger" },
  "user:create": { label: "স্টাফ যোগ", tone: "info" },
  "user:role_change": { label: "ভূমিকা পরিবর্তন", tone: "danger" },
  "user:activate": { label: "স্টাফ সক্রিয়", tone: "success" },
  "user:deactivate": { label: "স্টাফ নিষ্ক্রিয়", tone: "danger" },
  "user:password_change": { label: "পাসওয়ার্ড পরিবর্তন", tone: "warning" },
};

/** Old dotted UI slugs (bookmarks/shared links) → canonical stored slug. */
const LEGACY_ACTION_ALIAS: Record<string, string> = {
  "report.publish": "report:moderate:publish",
  "report.reject": "report:moderate:reject",
  "report.remove": "report:moderate:remove",
  "report.request_info": "report:moderate:request_info",
  "report.redact": "report:redact",
  "user.create": "user:create",
  "user.role_change": "user:role_change",
  "institution.create": "institution:create",
  "institution.update": "institution:update",
  "institution.delete": "institution:delete",
  "institution.response": "institution_response:create",
  "person.publish_name": "person:visibility_change",
  "appeal.decision": "appeal:status_change",
  "flag.decision": "flag:status_change",
  "evidence.verify": "evidence:verify",
  "evidence.delete": "evidence:delete",
};

const TARGET_TYPE_OPTIONS = [
  { value: "", label: "সব ধরনের লক্ষ্য" },
  { value: "report", label: "নথি (report)" },
  { value: "appeal", label: "আপিল (appeal)" },
  { value: "flag", label: "ফ্ল্যাগ (flag)" },
  { value: "institution", label: "প্রতিষ্ঠান (institution)" },
  { value: "person", label: "ব্যক্তি (person)" },
  { value: "evidence", label: "প্রমাণ (evidence)" },
  { value: "user", label: "স্টাফ (user)" },
];

export default async function AdminAuditLogPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const access = await guard("audit:read", "/admin/audit-logs");
  if (!access.allowed) {
    return (
      <AccessDenied capability={access.capability} role={access.session.role} />
    );
  }

  const raw = await searchParams;
  const page = Math.max(1, Number(raw.page) || 1);
  const search =
    typeof raw.search === "string" ? raw.search.trim().slice(0, 200) : undefined;
  const actorId =
    typeof raw.actorId === "string" && raw.actorId.trim()
      ? raw.actorId.trim().slice(0, 128)
      : undefined;
  const rawAction = typeof raw.action === "string" ? raw.action : undefined;
  const action =
    rawAction && rawAction in ACTION_LABEL
      ? rawAction
      : rawAction
        ? LEGACY_ACTION_ALIAS[rawAction]
        : undefined;
  const targetType =
    typeof raw.targetType === "string" &&
    TARGET_TYPE_OPTIONS.some((option) => option.value === raw.targetType && raw.targetType)
      ? raw.targetType
      : undefined;
  const datePattern = /^\d{4}-\d{2}-\d{2}$/;
  const dateFrom =
    typeof raw.dateFrom === "string" && datePattern.test(raw.dateFrom)
      ? raw.dateFrom
      : undefined;
  const dateTo =
    typeof raw.dateTo === "string" && datePattern.test(raw.dateTo)
      ? raw.dateTo
      : undefined;
  const hasFilter = Boolean(search || actorId || action || targetType || dateFrom || dateTo);

  // The actor dropdown is a convenience: if the staff list fails, the log
  // itself (and the other filters) must still work.
  const [logsResult, usersResult] = await Promise.allSettled([
    getAuditLogs({
      page,
      limit: 50,
      search,
      actorId,
      action,
      targetType,
      dateFrom,
      // Inclusive end date: send the end of that day so entries made on
      // the chosen date are not cut off at midnight.
      dateTo: dateTo ? `${dateTo}T23:59:59.999Z` : undefined,
    }),
    getUsers({ page: 1, limit: 100 }),
  ]);

  let entries: AuditLogEntry[] = [];
  let meta = { page, limit: 50, total: 0, totalPages: 1 };
  let loadError: string | undefined;
  if (logsResult.status === "fulfilled") {
    entries = logsResult.value.data;
    meta = logsResult.value.meta;
  } else {
    loadError = userFacingError(
      logsResult.reason,
      "অডিট লগ এখন লোড করা যাচ্ছে না। কিছুক্ষণ পরে আবার চেষ্টা করুন।",
    );
  }
  const actorOptions = [
    { value: "", label: "সবাই" },
    ...(usersResult.status === "fulfilled"
      ? usersResult.value.data.map((user) => ({
          value: user.id,
          label: `${user.name} (${USER_ROLE_META[user.role].label})`,
        }))
      : []),
  ];
  const actionOptions = [
    { value: "", label: "সব ধরনের কাজ" },
    ...Object.entries(ACTION_LABEL).map(([value, meta]) => ({
      value,
      label: meta.label,
    })),
  ];

  const columns: Array<Column<AuditLogEntry>> = [
    {
      key: "summary",
      header: "কাজ",
      primary: true,
      cell: (entry) => (
        <CellStack
          subtitle={
            entry.target.type === "report" && entry.target.id ? (
              <Link
                className="font-bold underline"
                href={`/admin/reports/${encodeURIComponent(entry.target.id)}`}
              >
                {entry.target.type} · {entry.target.id}
              </Link>
            ) : (
              `${entry.target.type} · ${entry.target.id}`
            )
          }
          title={entry.summary}
        />
      ),
    },
    {
      key: "action",
      header: "ধরন",
      hideBelow: "md",
      cell: (entry) => {
        const meta = ACTION_LABEL[entry.action];
        return meta ? (
          <StatusBadge size="sm" tone={meta.tone}>
            {meta.label}
          </StatusBadge>
        ) : (
          <span className="text-xs text-muted-foreground">{entry.action}</span>
        );
      },
    },
    {
      key: "actor",
      header: "কে",
      hideBelow: "sm",
      cell: (entry) => (
        <span className="flex flex-wrap items-center gap-2">
          <span className="text-sm">{entry.actor.name}</span>
          <MetaBadge meta={USER_ROLE_META[entry.actor.role]} short size="sm" />
        </span>
      ),
    },
    {
      key: "at",
      header: "কখন",
      align: "end",
      cell: (entry) => (
        <span className="text-xs text-muted-foreground">
          {formatBnDateTime(entry.at)}
        </span>
      ),
    },
  ];

  return (
    <>
      <AdminPageHeader
        description="কে, কখন, কোন নথিতে কী সিদ্ধান্ত নিয়েছেন। এই লগ কখনো সম্পাদনা বা মুছে ফেলা যায় না — আপিল ও স্বচ্ছতার ভিত্তি এটাই।"
        title="অডিট লগ"
      />

      <FilterBar action="/admin/audit-logs">
        <FilterSearch
          defaultValue={search}
          label="অডিট লগ খুঁজুন"
          placeholder="action slug, লক্ষ্যের ধরন বা ID দিয়ে খুঁজুন (যেমন report:moderate:remove)..."
        />
        <FilterSelect
          defaultValue={actorId ?? ""}
          label="কে করেছেন"
          name="actorId"
          options={actorOptions}
        />
        <FilterSelect
          defaultValue={action ?? ""}
          label="কাজের ধরন"
          name="action"
          options={actionOptions}
        />
        <FilterSelect
          defaultValue={targetType ?? ""}
          label="লক্ষ্যের ধরন"
          name="targetType"
          options={TARGET_TYPE_OPTIONS}
        />
        <FilterDate defaultValue={dateFrom} label="শুরুর তারিখ" name="dateFrom" />
        <FilterDate defaultValue={dateTo} label="শেষ তারিখ" name="dateTo" />
        <FilterActions resetHref={hasFilter ? "/admin/audit-logs" : undefined} />
      </FilterBar>

      {loadError && <SectionError message={loadError} title="অডিট লগ লোড হয়নি" />}

      <DataTable
        columns={columns}
        empty={{
          title: loadError
            ? "লগ পাওয়া যায়নি"
            : hasFilter
              ? "এই শর্তে কোনো লগ মেলেনি"
              : "এখনো কোনো কার্যক্রম রেকর্ড হয়নি",
          description: hasFilter
            ? "ফিল্টার বদলে বা রিসেট করে আবার দেখুন।"
            : undefined,
        }}
        rowKey={(entry) => entry.id}
        rows={entries}
      />

      <Pagination basePath="/admin/audit-logs" meta={meta} params={raw} />
    </>
  );
}
