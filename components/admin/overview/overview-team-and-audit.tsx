import { History, Users2 } from "lucide-react";

import {
  AdminEmpty,
  AdminListRow,
  AdminPanel,
  CountChip,
  MetaChip,
  PanelActionLink,
} from "@/components/admin/admin-primitives";
import { formatBnNumber, formatBnRelative } from "@/lib/format";
import type { AuditLogEntry, StaffUser } from "@/services/_shared/types";

export function OverviewTeamAndAudit({
  moderators,
  auditLogs,
  canManageUsers,
  canViewAudit,
}: {
  moderators: StaffUser[];
  auditLogs: AuditLogEntry[];
  canManageUsers: boolean;
  canViewAudit: boolean;
}) {
  const activeModerators = moderators.filter((mod) => mod.isActive !== false);
  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
      {/* Moderator Team Roster */}
      <AdminPanel
        action={
          canManageUsers && (
            <PanelActionLink href="/admin/users" tone="primary">
              টিম পরিচালনা
            </PanelActionLink>
          )
        }
        footnote="নতুন কোনো অভিযোগ জমা হওয়া মাত্রই সক্রিয় মডারেটরদের মধ্যে পর্যায়ক্রমে স্বয়ংক্রিয়ভাবে দায়িত্ব নির্ধারিত হয়।"
        icon={Users2}
        title="মডারেটর টিম ও দায়িত্ব বণ্টন"
      >
        {/* Round Robin Status Banner */}
        <div className="mb-4 flex items-center justify-between border-2 border-border bg-muted/40 p-3 text-xs">
          <div className="flex items-center gap-2">
            <span className="relative flex size-2 shrink-0">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-accent opacity-75" />
              <span className="relative inline-flex size-2 rounded-full bg-accent" />
            </span>
            <span className="font-bold text-foreground">স্বয়ংক্রিয় বণ্টন পদ্ধতি:</span>
            <span className="text-muted-foreground">রাউন্ড-রবিন (১→২→৩) চক্র</span>
          </div>
          <CountChip>{canManageUsers ? `${formatBnNumber(activeModerators.length)} জন সক্রিয়` : "শুধু অ্যাডমিন"}</CountChip>
        </div>

        <div className="space-y-2.5">
          {!canManageUsers ? (
            <AdminEmpty>
              নিরাপত্তা নীতিমালার কারণে মডারেটর তালিকা শুধুমাত্র প্রধান
              প্রশাসক (Admin) দেখতে পারেন।
            </AdminEmpty>
          ) : moderators.length === 0 ? (
            <AdminEmpty>
              কোনো মডারেটর যুক্ত করা হয়নি। ইউজার ব্যবস্থাপনা থেকে মডারেটর যোগ করুন।
            </AdminEmpty>
          ) : (
            <>
            {moderators.slice(0, 5).map((mod, idx) => (
              <AdminListRow
                key={mod.id || idx}
                marker={mod.name.slice(0, 1).toUpperCase()}
                markerSize="md"
                subtitle={mod.email}
                title={mod.name}
              >
                <MetaChip>
                  {mod.isActive === false
                    ? "নিষ্ক্রিয়"
                    : mod.role === "Admin"
                      ? "অ্যাডমিন"
                      : "মডারেটর"}
                </MetaChip>
              </AdminListRow>
            ))}
            {moderators.length > 5 && (
              <p className="text-xs text-muted-foreground">
                আরও {formatBnNumber(moderators.length - 5)} জন মডারেটর
                তালিকায় আছেন।
              </p>
            )}
            </>
          )}
        </div>
      </AdminPanel>

      {/* Live System Activity Stream */}
      <AdminPanel
        action={
          canViewAudit && (
            <PanelActionLink href="/admin/audit-logs" tone="primary">
              সকল অডিট লগ
            </PanelActionLink>
          )
        }
        footnote="প্ল্যাটফর্মের স্বচ্ছতা ও দায়বদ্ধতা রক্ষার্থে সকল প্রশাসনিক ও মডারেশন সিদ্ধান্ত সংরক্ষিত থাকে।"
        icon={History}
        title="সাম্প্রতিক সিস্টেম অডিট ট্রেইল"
      >
        <div className="space-y-2.5">
          {!canViewAudit ? (
            <AdminEmpty>
              নিরাপত্তা নীতিমালার কারণে শুধুমাত্র প্রধান প্রশাসক (Admin) অডিট লগ
              পর্যবেক্ষণ করতে পারেন।
            </AdminEmpty>
          ) : auditLogs.length === 0 ? (
            <AdminEmpty>কোনো সাম্প্রতিক অডিট কার্যকলাপ পাওয়া যায়নি।</AdminEmpty>
          ) : (
            auditLogs.slice(0, 5).map((log) => (
              <AdminListRow
                align="start"
                key={log.id}
                meta={
                  <MetaChip>
                    {log.actor?.role === "Admin" ? "অ্যাডমিন" : "মডারেটর"}
                  </MetaChip>
                }
                subtitle={log.summary}
                title={log.actor?.name || "সিস্টেম"}
              >
                <span className="text-xs text-muted-foreground">
                  {formatBnRelative(log.at)}
                </span>
              </AdminListRow>
            ))
          )}
        </div>
      </AdminPanel>
    </div>
  );
}
