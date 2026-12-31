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
import {
  AdminMobileCard,
  CellStack,
  DataTable,
  StretchedLink,
  raiseInteractiveClass,
  type Column,
} from "@/components/admin/data-table";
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
import { CandidateActions } from "@/components/admin/candidate-actions";
import {
  dismissInstitutionCandidateAction,
  linkInstitutionCandidateAction,
} from "./actions";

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
  const candidateArea =
    typeof raw.candidateArea === "string" &&
    AREAS.some((area) => area.slug === raw.candidateArea)
      ? raw.candidateArea
      : undefined;
  const candidateCaseIds =
    typeof raw.candidateCaseIds === "string"
      ? raw.candidateCaseIds
          .split(",")
          .map((caseId) => caseId.trim())
          .filter((caseId) => caseId.length > 0 && caseId.length <= 40)
          .slice(0, 100)
      : [];
  const candidateSearch =
    typeof raw.candidateSearch === "string"
      ? raw.candidateSearch.trim().slice(0, 120) || undefined
      : undefined;
  const candidatePage = Math.max(1, Number(raw.candidatePage) || 1);
  // Each section degrades independently: a missing/failing candidates
  // endpoint (404) or a registry outage must never crash the page.
  const [institutionsResult, candidatesResult, linkOptionsResult] =
    await Promise.allSettled([
      getAdminInstitutions({
        page: filters.page,
        limit: 20,
        search: filters.search,
        area: filters.area,
        category: categoryFilter as InstitutionCategory | undefined,
        type: filters.type,
        status: statusFilter,
      }),
      // Candidates are Admin-only (institution:write) and include names
      // from unpublished reports — Moderators never fetch the queue, so
      // they no longer see a permanent false-alarm error panel.
      mayEdit
        ? getInstitutionCandidates({
            search: candidateSearch,
            page: candidatePage,
            limit: 20,
          })
        : Promise.resolve(null),
      mayEdit
        ? getAdminInstitutions({ page: 1, limit: 100, status: "active" })
        : Promise.resolve(null),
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
    candidatesResult.status === "fulfilled" && candidatesResult.value
      ? candidatesResult.value.data
      : [];
  const candidatesMeta =
    candidatesResult.status === "fulfilled" && candidatesResult.value
      ? candidatesResult.value.meta
      : { page: candidatePage, limit: 20, total: 0, totalPages: 1 };
  const linkOptions =
    linkOptionsResult.status === "fulfilled" && linkOptionsResult.value
      ? linkOptionsResult.value.data.map((institution) => ({
          id: institution.id,
          label: institution.nameBn,
        }))
      : [];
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
      header: "প্রকাশিত রিপোর্ট",
      align: "end",
      interactive: true,
      cell: (institution) =>
        institution.metrics ? (
          <Link
            className="font-bold tabular-nums underline-offset-2 hover:underline"
            href={`/admin/reports?search=${encodeURIComponent(institution.nameBn)}`}
            title="এই প্রতিষ্ঠানের নথি কিউতে খুঁজুন"
          >
            {formatBnNumber(institution.metrics.totalReports)}
          </Link>
        ) : (
          <span className="text-muted-foreground">—</span>
        ),
    },
    {
      key: "evidence",
      header: "প্রমাণের হার",
      align: "end",
      hideBelow: "sm",
      cell: (institution) => (
        <span className="text-sm tabular-nums text-muted-foreground">
          {institution.metrics ? formatBnPercent(institution.metrics.evidenceRate) : "—"}
        </span>
      ),
    },
    {
      key: "public",
      header: "কার্যক্রম",
      align: "end",
      interactive: true,
      cell: (institution) => (
        <span className="inline-flex flex-wrap items-center justify-end gap-2">
          {institution.status === "archived" ? (
            <StatusBadge size="sm" tone="warning">সংরক্ষিত — পাবলিক বন্ধ</StatusBadge>
          ) : (
            <Button asChild size="sm" variant="ghost">
              <Link href={`/institutions/${institution.slug}`} rel="noreferrer" target="_blank">
                পাবলিক <ExternalLinkIcon />
              </Link>
            </Button>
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
            placeholder="প্রতিষ্ঠানের নাম দিয়ে খুঁজুন..."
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
          <CreateInstitutionForm
            candidate={
              candidateName
                ? {
                    name: candidateName,
                    area: candidateArea,
                    caseIds: candidateCaseIds,
                  }
                : undefined
            }
            initialName={candidateName}
          />
        </section>
      )}

      {!institutionsError && (
      <DataTable
        columns={columns}
        empty={{
          title: hasFilter ? "এই শর্তে কোনো প্রতিষ্ঠান মেলেনি" : "রেজিস্ট্রিতে এখনো কোনো প্রতিষ্ঠান নেই",
          description: hasFilter
            ? "অন্য নাম দিয়ে খুঁজুন, অথবা ফিল্টার রিসেট করে সম্পূর্ণ তালিকা দেখুন।"
            : undefined,
        }}
        mobileCard={(institution) => (
          <AdminMobileCard>
            <div className="flex items-start justify-between gap-2">
              <h3 className="font-heading text-sm font-bold">
                {institution.status === "archived" ? (
                  institution.nameBn
                ) : (
                  <StretchedLink href={`/institutions/${institution.slug}`}>
                    {institution.nameBn}
                  </StretchedLink>
                )}
              </h3>
              {institution.status === "archived" && (
                <StatusBadge size="sm" tone="warning">সংরক্ষিত</StatusBadge>
              )}
            </div>
            <p className="mt-1 text-xs text-muted-foreground">
              {INSTITUTION_CATEGORY_META[institution.category]?.label ?? "অন্যান্য"} ·{" "}
              {areaName(institution.location?.area ?? "")} ·{" "}
              {INSTITUTION_TYPE_META[institution.type]?.short ?? "অন্যান্য"}
            </p>
            <p className="mt-2 text-xs tabular-nums text-muted-foreground">
              প্রকাশিত রিপোর্ট:{" "}
              <strong className="text-foreground">
                {institution.metrics ? formatBnNumber(institution.metrics.totalReports) : "—"}
              </strong>{" "}
              · প্রমাণের হার:{" "}
              {institution.metrics ? formatBnPercent(institution.metrics.evidenceRate) : "—"}
            </p>
            <div
              className={`mt-3 flex flex-wrap items-center gap-2 border-t border-border pt-3 ${raiseInteractiveClass}`}
            >
              {institution.status !== "archived" && (
                <Button asChild size="sm" variant="outline">
                  <Link href={`/institutions/${institution.slug}`} rel="noreferrer" target="_blank">
                    পাবলিক <ExternalLinkIcon />
                  </Link>
                </Button>
              )}
              {mayEdit && <InstitutionRowActions institution={institution} />}
            </div>
          </AdminMobileCard>
        )}
        rowHref={(institution) =>
          institution.status === "archived" ? undefined : `/institutions/${institution.slug}`
        }
        rowKey={(institution) => institution.slug}
        rows={institutions}
      />
      )}

      <Pagination basePath="/admin/institutions" meta={meta} params={raw} />

      <section className="border-2 border-foreground bg-card p-5 shadow-hard-sm">
        <div className="flex items-start justify-between gap-3">
          <div><h2 className="font-heading text-lg font-bold">যাচাই অপেক্ষমাণ প্রতিষ্ঠান-নাম</h2><p className="mt-1 max-w-2xl text-xs leading-6 text-muted-foreground">রিপোর্টে উল্লিখিত নাম canonical রেজিস্ট্রির সঙ্গে মেলেনি বলে এখানে candidate হিসেবে আছে। নতুন প্রতিষ্ঠান যোগ করলে বা বিদ্যমান প্রতিষ্ঠানে যুক্ত করলে সংশ্লিষ্ট রিপোর্টগুলোও যুক্ত হয়ে যাবে; যাচাই না হওয়া পর্যন্ত public তালিকায় যোগ হয় না।</p></div>
          {mayEdit && (
            <StatusBadge size="sm" tone="warning">মোট {formatBnNumber(candidatesMeta.total)}টি</StatusBadge>
          )}
        </div>
        {!mayEdit ? (
          <p className="mt-4 text-sm text-muted-foreground">
            candidate queue শুধু অ্যাডমিন দেখতে ও যাচাই করতে পারেন, কারণ এতে
            অপ্রকাশিত রিপোর্টের নামও থাকে।
          </p>
        ) : (
          <>
            <div className="mt-4">
              <FilterBar action="/admin/institutions">
                {Object.entries(raw)
                  .filter(
                    ([key, value]) =>
                      ![
                        "candidateSearch",
                        "candidatePage",
                        "candidate",
                        "candidateArea",
                        "candidateCaseIds",
                      ].includes(key) &&
                      typeof value === "string" &&
                      value !== "",
                  )
                  .map(([key, value]) => (
                    <input key={key} name={key} type="hidden" value={value as string} />
                  ))}
                <FilterSearch
                  defaultValue={candidateSearch}
                  label="candidate নাম খুঁজুন"
                  name="candidateSearch"
                  placeholder="candidate প্রতিষ্ঠানের নাম দিয়ে খুঁজুন..."
                />
                <FilterActions
                  resetHref={candidateSearch ? "/admin/institutions" : undefined}
                  submitLabel="খুঁজুন"
                />
              </FilterBar>
            </div>
            {candidatesError ? (
              <div className="mt-4">
                <SectionError message={candidatesError} title="Candidate তালিকা লোড হয়নি" />
              </div>
            ) : candidates.length > 0 ? (
              <div className="mt-4 divide-y divide-border border-y border-border">
                {candidates.map((candidate) => (
                  <div className="flex flex-col gap-3 py-3" key={`${candidate.name}-${candidate.area ?? ""}`}>
                    <div>
                      <p className="text-sm font-bold">{candidate.name}</p>
                      <p className="text-xs text-muted-foreground">
                        {candidate.area ? areaName(candidate.area) : "এলাকা উল্লেখ নেই"} · {formatBnNumber(candidate.reportCount)}টি রিপোর্ট
                        {candidate.latestAt && <> · সর্বশেষ {formatBnRelative(candidate.latestAt)}</>}
                      </p>
                      {candidate.caseIds.length > 0 && (
                        <p className="mt-1 flex flex-wrap gap-x-2 text-xs">
                          {candidate.caseIds.slice(0, 3).map((caseId) => (
                            <Link
                              className="font-mono font-bold underline underline-offset-2"
                              href={`/admin/reports/${encodeURIComponent(caseId)}`}
                              key={caseId}
                            >
                              {caseId}
                            </Link>
                          ))}
                          {candidate.reportCount > 3 && (
                            <span className="text-muted-foreground">
                              +{formatBnNumber(candidate.reportCount - 3)}টি আরও রিপোর্ট
                            </span>
                          )}
                        </p>
                      )}
                    </div>
                    <CandidateActions
                      candidateName={candidate.name}
                      createHref={`/admin/institutions?candidate=${encodeURIComponent(candidate.name)}${candidate.area ? `&candidateArea=${encodeURIComponent(candidate.area)}` : ""}${candidate.caseIds.length > 0 ? `&candidateCaseIds=${encodeURIComponent(candidate.caseIds.join(","))}` : ""}#create-institution`}
                      createLabel="যাচাই করে নতুন যোগ করুন"
                      linkOptions={linkOptions}
                      linkPlaceholder="বিদ্যমান প্রতিষ্ঠান বেছে নিন"
                      onDismiss={dismissInstitutionCandidateAction.bind(null, {
                        name: candidate.name,
                        area: candidate.area,
                      })}
                      onLink={linkInstitutionCandidateAction.bind(null, {
                        name: candidate.name,
                        area: candidate.area,
                      })}
                    />
                  </div>
                ))}
              </div>
            ) : (
              <div className="mt-4">
                <SectionEmpty
                  message={
                    candidateSearch
                      ? "এই নামে কোনো candidate মেলেনি। অনুসন্ধান বদলে বা রিসেট করে দেখুন।"
                      : "এখন কোনো unmatched প্রতিষ্ঠান-নাম নেই। রিপোর্টে নতুন নাম এলে এখানে দেখা যাবে।"
                  }
                />
              </div>
            )}
            <Pagination
              basePath="/admin/institutions"
              meta={candidatesMeta}
              pageParam="candidatePage"
              params={raw}
            />
          </>
        )}
      </section>
    </>
  );
}
