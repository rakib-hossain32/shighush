import { AlertTriangle, FileText, UserCheck, UserX } from "lucide-react";

import { AdminStatCard } from "@/components/admin/admin-primitives";
import { formatBnNumber } from "@/lib/format";
import type { ModerationReport } from "@/services";

type AdminReportsStatsProps = {
  total: number;
  reports: ModerationReport[];
  effectiveView?: "all" | "active" | "completed";
};

/**
 * Only `total` is a queue fact (backend meta). The other three are
 * page-local samples and say so in label AND caption. Rows whose internal
 * fields are not visible to this viewer are excluded from every count —
 * counting them as unassigned / no-PII would be a false assurance — and
 * the caption states how many were excluded.
 */
export function AdminReportsStats({ total, reports, effectiveView }: AdminReportsStatsProps) {
  const known = reports.filter((r) => r.internalVisible !== false);
  const unknownCount = reports.length - known.length;
  const piiCount = known.filter((r) => r.piiFindings.length > 0).length;
  const assignedCount = known.filter((r) => Boolean(r.assignedTo)).length;
  const unassignedCount = known.filter((r) => !r.assignedTo).length;

  const viewLabel =
    effectiveView === "completed"
      ? "সম্পন্ন ও প্রকাশিত"
      : effectiveView === "active"
        ? "চলমান কিউ"
        : "সব নথি";
  const unknownNote =
    unknownCount > 0
      ? ` এই পাতার ${formatBnNumber(unknownCount)}টি নথির অভ্যন্তরীণ তথ্য আপনার কাছে দৃশ্যমান নয়, সেগুলো গণনায় নেই।`
      : "";

  return (
    <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
      <AdminStatCard
        caption="বর্তমান ফিল্টার অনুযায়ী পুরো কিউতে"
        icon={FileText}
        label={`মোট ফলাফল (${viewLabel})`}
        value={total}
      />
      <AdminStatCard
        caption={`শুধু এই পাতার নথিতে সনাক্ত সতর্কতা — পুরো কিউর সংখ্যা নয়।${unknownNote}`}
        icon={AlertTriangle}
        label="PII ঝুঁকি (এই পাতায়)"
        tone="danger"
        value={piiCount}
      />
      <AdminStatCard
        caption={`শুধু এই পাতার নথির মধ্যে মডারেটরদের গ্রহণকৃত।${unknownNote}`}
        icon={UserCheck}
        label="দায়িত্বপ্রাপ্ত (এই পাতায়)"
        value={assignedCount}
      />
      <AdminStatCard
        caption={`শুধু এই পাতায় — পুরো কিউতে আরও থাকতে পারে।${unknownNote}`}
        icon={UserX}
        label="দায়িত্বহীন (এই পাতায়)"
        tone="warning"
        value={unassignedCount}
      />
    </div>
  );
}
