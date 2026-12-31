import Link from "next/link";
import { ExternalLink, ShieldCheck } from "lucide-react";

import { AccessDenied } from "@/components/admin/access-denied";
import { AdminPageHeader } from "@/components/admin/admin-page-header";
import {
  AdminReportsFilterBar,
  AdminReportsQuickPresets,
  AdminReportsStats,
  AdminReportsTable,
} from "@/components/admin/reports";
import { Pagination } from "@/components/pagination";
import { guard } from "@/lib/auth/dal";
import type { ReportCategory, ReportStatus } from "@/lib/domain/enums";
import { moderationQueueSchema, parseFilters } from "@/lib/domain/schemas";
import { getModerationQueue, getUsers } from "@/services";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { can } from "@/lib/auth/permissions";
import { DataError } from "@/components/data-state";
import { userFacingError } from "@/services/_shared/api-error";
import type { ModerationReport } from "@/services/_shared/types";
import { createPageMetadata } from "@/lib/seo";

export const metadata = createPageMetadata({
  title: "নথি ব্যবস্থাপনা ও মডারেশন",
  description: "মডারেশন কিউ ও প্রকাশিত নাগরিক নথির তালিকা।",
  index: false,
});

type QueuePageProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export default async function AdminReportsPage({ searchParams }: QueuePageProps) {
  const access = await guard("report:review", "/admin/reports");
  if (!access.allowed) {
    return <AccessDenied capability={access.capability} role={access.session.role} />;
  }

  const raw = await searchParams;
  const filters = parseFilters(moderationQueueSchema, raw);
  const notice = typeof raw.notice === "string" ? raw.notice : undefined;
  const noticeText =
    notice === "publish"
      ? "নথিটি প্রকাশিত হয়েছে।"
      : notice === "reject"
        ? "অভিযোগটি প্রত্যাখ্যান করা হয়েছে।"
        : notice === "remove"
          ? "নথিটি পাবলিক পেজ থেকে সরানো হয়েছে।"
          : notice === "request_info" || notice === "saved"
            ? "সিদ্ধান্ত সংরক্ষিত হয়েছে; নথিটি পর্যালোচনায় রয়েছে।"
            : notice === "resolve"
              ? "নথিটি সমাধানকৃত হিসেবে চিহ্নিত হয়েছে।"
              : notice === "archive"
                ? "নথিটি আর্কাইভ করা হয়েছে।"
                : notice === "completed"
                  ? "সিদ্ধান্ত সংরক্ষিত হয়েছে।"
                  : null;

  // Explicit status takes precedence over generic view
  const effectiveView = filters.status.length > 0 ? undefined : (filters.view ?? "all");

  // Legacy/bookmarked ?status=draft: the schema drops it (the backend
  // would too, returning the whole queue). If it was the only status,
  // show an honest empty result instead of the unfiltered queue
  // masquerading as drafts.
  const rawStatuses = [raw.status].flat().flatMap((v) => (v ? v.split(",") : []));
  const draftOnlyTrap =
    rawStatuses.includes("draft") && filters.status.length === 0;

  let reports: ModerationReport[] = [];
  let meta = { page: 1, limit: 20, total: 0, totalPages: 0 };
  let loadError: string | null = null;
  try {
    if (draftOnlyTrap) throw new Error("draft-filter");
    const response = await getModerationQueue({
      page: filters.page,
      limit: filters.limit,
      view: effectiveView,
      assignment: filters.assignment ?? (access.session.role === "Moderator" ? "mine" : "all"),
      search: filters.search,
      status: filters.status as readonly ReportStatus[],
      category: filters.category as readonly ReportCategory[],
      area: filters.area,
      flaggedOnly: filters.flaggedOnly,
      sort: filters.sort,
    });
    reports = Array.isArray(response?.data) ? response.data : [];
    meta = response?.meta || meta;
  } catch (error) {
    if (draftOnlyTrap) {
      reports = [];
      meta = { page: 1, limit: filters.limit, total: 0, totalPages: 0 };
    } else {
    loadError = userFacingError(
      error,
      "মডারেশন কিউ এখন লোড করা যাচ্ছে না। কিছুক্ষণ পরে আবার চেষ্টা করুন।",
    );
    }
  }

  // Bulk assignment is Admin-only (same user:write gate as single assign);
  // a failing staff list only hides the bulk bar, never the queue.
  const canBulkAssign = can(access.session.role, "user:write");
  let moderators: Array<{ id: string; name: string }> = [];
  if (canBulkAssign) {
    try {
      const users = await getUsers({ page: 1, limit: 100 });
      moderators = users.data
        .filter((user) => user.role === "Moderator" && user.isActive !== false)
        .map((user) => ({ id: user.id, name: user.name }));
    } catch {
      moderators = [];
    }
  }

  const hasActiveFilters =
    Boolean(filters.search) ||
    Boolean(filters.view && filters.view !== "all") ||
    Boolean(filters.assignment && filters.assignment !== (access.session.role === "Moderator" ? "mine" : "all")) ||
    filters.status.length > 0 ||
    filters.category.length > 0 ||
    filters.area.length > 0 ||
    Boolean(filters.flaggedOnly);

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <AdminPageHeader
        actions={
          <Button asChild size="sm" variant="outline">
            <Link href="/reports" target="_blank">
              পাবলিক আর্কাইভ
              <ExternalLink />
            </Link>
          </Button>
        }
        description="নাগরিকদের জমা দেওয়া অভিযোগের পর্যালোচনা, যাচাইকরণ ও প্রকাশের নিয়ন্ত্রণ কেন্দ্র। প্রকাশের পূর্বে সব ব্যক্তিগত তথ্য (PII) অপসারণ বাধ্যতামূলক।"
        title="নথি ব্যবস্থাপনা"
      />

      {noticeText && (
        <Alert variant="success">
          <ShieldCheck />
          <AlertTitle>{noticeText}</AlertTitle>
        </Alert>
      )}

      {draftOnlyTrap && (
        <Alert variant="warning">
          <ShieldCheck />
          <AlertTitle>“খসড়া” অবস্থা এই কিউতে নেই</AlertTitle>
          <AlertDescription>
            খসড়া নামে কোনো নথি-অবস্থা নেই, তাই এই ফিল্টারে কোনো ফলাফল দেখানো হচ্ছে না।
            পুরো কিউ দেখতে ফিল্টার রিসেট করুন।
          </AlertDescription>
        </Alert>
      )}

      {/* Moderation Guidance Banner */}
      <Alert variant="info">
        <ShieldCheck />
        <AlertTitle>মডারেটর নির্দেশিকা</AlertTitle>
        <AlertDescription>
          নথির প্রাতিষ্ঠানিক তথ্য ও প্রশাসনিক এলাকা যাচাই করে সিদ্ধান্ত নিন। যেসব নথিতে
          ব্যক্তিগত তথ্যের সতর্কতা (PII) রয়েছে, সেগুলো প্রকাশের পূর্বে অবশ্যই সংবেদনশীল
          অংশ মুছে (Redact) নিতে হবে।
        </AlertDescription>
      </Alert>

      {/* Quick Presets Bar */}
      <AdminReportsQuickPresets filters={filters} role={access.session.role} />

      {loadError ? (
        <DataError
          action={
            <Button asChild size="sm" variant="outline">
              <Link href="/admin/reports">আবার চেষ্টা করুন</Link>
            </Button>
          }
          message={loadError}
          title="মডারেশন কিউ লোড হয়নি"
        />
      ) : (
        <>
          <AdminReportsStats
            effectiveView={effectiveView}
            reports={reports}
            total={meta.total}
          />
          {/* key: remount on navigation so draft/search state never goes stale */}
          <AdminReportsFilterBar
            filters={filters}
            key={JSON.stringify(filters)}
            role={access.session.role}
            total={meta.total}
          />
          <AdminReportsTable
            canBulkAssign={canBulkAssign}
            hasActiveFilters={hasActiveFilters || draftOnlyTrap}
            moderators={moderators}
            reports={reports}
          />
          <Pagination
            basePath="/admin/reports"
            meta={meta}
            params={{ ...raw, notice: undefined }}
          />
        </>
      )}
    </div>
  );
}
