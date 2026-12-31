import { DetailCard } from "@/components/admin/admin-primitives";
import {
  Download,
  Eye,
  EyeOff,
  FileCheck,
  FileIcon,
  FileQuestion,
  FileText,
  Headphones,
  Image as ImageIcon,
  Video,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { MetaBadge } from "@/components/ui/status-badge";
import {
  EVIDENCE_TYPE_META,
  EVIDENCE_VISIBILITY_META,
  type EvidenceType,
} from "@/lib/domain/enums";
import { formatBnNumber } from "@/lib/format";
import { SectionError } from "@/components/admin/section-state";
import { EvidenceActions } from "@/components/admin/evidence-actions";
import type { EvidenceSummary, ModerationReport } from "@/services/_shared/types";

export function ReportEvidenceSection({
  report,
  canDelete = false,
  loadError,
}: {
  report: ModerationReport;
  canDelete?: boolean;
  loadError?: string;
}) {
  const evidenceList = report.evidence ?? [];

  return (
    <DetailCard
      action={
        <Badge variant="outline">{evidenceList.length > 0 ? "প্রমাণ সংযুক্ত" : "প্রমাণহীন"}</Badge>
      }
      description="অভিযোগের সত্যতা যাচাইয়ের প্রমাণপত্র, অডিও, ভিডিও ও রসিদ"
      icon={FileCheck}
      title={`সংযুক্ত প্রমাণ ও ফাইল (${formatBnNumber(evidenceList.length)})`}
    >

      {/* Content */}
      <div className="p-5 sm:p-6">
        {loadError && (
          <div className="mb-4">
            <SectionError message={loadError} title="প্রমাণের তালিকা লোড হয়নি" />
          </div>
        )}
        {evidenceList.length > 0 ? (
          <div className="grid gap-3 sm:grid-cols-2">
            {evidenceList.map((item) => (
              <EvidenceCard
                canDelete={canDelete}
                item={item}
                key={item.id}
                reportId={report.id}
              />
            ))}
          </div>
        ) : (
          <div className="border-2 border-dashed border-border bg-muted/20 p-6 text-center">
            <FileQuestion className="mx-auto size-8 text-muted-foreground/60" />
            <p className="mt-2 text-sm font-bold text-foreground">
              কোনো প্রমাণ বা ফাইল সংযুক্ত করা হয়নি
            </p>
            <p className="mx-auto mt-1 max-w-md text-xs leading-5 text-muted-foreground">
              প্রমাণ না থাকা অভিযোগটি মিথ্যা নির্দেশ করে না, তবে মডারেশন নীতি অনুযায়ী এই নথির
              যাচাইয়ের স্তর <strong>“অযাচাইকৃত”</strong> রাখা বাঞ্চনীয়।
            </p>
          </div>
        )}

        {/* Security & Confidentiality Notice */}
        <div className="mt-5 flex items-start gap-2.5 border border-border bg-muted/40 p-3.5 text-xs leading-relaxed text-muted-foreground">
          <EyeOff className="mt-0.5 size-4 shrink-0 text-primary" />
          <div>
            <strong className="text-foreground">যাচাই আর প্রকাশ আলাদা সিদ্ধান্ত:</strong>{" "}
            “যাচাই করুন (গোপন থাকবে)” শুধু যাচাইয়ের রেকর্ড রাখে, কিছুই প্রকাশ
            করে না। “প্রকাশযোগ্য করুন” ছবির মেটাডেটা-মুক্ত আলাদা কপি তৈরি করে —
            মূল ফাইল কখনো পাবলিক হয় না, তবে ছবির দৃশ্যমান অংশ বদলায় না।
            গোপন প্রমাণ পাবলিক পেজে দেখা বা ডাউনলোড করা যায় না। নিচের ফাইল
            লিংক স্টাফের জন্য মূল ফাইল খোলে; পাবলিক দর্শক শুধু মেটাডেটা-মুক্ত
            কপিটিই পান।
          </div>
        </div>
      </div>
    </DetailCard>
  );
}

function EvidenceCard({
  item,
  reportId,
  canDelete,
}: {
  item: EvidenceSummary;
  reportId: string;
  canDelete: boolean;
}) {
  const typeMeta = EVIDENCE_TYPE_META[item.type];
  const visibilityMeta = EVIDENCE_VISIBILITY_META[item.visibility];

  return (
    <div className="flex flex-col justify-between border-2 border-border bg-background p-4 transition-all hover:border-foreground">
      <div className="space-y-2">
        {/* Top Badges */}
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5">
            <EvidenceTypeIcon type={item.type} />
            <span className=" text-[13px] font-bold text-muted-foreground uppercase">
              {typeMeta?.label || item.type}
            </span>
          </div>

          <span className="flex flex-wrap justify-end gap-1.5">
            <Badge variant={item.verified ? "default" : "outline"}>
              {item.verified ? "যাচাইকৃত" : "অযাচাইকৃত"}
            </Badge>
            <MetaBadge meta={visibilityMeta} size="sm" />
            {item.hasRedactedCopy && (
              <Badge variant="secondary">মেটাডেটা-মুক্ত কপি আছে</Badge>
            )}
          </span>
        </div>

        {/* Title & Detail */}
        <div>
          <h4 className="text-sm font-bold text-foreground line-clamp-1">
            {item.title}
          </h4>
          {item.detail && (
            <p className="mt-1 text-xs text-muted-foreground line-clamp-2">
              {item.detail}
            </p>
          )}
        </div>
      </div>

      {/* Review Actions if paths available */}
      <div className="mt-4 space-y-3 border-t border-border/60 pt-3 text-xs">
        {item.reviewPath ? (
          <a
            className="inline-flex items-center gap-1 font-bold text-foreground hover:underline"
            href={item.reviewPath}
            rel="noreferrer"
            target="_blank"
          >
            <Download className="size-3.5" />
            <span>মূল ফাইল দেখুন (শুধু স্টাফ)</span>
          </a>
        ) : (
          <span className="text-[13px] text-muted-foreground">
            ফাইল প্রিভিউ অভ্যন্তরীণ
          </span>
        )}
        {item.visibility === "redacted_public" && (
          <p className="flex items-center gap-1 text-muted-foreground">
            <Eye className="size-3.5 shrink-0" />
            পাবলিক দর্শক মেটাডেটা-মুক্ত কপিটি পাবেন, এই মূল ফাইলটি নয়।
          </p>
        )}
        <EvidenceActions
          canDelete={canDelete}
          evidenceId={item.id}
          reportId={reportId}
          type={item.type}
          verified={item.verified}
          visibility={item.visibility}
        />
      </div>
    </div>
  );
}

function EvidenceTypeIcon({ type }: { type: EvidenceType }) {
  switch (type) {
    case "audio":
      return <Headphones className="size-4 text-primary" />;
    case "video":
      return <Video className="size-4 text-primary" />;
    case "image":
      return <ImageIcon className="size-4 text-primary" />;
    case "document":
      return <FileText className="size-4 text-primary" />;
    default:
      return <FileIcon className="size-4 text-primary" />;
  }
}
