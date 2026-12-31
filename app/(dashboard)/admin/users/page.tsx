import {
  FilterActions,
  FilterBar,
  FilterSearch,
  FilterSelect,
} from "@/components/admin/admin-controls";
import { AccessDenied } from "@/components/admin/access-denied";
import { AdminPageHeader } from "@/components/admin/admin-page-header";
import { CreateUserDialog } from "@/components/admin/create-user-dialog";
import { SectionError } from "@/components/admin/section-state";
import { UserActiveToggle } from "@/components/admin/user-active-toggle";
import { UserRoleSelect } from "@/components/admin/user-role-select";
import { Pagination } from "@/components/pagination";
import { userFacingError } from "@/services/_shared/api-error";
import {
  CellStack,
  DataTable,
  type Column,
} from "@/components/admin/data-table";
import { MetaBadge, StatusBadge } from "@/components/ui/status-badge";
import { guard } from "@/lib/auth/dal";
import { can, capabilitiesFor } from "@/lib/auth/permissions";
import {
  USER_ROLES,
  USER_ROLE_META,
  isOneOf,
  type UserRole,
} from "@/lib/domain/enums";
import { formatBnDate, formatBnNumber, formatBnRelative } from "@/lib/format";
import { getUsers, type StaffUser } from "@/services";
import { createPageMetadata } from "@/lib/seo";

export const metadata = createPageMetadata({
  title: "ব্যবহারকারী",
  description: "মডারেটর ও অ্যাডমিন অ্যাকাউন্ট।",
  index: false,
});

const ROLE_OPTIONS = [
  { value: "", label: "সব ভূমিকা" },
  ...USER_ROLES.map((role) => ({
    value: role,
    label: USER_ROLE_META[role].label,
  })),
];

const ACTIVE_OPTIONS = [
  { value: "", label: "সব অ্যাকাউন্ট" },
  { value: "true", label: "সক্রিয়" },
  { value: "false", label: "নিষ্ক্রিয়" },
];

export default async function AdminUsersPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const access = await guard("user:read", "/admin/users");
  if (!access.allowed) {
    return (
      <AccessDenied capability={access.capability} role={access.session.role} />
    );
  }

  const mayWrite = can(access.session.role, "user:write");
  const raw = await searchParams;
  const page = Math.max(1, Number(raw.page) || 1);
  const search =
    typeof raw.search === "string" ? raw.search.trim().slice(0, 200) : undefined;
  const roleParam = typeof raw.role === "string" ? raw.role : undefined;
  const role: UserRole | undefined = isOneOf(USER_ROLES, roleParam)
    ? roleParam
    : undefined;
  const isActive =
    raw.isActive === "true" ? true : raw.isActive === "false" ? false : undefined;
  const hasFilter = Boolean(search || role || isActive !== undefined);
  let users: StaffUser[] = [];
  let meta = { page, limit: 20, total: 0, totalPages: 1 };
  let loadError: string | undefined;
  try {
    const response = await getUsers({ page, limit: 20, search, role, isActive });
    users = response.data;
    meta = response.meta;
  } catch (error) {
    loadError = userFacingError(
      error,
      "স্টাফ তালিকা এখন লোড করা যাচ্ছে না। কিছুক্ষণ পরে আবার চেষ্টা করুন।",
    );
  }

  const columns: Array<Column<StaffUser>> = [
    {
      key: "name",
      header: "নাম",
      primary: true,
      cell: (user) => <CellStack subtitle={user.email} title={user.name} />,
    },
    {
      key: "role",
      header: "ভূমিকা",
      interactive: true,
      cell: (user) =>
        mayWrite && user.id !== access.session.userId ? (
          <UserRoleSelect
            isActive={user.isActive !== false}
            userId={user.id}
            userName={user.name}
            value={user.role}
          />
        ) : (
          <MetaBadge meta={USER_ROLE_META[user.role]} size="sm" />
        ),
    },
    {
      key: "status",
      header: "অবস্থা",
      cell: (user) =>
        // Absent `isActive` on older payloads means active; only an
        // explicit `false` is a deactivated account.
        user.isActive !== false ? (
          <StatusBadge size="sm" tone="success">
            সক্রিয়
          </StatusBadge>
        ) : (
          <StatusBadge size="sm" tone="danger">
            নিষ্ক্রিয়
          </StatusBadge>
        ),
    },
    {
      key: "capabilities",
      header: "অনুমতি",
      align: "end",
      hideBelow: "lg",
      cell: (user) => (
        <span className="text-sm tabular-nums text-muted-foreground">
          {formatBnNumber(capabilitiesFor(user.role).length)}টি
        </span>
      ),
    },
    {
      key: "created",
      header: "যোগদান",
      align: "end",
      hideBelow: "xl",
      cell: (user) => (
        <span className="text-xs text-muted-foreground">
          {formatBnDate(user.createdAt)}
        </span>
      ),
    },
    {
      key: "lastLogin",
      header: "সর্বশেষ লগইন",
      align: "end",
      hideBelow: "sm",
      cell: (user) => (
        <span className="text-xs text-muted-foreground">
          {user.lastLoginAt ? formatBnRelative(user.lastLoginAt) : "কখনো নয়"}
        </span>
      ),
    },
    // Activate/deactivate is Admin-only (`user:write`); a read-only
    // viewer gets the status badge above and no action column at all.
    // One's own account gets no toggle either — the backend refuses
    // self-deactivation, so the UI does not offer it.
    ...(mayWrite
      ? [
          {
            key: "actions",
            header: "কার্যক্রম",
            align: "end" as const,
            interactive: true,
            cell: (user: StaffUser) =>
              user.id === access.session.userId ? (
                <span className="text-xs text-muted-foreground">
                  আপনি — নিজের ভূমিকা/অবস্থা নিজে বদলানো যায় না
                </span>
              ) : (
                <UserActiveToggle
                  isActive={user.isActive !== false}
                  userId={user.id}
                  userName={user.name}
                  userRole={user.role}
                />
              ),
          },
        ]
      : []),
  ];

  return (
    <>
      <AdminPageHeader
        actions={mayWrite && <CreateUserDialog />}
        description="মডারেটর ও অ্যাডমিন অ্যাকাউন্ট। ভূমিকা পরিবর্তন ও অ্যাকাউন্ট সক্রিয়/নিষ্ক্রিয় করার প্রতিটি ঘটনা audit log-এ সংরক্ষিত হয়; নিষ্ক্রিয় করলে চলমান সেশন সঙ্গে সঙ্গে বাতিল হয়।"
        title="ব্যবহারকারী"
      />

      <FilterBar action="/admin/users">
        <FilterSearch
          defaultValue={search}
          label="স্টাফ খুঁজুন"
          placeholder="নাম বা ইমেইল দিয়ে খুঁজুন..."
        />
        <FilterSelect
          defaultValue={role ?? ""}
          label="ভূমিকা"
          name="role"
          options={ROLE_OPTIONS}
        />
        <FilterSelect
          defaultValue={isActive === undefined ? "" : String(isActive)}
          label="অ্যাকাউন্টের অবস্থা"
          name="isActive"
          options={ACTIVE_OPTIONS}
        />
        <FilterActions resetHref={hasFilter ? "/admin/users" : undefined} />
      </FilterBar>

      {loadError ? (
        <SectionError message={loadError} title="স্টাফ তালিকা লোড হয়নি" />
      ) : (
      <DataTable
        columns={columns}
        empty={{
          title: loadError
            ? "তালিকা পাওয়া যায়নি"
            : hasFilter
              ? "এই শর্তে কোনো স্টাফ মেলেনি"
              : "কোনো স্টাফ অ্যাকাউন্ট নেই",
          description: hasFilter
            ? "ফিল্টার বদলে বা রিসেট করে আবার দেখুন।"
            : undefined,
        }}
        rowKey={(user) => user.id}
        rows={users}
      />
      )}

      {!loadError && (
        <Pagination basePath="/admin/users" meta={meta} params={raw} />
      )}

      <p className="text-xs leading-6 text-muted-foreground">
        মনে রাখুন: অভিযোগ জমা দিতে কোনো অ্যাকাউন্ট লাগে না। এখানে শুধু
        প্ল্যাটফর্ম পরিচালনার দায়িত্বে থাকা ব্যক্তিরা আছেন।
      </p>
    </>
  );
}
