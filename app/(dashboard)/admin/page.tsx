import { getCurrentUser, requireSession } from "@/lib/auth/dal";
import { can } from "@/lib/auth/permissions";
import { createPageMetadata } from "@/lib/seo";
import {
  getAuditLogs,
  getDashboardStats,
  getModerationQueue,
  getAdminStatistics,
  getUsers,
  type AuditLogEntry,
  type ModerationReport,
  type StaffUser,
} from "@/services";

import { OverviewHeader } from "@/components/admin/overview/overview-header";
import { OverviewStatCards, type DashboardStatsData } from "@/components/admin/overview/overview-stat-cards";
import { OverviewQuickTools } from "@/components/admin/overview/overview-quick-tools";
import { OverviewQueueSection } from "@/components/admin/overview/overview-queue-section";
import { OverviewCategoryDistribution } from "@/components/admin/overview/overview-category-distribution";
import { OverviewInsightsCharts } from "@/components/admin/overview/overview-insights-charts";
import { OverviewTeamAndAudit } from "@/components/admin/overview/overview-team-and-audit";
import { SectionError } from "@/components/admin/section-state";
import { userFacingError } from "@/services/_shared/api-error";
import Link from "next/link";
import { formatBnNumber } from "@/lib/format";

export const metadata = createPageMetadata({
  title: "সারসংক্ষেপ ও কন্ট্রোল প্যানেল",
  description: "মডারেশন কিউ, প্ল্যাটফর্মের অবস্থা ও সার্বিক কন্ট্রোল প্যানেল।",
  index: false,
});

export default async function AdminOverviewPage() {
  const session = await requireSession("/admin");
  // Database role, not the token claim: a demoted Admin must not keep
  // requesting Admin-only statistics, a promoted Moderator must not be
  // held to the Moderator view until token expiry.
  const currentUser = await getCurrentUser();
  const role = currentUser?.role ?? session.role;
  const isAdmin = role === "Admin";

  const canManageUsers = can(role, "user:read");
  const canViewAudit = can(role, "audit:read");

  // Fetch all dashboard data concurrently with safe fallbacks
  const [
    statsRes,
    platformStatsRes,
    queueRes,
    myQueueRes,
    publishedRes,
    usersRes,
    auditRes,
  ] = await Promise.allSettled([
    getDashboardStats(),
    // scope=all is Admin-only (403 for Moderators); Moderators get the
    // published/resolved aggregates their stats:read capability covers.
    getAdminStatistics(isAdmin ? "all" : "published"),
    getModerationQueue({
      limit: 6,
      status: ["submitted", "under_review", "needs_info"],
      assignment: "all",
    }),
    getModerationQueue({
      limit: 6,
      assignment: "mine",
      // Active work only — completed assignments are not "আমার দায়িত্বে"
      // queue items (backend expands to the five queue statuses).
      status: ["submitted", "under_review", "needs_info"],
    }),
    getModerationQueue({
      limit: 4,
      status: ["published"],
      assignment: "all",
    }),
    canManageUsers
      ? getUsers({ role: "Moderator", limit: 100 })
      : Promise.resolve(null),
    canViewAudit ? getAuditLogs({ limit: 6 }) : Promise.resolve(null),
  ]);

  // Safe data unpackers
  const statsData = statsRes.status === "fulfilled" && statsRes.value?.data ? statsRes.value.data : null;
  const platformStats = platformStatsRes.status === "fulfilled" && platformStatsRes.value?.data ? platformStatsRes.value.data : null;

  // Honest counts: a failed stats fetch is "unknown" (null → "—"), never 0.
  // True totals come from `counts.*`, not capped sample lengths.
  const counts = statsData?.counts ?? null;
  const totalCount = counts?.total ?? null;
  const queueCount = counts?.queue ?? null;
  const publishedCount = counts?.published ?? null;
  const todayCount = counts?.today ?? null;
  const statsError =
    statsRes.status === "rejected"
      ? userFacingError(statsRes.reason, "ড্যাশবোর্ড পরিসংখ্যান এখন লোড করা যাচ্ছে না।")
      : undefined;
  const platformError =
    platformStatsRes.status === "rejected"
      ? userFacingError(platformStatsRes.reason, "প্ল্যাটফর্ম পরিসংখ্যান এখন লোড করা যাচ্ছে না।")
      : undefined;
  const queueError =
    queueRes.status === "rejected" || myQueueRes.status === "rejected" || publishedRes.status === "rejected"
      ? "কিউয়ের কোনো অংশ লোড হয়নি — খালি দেখালেও কাজ বাকি থাকতে পারে।"
      : undefined;
  const teamError =
    (canManageUsers && usersRes.status === "rejected") ||
    (canViewAudit && auditRes.status === "rejected")
      ? "টিম/অডিট অংশের কোনো তথ্য লোড হয়নি।"
      : undefined;
  const openAppeals = counts?.appealsPending ?? null;
  const urgentAppeals = counts?.appealsUrgent ?? null;
  const openFlags = counts?.flagsOpen ?? null;

  // PII alerts
  const piiAlertsArray: ModerationReport[] =
    statsData?.piiAlerts && Array.isArray(statsData.piiAlerts)
      ? statsData.piiAlerts
      : [];

  // Queues
  const awaitingReview: ModerationReport[] =
    queueRes.status === "fulfilled" && Array.isArray(queueRes.value?.data)
      ? queueRes.value.data
      : [];

  const myAssigned: ModerationReport[] =
    myQueueRes.status === "fulfilled" && Array.isArray(myQueueRes.value?.data)
      ? myQueueRes.value.data
      : [];

  const recentlyPublished: ModerationReport[] =
    publishedRes.status === "fulfilled" && Array.isArray(publishedRes.value?.data)
      ? publishedRes.value.data
      : [];

  // Staff & Audits
  const moderators: StaffUser[] =
    usersRes.status === "fulfilled" && Array.isArray(usersRes.value?.data)
      ? usersRes.value.data
      : [];

  const auditLogs: AuditLogEntry[] =
    auditRes.status === "fulfilled" && Array.isArray(auditRes.value?.data)
      ? auditRes.value.data
      : [];

  // True tab totals (meta.total / exact PII count) — the rows below are
  // a 4–10 item sample and must never be presented as the total.
  const tabTotals = {
    mine:
      myQueueRes.status === "fulfilled"
        ? (myQueueRes.value.meta?.total ?? null)
        : null,
    queue:
      queueRes.status === "fulfilled"
        ? (queueRes.value.meta?.total ?? queueCount)
        : queueCount,
    pii: counts?.piiCount ?? null,
    published:
      publishedRes.status === "fulfilled"
        ? (publishedRes.value.meta?.total ?? null)
        : null,
  };

  // Prepared stat cards data
  const statCardsData: DashboardStatsData = {
    totalReports: totalCount,
    awaitingReview: queueCount,
    publishedReports: publishedCount,
    resolvedReports: counts?.resolved ?? null,
    todayReports: todayCount,
    piiAlertsCount: counts?.piiCount ?? null,
    oldestQueueAt: counts?.oldestQueueAt ?? null,
    reportedAmountBdt: platformStats?.totals?.reportedAmountBdt,
    moneyScope: isAdmin ? "all" : "published",
    moneyScopeLabel: platformStats?.moneyScope?.label,
    trend: platformStats?.trend,
  };

  const byCategory = platformStats?.byCategory || [];
  const byVerification = platformStats?.byVerification || [];
  const byArea = platformStats?.byArea || [];
  const byInstitution = platformStats?.byInstitution || [];
  const byAccused = platformStats?.byAccused || [];
  const byService = platformStats?.byService || [];

  return (
    <div className="space-y-8">
      {/* 1. Hero & Welcome Header */}
      <OverviewHeader name={currentUser?.name} role={role} />

      {/* 2. KPI Metrics Grid */}
      {statsError && <SectionError message={statsError} title="পরিসংখ্যান লোড হয়নি — সংখ্যাগুলো অজানা, শূন্য নয়" />}
      <OverviewStatCards stats={statCardsData} />

      {statsData?.scopeLabel && (
        <p className="-mt-4 text-xs text-muted-foreground">
          KPI ও ব্যাজের পরিধি: {statsData.scopeLabel}
        </p>
      )}

      {/* Citizen signals: appeals + flags needing staff (counts are true totals) */}
      <section aria-label="নাগরিক সংকেত" className="grid gap-4 sm:grid-cols-2">
        <Link className="border-2 border-foreground bg-card p-4 shadow-hard-sm transition-all hover:translate-x-0.5 hover:translate-y-0.5 hover:shadow-none" href="/admin/appeals">
          <p className="text-xs font-bold tracking-wider text-muted-foreground uppercase">অপেক্ষমাণ আপিল</p>
          <p className="mt-1 font-heading text-3xl font-black">{openAppeals === null ? "—" : formatBnNumber(openAppeals)}</p>
          <p className="mt-1 text-xs text-muted-foreground">{openAppeals === null ? "সংখ্যা লোড হয়নি — আপিল পেজে দেখুন" : urgentAppeals !== null && urgentAppeals > 0 ? `এর মধ্যে ${formatBnNumber(urgentAppeals)}টি জরুরি গোপনীয়তা আপিল` : "সংশোধনী / গোপনীয়তা / জবাবের আবেদন (গৃহীত + রিভিউ চলছে)"}</p>
        </Link>
        <Link className="border-2 border-foreground bg-card p-4 shadow-hard-sm transition-all hover:translate-x-0.5 hover:translate-y-0.5 hover:shadow-none" href="/admin/flags?status=open">
          <p className="text-xs font-bold tracking-wider text-muted-foreground uppercase">খোলা ফ্ল্যাগ</p>
          <p className="mt-1 font-heading text-3xl font-black">{openFlags === null ? "—" : formatBnNumber(openFlags)}</p>
          <p className="mt-1 text-xs text-muted-foreground">{openFlags === null ? "সংখ্যা লোড হয়নি — ফ্ল্যাগ পেজে দেখুন" : "নাগরিকদের জানানো গোপনীয়তা/অপব্যবহার আপত্তি (খোলা অবস্থায়)"}</p>
        </Link>
      </section>

      {/* 3. Command Center Quick Tools */}
      <OverviewQuickTools
        canManageUsers={canManageUsers}
        canViewAudit={canViewAudit}
      />

      {/* 4. Tabbed Moderation Queue Section */}
      {queueError && <SectionError message={queueError} title="কিউ আংশিক লোড হয়নি" />}
      <OverviewQueueSection
        currentUserId={session.userId}
        totals={tabTotals}
        myAssignedReports={myAssigned}
        awaitingReviewReports={awaitingReview}
        piiAlertReports={piiAlertsArray}
        recentlyPublishedReports={recentlyPublished}
      />

      {/* 5. Distribution & Integrity Breakdown */}
      {platformError && <SectionError message={platformError} title="প্ল্যাটফর্ম বণ্টন লোড হয়নি" />}
      <p className="text-xs text-muted-foreground">
        {isAdmin
          ? "নিচের বণ্টন ও ইনসাইট সারা প্ল্যাটফর্মের সব নথির (অপ্রকাশিতসহ); উপরের KPI কার্ড আপনার দায়িত্বের পরিধির — তাই দুই জায়গার যোগফল নাও মিলতে পারে।"
          : "নিচের বণ্টন ও ইনসাইট শুধু প্রকাশিত/নিষ্পত্তি নথির; উপরের KPI কার্ড আপনার দায়িত্বের পরিধির — তাই দুই জায়গার যোগফল নাও মিলতে পারে।"}
      </p>
      <OverviewCategoryDistribution
        byCategory={byCategory}
        byVerification={byVerification}
        totalReports={platformStats ? platformStats.totals.reports : null}
      />

      {/* 6. Deep Insights — Area / Institution / Accused / Service */}
      <OverviewInsightsCharts
        byArea={byArea}
        byInstitution={byInstitution}
        byAccused={byAccused}
        byService={byService}
        showAccused={isAdmin}
        totalReports={platformStats ? platformStats.totals.reports : null}
      />

      {/* 7. Moderator Team Roster & Audit Stream */}
      {teamError && <SectionError message={teamError} title="টিম/অডিট অংশ আংশিক লোড হয়নি" />}
      <OverviewTeamAndAudit
        canManageUsers={canManageUsers}
        canViewAudit={canViewAudit}
        moderators={moderators}
        auditLogs={auditLogs}
      />
    </div>
  );
}
