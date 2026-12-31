import { ShieldAlertIcon } from "lucide-react";

import {
  FilterActions,
  FilterBar,
  FilterSearch,
  FilterSelect,
} from "@/components/admin/admin-controls";
import { Pagination } from "@/components/pagination";

import { AccessDenied } from "@/components/admin/access-denied";
import {
  CreatePersonForm,
  PersonVisibilitySelect,
} from "@/components/admin/person-registry-actions";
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
import { MetaBadge, StatusBadge } from "@/components/ui/status-badge";
import { guard } from "@/lib/auth/dal";
import { can } from "@/lib/auth/permissions";
import {
  NAME_VISIBILITIES,
  NAME_VISIBILITY_META,
  isOneOf,
  type NameVisibility,
} from "@/lib/domain/enums";
import { createPageMetadata } from "@/lib/seo";
import { getAdminPeople, getPersonCandidates, type PublicPerson } from "@/services";
import { formatBnNumber, formatBnRelative } from "@/lib/format";
import Link from "next/link";
import { CandidateActions } from "@/components/admin/candidate-actions";
import {
  dismissPersonCandidateAction,
  linkPersonCandidateAction,
} from "./actions";

export const metadata = createPageMetadata({
  title: "ব্যক্তি-রেকর্ড",
  description: "নাম প্রকাশের নীতি ও অনুমোদিত ব্যক্তি-রেকর্ড।",
  index: false,
});

/**
 * §7 is the most legally sensitive part of the platform, so this page deliberately ships
 * as policy-first with no records yet.
 *
 * The doc requires two moderator approvals plus an appeal window before any name becomes
 * public. Building a CRUD screen before that workflow exists would create a one-click path
 * to publishing someone's name — the exact failure this project is designed to avoid.
 * The permission (`person:write`, Admin-only) and the vocabulary are in place; the
 * approval flow lands with the API in Phase 2.
 */
const VISIBILITY_OPTIONS = [
  { value: "", label: "সব স্তর" },
  ...NAME_VISIBILITIES.map((visibility) => ({
    value: visibility,
    label: NAME_VISIBILITY_META[visibility].short,
  })),
];

export default async function AdminPeoplePage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const access = await guard("person:read", "/admin/people");
  if (!access.allowed) {
    return (
      <AccessDenied capability={access.capability} role={access.session.role} />
    );
  }

  const mayWrite = can(access.session.role, "person:write");
  const raw = await searchParams;
  const page = Math.max(1, Number(raw.page) || 1);
  const search =
    typeof raw.search === "string" ? raw.search.trim().slice(0, 200) : undefined;
  const visibilityParam =
    typeof raw.visibility === "string" ? raw.visibility : undefined;
  const visibility: NameVisibility | undefined = isOneOf(
    NAME_VISIBILITIES,
    visibilityParam,
  )
    ? visibilityParam
    : undefined;
  const hasFilter = Boolean(search || visibility);
  const candidateName =
    typeof raw.candidate === "string" ? raw.candidate.slice(0, 200) : "";
  const candidateSearch =
    typeof raw.candidateSearch === "string"
      ? raw.candidateSearch.trim().slice(0, 120) || undefined
      : undefined;
  const candidatePage = Math.max(1, Number(raw.candidatePage) || 1);
  // Independent degradation: a missing candidates endpoint or a people
  // outage shows a Bengali error panel, never a crashed page.
  const [peopleResult, candidatesResult, linkOptionsResult] =
    await Promise.allSettled([
      getAdminPeople({ page, limit: 20, search, visibility }),
      // Candidates are Admin-only (person:write) and include names from
      // unpublished reports — Moderators never fetch the queue, so they
      // no longer see a permanent false-alarm error panel.
      mayWrite
        ? getPersonCandidates({
            search: candidateSearch,
            page: candidatePage,
            limit: 20,
          })
        : Promise.resolve(null),
      mayWrite
        ? getAdminPeople({ page: 1, limit: 100 })
        : Promise.resolve(null),
    ]);
  const people = peopleResult.status === "fulfilled" ? peopleResult.value.data : [];
  const peopleMeta =
    peopleResult.status === "fulfilled"
      ? peopleResult.value.meta
      : { page, limit: 20, total: 0, totalPages: 1 };
  const peopleError =
    peopleResult.status === "rejected"
      ? userFacingError(
          peopleResult.reason,
          "ব্যক্তি-রেকর্ডের তালিকা এখন লোড করা যাচ্ছে না।",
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
      ? linkOptionsResult.value.data
          .flatMap((person) =>
            person.id && person.fullName
              ? [
                  {
                    id: person.id,
                    label: person.designation
                      ? `${person.fullName} — ${person.designation}`
                      : person.fullName,
                  },
                ]
              : [],
          )
      : [];
  const candidatesError =
    candidatesResult.status === "rejected"
      ? userFacingError(
          candidatesResult.reason,
          "Candidate নামের তালিকা এখন পাওয়া যাচ্ছে না। পাতার বাকি অংশ ঠিক আছে।",
        )
      : undefined;

  const personHref = (person: PublicPerson) =>
    person.nameVisibility !== "hidden" && person.slug
      ? `/people/${encodeURIComponent(person.slug)}`
      : undefined;
  const columns: Array<Column<PublicPerson>> = [
    {
      key: "name",
      header: "রিপোর্টে উল্লিখিত ব্যক্তি",
      primary: true,
      cell: (person) => (
        <CellStack
          subtitle={`${person.designation || "পদবি উল্লেখ নেই"}${person.institution?.nameBn ? ` · ${person.institution.nameBn}` : ""}`}
          title={person.fullName || "নাম গোপন রেকর্ড"}
        />
      ),
    },
    {
      key: "reports",
      header: "প্রকাশিত রিপোর্ট",
      align: "end",
      cell: (person) => (
        <span className="font-bold tabular-nums">{formatBnNumber(person.reportCount)}টি</span>
      ),
    },
    {
      key: "visibility",
      header: "প্রকাশের স্তর",
      align: "end",
      interactive: true,
      cell: (person) =>
        mayWrite ? (
          <PersonVisibilitySelect personId={person.id} value={person.nameVisibility} />
        ) : (
          <MetaBadge meta={NAME_VISIBILITY_META[person.nameVisibility]} size="sm" />
        ),
    },
  ];

  return (
    <>
      <AdminPageHeader
        description="কোনো ব্যক্তির নাম প্রকাশ করা যাবে কি না, তা নির্ধারণের নিয়ম ও অনুমোদিত রেকর্ড।"
        title="ব্যক্তি-রেকর্ড"
      />

      <section className="flex items-start gap-3 border-l-4 border-destructive bg-destructive/5 p-5">
        <ShieldAlertIcon className="mt-0.5 size-5 shrink-0 text-destructive" />
        <div>
          <h2 className="font-bold">নাম প্রকাশের আগে</h2>
          <p className="mt-1 text-sm leading-7 text-muted-foreground">
            একটি রিপোর্ট কখনো অপরাধের চূড়ান্ত প্রমাণ নয়। কারও নাম পাবলিক করার
            আগে দুইজন মডারেটরের অনুমোদন, প্রাসঙ্গিক প্রমাণ এবং আপিলের সুযোগ —
            তিনটিই থাকতে হবে। শিরোনাম সবসময় “রিপোর্টে উল্লিখিত ব্যক্তি”, কখনোই
            “অভিযুক্ত” নয়।
          </p>
        </div>
      </section>

      <section className="border-2 border-foreground bg-card p-5 shadow-hard-sm">
        <h2 className="text-lg font-bold">প্রকাশের স্তর</h2>
        <dl className="mt-4 grid gap-4">
          {NAME_VISIBILITIES.map((visibility) => {
            const meta = NAME_VISIBILITY_META[visibility];
            return (
              <div className="border-l-2 border-border pl-4" key={visibility}>
                <dt>
                  <StatusBadge tone={meta.tone}>{meta.short}</StatusBadge>
                </dt>
                <dd className="mt-2 text-sm leading-6 text-muted-foreground">
                  {meta.label}
                </dd>
              </div>
            );
          })}
        </dl>
      </section>

      <section className="space-y-4 border-2 border-foreground bg-card p-5 shadow-hard-sm">
        <div>
          <h2 className="text-lg font-bold">ব্যক্তি-রেকর্ড রেজিস্ট্রি</h2>
          <p className="mt-1 text-sm leading-6 text-muted-foreground">
            {mayWrite
              ? "নতুন রেকর্ড ডিফল্টভাবে “নাম গোপন” অবস্থায় তৈরি হয়। প্রকাশের স্তর বদলানোর আগে দুই-মডারেটর অনুমোদন ও আপিলের সুযোগ নিশ্চিত করুন।"
              : "রেকর্ড তৈরি বা প্রকাশের স্তর বদলানোর অনুমতি শুধু অ্যাডমিনের।"}
          </p>
        </div>
        <FilterBar action="/admin/people">
          <FilterSearch
            defaultValue={search}
            label="ব্যক্তি-রেকর্ড খুঁজুন"
            placeholder="নাম, পদবি বা প্রতিষ্ঠান দিয়ে খুঁজুন..."
          />
          <FilterSelect
            defaultValue={visibility ?? ""}
            label="প্রকাশের স্তর"
            name="visibility"
            options={VISIBILITY_OPTIONS}
          />
          <FilterActions resetHref={hasFilter ? "/admin/people" : undefined} />
        </FilterBar>
        {peopleError ? (
          <SectionError message={peopleError} title="রেজিস্ট্রি লোড হয়নি" />
        ) : (
          <DataTable
            columns={columns}
            empty={{
              title: hasFilter
                ? "এই শর্তে কোনো ব্যক্তি-রেকর্ড মেলেনি"
                : "এখনো কোনো ব্যক্তি-রেকর্ড তৈরি হয়নি",
              description: hasFilter ? "ফিল্টার বদলে বা রিসেট করে দেখুন।" : undefined,
            }}
            mobileCard={(person) => {
              const href = personHref(person);
              return (
                <AdminMobileCard>
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="font-heading text-sm font-bold">
                      {href ? (
                        <StretchedLink href={href}>
                          {person.fullName || "নাম গোপন রেকর্ড"}
                        </StretchedLink>
                      ) : (
                        person.fullName || "নাম গোপন রেকর্ড"
                      )}
                    </h3>
                    <MetaBadge meta={NAME_VISIBILITY_META[person.nameVisibility]} size="sm" />
                  </div>
                  <p className="mt-1 text-xs text-muted-foreground">
                    {person.designation || "পদবি উল্লেখ নেই"}
                    {person.institution?.nameBn && <> · {person.institution.nameBn}</>} ·{" "}
                    {formatBnNumber(person.reportCount)}টি প্রকাশিত রিপোর্ট
                  </p>
                  {mayWrite && (
                    <div className={`mt-3 border-t border-border pt-3 ${raiseInteractiveClass}`}>
                      <PersonVisibilitySelect
                        personId={person.id}
                        value={person.nameVisibility}
                      />
                    </div>
                  )}
                </AdminMobileCard>
              );
            }}
            rowHref={personHref}
            rowKey={(person) => person.id || person.slug}
            rows={people}
          />
        )}
        <Pagination basePath="/admin/people" meta={peopleMeta} params={raw} />
        {mayWrite && <CreatePersonForm initialName={candidateName} />}
      </section>

      <section className="border-2 border-foreground bg-card p-5 shadow-hard-sm">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 className="font-heading text-lg font-bold">রিপোর্টে জমা হওয়া নামের candidate queue</h2>
            <p className="mt-1 text-sm leading-6 text-muted-foreground">এই নামগুলো public People page-এ দেখানো হয় না। প্রমাণ, identity match, দুই-মডারেটর অনুমোদন এবং আপিলের সুযোগ সম্পূর্ণ হলে তবেই আলাদা ব্যক্তি-রেকর্ড তৈরি করা যাবে। একই ব্যক্তির নামের ভিন্ন বানান হলে বিদ্যমান রেকর্ডে যুক্ত করুন; ভুয়া নাম বাতিল করুন।</p>
          </div>
          {mayWrite && (
            <StatusBadge size="sm" tone="warning">মোট {formatBnNumber(candidatesMeta.total)}টি</StatusBadge>
          )}
        </div>
        {!mayWrite ? (
          <p className="mt-4 text-sm text-muted-foreground">
            candidate queue শুধু অ্যাডমিন দেখতে ও যাচাই করতে পারেন, কারণ এতে
            অপ্রকাশিত রিপোর্টের নামও থাকে।
          </p>
        ) : (
          <>
            <div className="mt-4">
              <FilterBar action="/admin/people">
                {Object.entries(raw)
                  .filter(
                    ([key, value]) =>
                      !["candidateSearch", "candidatePage", "candidate"].includes(key) &&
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
                  placeholder="candidate ব্যক্তির নাম দিয়ে খুঁজুন..."
                />
                <FilterActions
                  resetHref={candidateSearch ? "/admin/people" : undefined}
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
                  <div className="flex flex-col gap-3 py-3" key={`${candidate.name}-${candidate.designation ?? ""}`}>
                    <div>
                      <p className="text-sm font-bold">{candidate.name}</p>
                      <p className="text-xs text-muted-foreground">
                        {candidate.designation || "পদবি উল্লেখ নেই"} · {formatBnNumber(candidate.reportCount)}টি রিপোর্ট (সব অবস্থা মিলিয়ে)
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
                      createHref={`/admin/people?candidate=${encodeURIComponent(candidate.name)}`}
                      createLabel="রেকর্ড তৈরি করুন (নাম গোপন)"
                      linkOptions={linkOptions}
                      linkPlaceholder="বিদ্যমান রেকর্ড বেছে নিন"
                      onDismiss={dismissPersonCandidateAction.bind(null, {
                        name: candidate.name,
                        designation: candidate.designation,
                      })}
                      onLink={linkPersonCandidateAction.bind(null, {
                        name: candidate.name,
                        designation: candidate.designation,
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
                      : "এখন কোনো candidate নাম নেই।"
                  }
                />
              </div>
            )}
            <Pagination
              basePath="/admin/people"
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
