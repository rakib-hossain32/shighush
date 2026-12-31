import Link from "next/link";
import { ExternalLinkIcon, PlusIcon } from "lucide-react";

import {
  FilterActions,
  FilterBar,
  FilterSearch,
  FilterSelect,
} from "@/components/admin/admin-controls";
import { AccessDenied } from "@/components/admin/access-denied";
import {
  CreateInstitutionForm,
  InstitutionRowActions,
} from "@/components/admin/institution-registry-actions";
import { SectionEmpty, SectionError } from "@/components/admin/section-state";
import { userFacingError } from "@/services/_shared/api-error";
import { AdminPageHeader } from "@/components/admin/admin-page-header";
import { CellStack, DataTable, type Column } from "@/components/admin/data-table";
import { Pagination } from "@/components/pagination";
import { Button } from "@/components/ui/button";
import { MetaBadge, StatusBadge } from "@/components/ui/status-badge";
import { guard } from "@/lib/auth/dal";
import { can } from "@/lib/auth/permissions";
import {
  INSTITUTION_CATEGORIES,
  INSTITUTION_CATEGORY_META,
  INSTITUTION_TYPES,
  INSTITUTION_TYPE_META,
  OFFICE_LEVEL_META,
  selectOptions,
  type InstitutionCategory,
} from "@/lib/domain/enums";
import { AREAS, areaName } from "@/lib/domain/geo";
import { institutionFilterSchema, parseFilters } from "@/lib/domain/schemas";
import { formatBnNumber, formatBnPercent, formatBnRelative } from "@/lib/format";
import { getAdminInstitutions, getInstitutionCandidates, type Institution } from "@/services";
import { createPageMetadata } from "@/lib/seo";

export const metadata = createPageMetadata({
  title: "প্রতিষ্ঠান",
  description: "canonical প্রতিষ্ঠান তালিকা ও তাদের রেকর্ড।",
  index: false,
});

type PageProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export default async function AdminInstitutionsPage({ searchParams }: PageProps) {
  const access = await guard("institution:read", "/admin/institutions");
  if (!access.allowed) {
    return <AccessDenied capability={access.capability} role={access.session.role} />;
  }

  // Moderators read this registry; only Admin may edit it. Same page, different affordances.
  const mayEdit = can(access.session.role, "institution:write");

  const raw = await searchParams;
  const filters = parseFilters(institutionFilterSchema, raw);
  const statusParam = typeof raw.status === "string" ? raw.status : undefined;
  const statusFilter =
    statusParam === "active" || statusParam === "archived" ? statusParam : "all";
  const categoryFilter = filters.category[0];
  const hasFilter = Boolean(
    filters.search || filters.area.length > 0 || categoryFilter || filters.type || statusFilter !== "all",
  );
  const candidateName =
    typeof raw.candidate === "string" ? raw.candidate.slice(0, 200) : "";
  // Each section degrades independently: a missing/failing candidates
  // endpoint (404) or a registry outage must never crash the page.
  const [institutionsResult, candidatesResult] = await Promise.allSettled([
    getAdminInstitutions({
      page: filters.page,
      limit: 20,
      search: filters.search,
      area: filters.area,
      category: categoryFilter as InstitutionCategory | undefined,
      type: filters.type,
      status: statusFilter,
    }),
    getInstitutionCandidates(),
  ]);
  const institutions =
    institutionsResult.status === "fulfilled" ? institutionsResult.value.data : [];
  const meta =
    institutionsResult.status === "fulfilled"
      ? institutionsResult.value.meta
      : { page: 1, limit: 20, total: 0, totalPages: 1 };
  const institutionsError =
    institutionsResult.status === "rejected"
      ? userFacingError(
          institutionsResult.reason,
          "প্রতিষ্ঠান তালিকা এখন লোড করা যাচ্ছে না। কিছুক্ষণ পরে আবার চেষ্টা করুন।",
        )
      : undefined;
  const candidates =
    candidatesResult.status === "fulfilled" ? candidatesResult.value.data : [];
  const candidatesError =
    candidatesResult.status === "rejected"
      ? userFacingError(
          candidatesResult.reason,
          "যাচাই অপেক্ষমাণ নামের তালিকা এখন পাওয়া যাচ্ছে না। রেজিস্ট্রির বাকি অংশ ঠিক আছে।",
        )
      : undefined;

  const columns: Array<Column<Institution>> = [
    {
      key: "name",
      header: "প্রতিষ্ঠান",
      primary: true,
      cell: (institution) => (
        <CellStack
          subtitle={`${INSTITUTION_CATEGORY_META[institution.category]?.label ?? "অন্যান্য"} · ${areaName(institution.location?.area ?? "")}${institution.status === "archived" ? " · সংরক্ষিত (archived)" : ""}`}
          title={institution.nameBn}
        />
      ),
    },
    {
      key: "type",
      header: "ধরন",
      hideBelow: "lg",
      cell: (institution) => (
        <MetaBadge meta={INSTITUTION_TYPE_META[institution.type] ?? INSTITUTION_TYPE_META.other} short size="sm" />
      ),
    },
    {
      key: "level",
      header: "স্তর",
      hideBelow: "xl",
      cell: (institution) => (
        <span className="text-sm text-muted-foreground">
          {OFFICE_LEVEL_META[institution.officeLevel]?.label ?? "অন্যান্য"}
        </span>
      ),
    },
    {
      key: "reports",
      header: "রিপোর্ট",
      align: "end",
      cell: (institution) => (
        <Link
          className="font-bold tabular-nums underline-offset-2 hover:underline"
          href={`/admin/reports?search=${encodeURIComponent(institution.nameBn)}`}
          title="এই প্রতিষ্ঠানের নথি কিউতে দেখুন"
        >
          {formatBnNumber(institution.metrics?.totalReports ?? 0)}
        </Link>
      ),
    },
    {
      key: "evidence",
      header: "প্রমাণ",
      align: "end",
      hideBelow: "sm",
      cell: (institution) => (
        <span className="text-sm tabular-nums text-muted-foreground">
          {formatBnPercent(institution.metrics?.evidenceRate ?? 0)}
        </span>
      ),
    },
    {
      key: "public",
      header: "",
      align: "end",
      hideBelow: "md",
      cell: (institution) => (
        <span className="inline-flex flex-wrap items-center justify-end gap-3">
          <Link
            className="inline-flex items-center gap-1 text-xs font-bold underline"
            href={`/institutions/${institution.slug}`}
            rel="noreferrer"
            target="_blank"
          >
            পাবলিক <ExternalLinkIcon className="size-3" />
          </Link>
          {institution.status === "archived" && (
            <StatusBadge size="sm" tone="warning">সংরক্ষিত</StatusBadge>
          )}
          {mayEdit && <InstitutionRowActions institution={institution} />}
        </span>
      ),
    },
  ];

  return (
    <>
      <AdminPageHeader
        actions={
          mayEdit && (
            <Button asChild>
              <a href="#create-institution">
                <PlusIcon />
                নতুন প্রতিষ্ঠান
              </a>
            </Button>
          )
        }
        description={
          mayEdit
            ? "রিপোর্টে উল্লিখিত দফতরকে canonical তালিকায় যুক্ত করুন। নাম বদলালে পুরোনো রিপোর্টের লিংক অক্ষত থাকবে।"
            : "canonical প্রতিষ্ঠান তালিকা। সম্পাদনার অনুমতি শুধু অ্যাডমিনের।"
        }
        title="প্রতিষ্ঠান রেজিস্ট্রি"
      >
        <FilterBar action="/admin/institutions">
          <FilterSearch
            defaultValue={filters.search ?? undefined}
            label="প্রতিষ্ঠান খুঁজুন"
            placeholder="প্রতিষ্ঠান বা এলাকার নাম দিয়ে খুঁজুন..."
          />
          <FilterSelect
            defaultValue={statusFilter}
            label="অবস্থা"
            name="status"
            options={[
              { value: "all", label: "সব (সক্রিয় + সংরক্ষিত)" },
              { value: "active", label: "শুধু সক্রিয়" },
              { value: "archived", label: "শুধু সংরক্ষিত" },
            ]}
          />
          <FilterSelect
            defaultValue={categoryFilter ?? ""}
            label="খাত"
            name="category"
            options={[
              { value: "", label: "সব খাত" },
              ...selectOptions(INSTITUTION_CATEGORIES, INSTITUTION_CATEGORY_META),
            ]}
          />
          <FilterSelect
            defaultValue={filters.type ?? ""}
            label="ধরন"
            name="type"
            options={[
              { value: "", label: "সব ধরন" },
              ...selectOptions(INSTITUTION_TYPES, INSTITUTION_TYPE_META),
            ]}
          />
          <FilterSelect
            defaultValue={filters.area[0] ?? ""}
            label="এলাকা"
            name="area"
            options={[
              { value: "", label: "সব এলাকা" },
              ...AREAS.map((area) => ({ value: area.slug, label: area.nameBn })),
            ]}
          />
          <FilterActions
            resetHref={hasFilter ? "/admin/institutions" : undefined}
            submitLabel="খুঁজুন"
          />
        </FilterBar>
      </AdminPageHeader>

      {institutionsError && (
        <SectionError message={institutionsError} title="প্রতিষ্ঠান তালিকা লোড হয়নি" />
      )}

      {mayEdit && (
        <section className="space-y-3" id="create-institution">
          <h2 className="font-heading text-lg font-bold">নতুন প্রতিষ্ঠান যোগ করুন</h2>
          <CreateInstitutionForm initialName={candidateName} />
        </section>
      )}

      <DataTable
        columns={columns}
        empty={{
          title: "কোনো প্রতিষ্ঠান পাওয়া যায়নি",
          description: "অন্য নাম দিয়ে খুঁজুন, অথবা অনুসন্ধান খালি রেখে সম্পূর্ণ তালিকা দেখুন।",
        }}
        rowKey={(institution) => institution.slug}
        rows={institutions}
      />

      <Pagination basePath="/admin/institutions" meta={meta} params={raw} />

      <section className="border-2 border-warning/50 bg-warning/5 p-5">
        <div className="flex items-start justify-between gap-3">
          <div><h2 className="font-heading text-lg font-bold">যাচাই অপেক্ষমাণ প্রতিষ্ঠান-নাম</h2><p className="mt-1 max-w-2xl text-xs leading-6 text-muted-foreground">রিপোর্টে কেউ “অন্যান্য” বেছে নিজের মতো নাম লিখলে তা এখানে candidate হিসেবে আসে। যাচাই না হওয়া পর্যন্ত public তালিকায় যোগ হয় না।</p></div>
          <span className="border-2 border-warning bg-warning px-2 py-1 text-xs font-bold text-foreground">{formatBnNumber(candidates.length)}টি</span>
        </div>
        {candidatesError ? (
          <div className="mt-4">
            <SectionError message={candidatesError} title="Candidate তালিকা লোড হয়নি" />
          </div>
        ) : candidates.length > 0 ? (
          <div className="mt-4 divide-y divide-border border-y border-border">
            {candidates.map((candidate) => (
              <div className="flex flex-col gap-2 py-3 sm:flex-row sm:items-center sm:justify-between" key={`${candidate.name}-${candidate.area ?? ""}`}>
                <div>
                  <p className="text-sm font-bold">{candidate.name}</p>
                  <p className="text-xs text-muted-foreground">
                    {candidate.area ? areaName(candidate.area) : "এলাকা উল্লেখ নেই"} · {formatBnNumber(candidate.reportCount)}টি রিপোর্ট
                    {candidate.caseIds.length > 0 && <> · {candidate.caseIds.slice(0, 2).join(" · ")}</>}
                    {candidate.latestAt && <> · সর্বশেষ {formatBnRelative(candidate.latestAt)}</>}
                  </p>
                </div>
                {mayEdit && !candidate.slug && (
                  <Link
                    className="text-xs font-bold underline"
                    href={`/admin/institutions?candidate=${encodeURIComponent(candidate.name)}#create-institution`}
                  >
                    যাচাই করে রেজিস্ট্রিতে যোগ করুন
                  </Link>
                )}
                {candidate.slug && (
                  <Link className="text-xs font-bold underline" href={`/institutions/${candidate.slug}`}>
                    রেজিস্ট্রিতে আছে
                  </Link>
                )}
              </div>
            ))}
          </div>
        ) : (
          <div className="mt-4">
            <SectionEmpty message="এখন কোনো unmatched প্রতিষ্ঠান-নাম নেই। রিপোর্টে নতুন নাম এলে এখানে দেখা যাবে।" />
          </div>
        )}
      </section>
    </>
  );
}
