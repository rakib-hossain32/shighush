"use client";

import { ArrowRight, Mail, MailWarning, ShieldAlert } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableHeader, TableRow } from "@/components/ui/table";
import {
  AdminTableCell,
  AdminTableHead,
} from "@/components/admin/admin-primitives";
import { MetaBadge } from "@/components/ui/status-badge";
import { APPEAL_REASON_META, APPEAL_STATUS_META } from "@/lib/domain/enums";
import { formatBnRelative } from "@/lib/format";
import type { Appeal } from "@/services";
import { appealAgeDays, isAppealPending } from "./appeal-utils";
import { formatBnNumber } from "@/lib/format";

export function AppealsTable({ appeals, onReview }: { appeals: Appeal[]; onReview: (appeal: Appeal) => void }) {
  return <>
    <div className="space-y-3 md:hidden">
      {appeals.map((appeal) => <article key={appeal.id} className="border-2 border-border bg-card p-4 shadow-hard-sm">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border pb-2">
          <span className="font-mono text-xs font-bold text-primary">{appeal.caseId}</span>
          <MetaBadge meta={APPEAL_STATUS_META[appeal.status]} short size="sm" />
        </div>
        <h3 className="mt-3 break-words font-heading text-sm font-bold">{appeal.reportTitle || "রিপোর্টের শিরোনাম পাওয়া যায়নি"}</h3>
        <p className="mt-1 text-xs text-muted-foreground">{appeal.institutionName || "প্রতিষ্ঠান উল্লেখ নেই"}</p>
        <div className="mt-3 flex flex-wrap items-center gap-2"><MetaBadge meta={APPEAL_REASON_META[appeal.reason]} short size="sm" />{appeal.reason === "privacy_risk" && isAppealPending(appeal) && <span className="inline-flex items-center gap-1 border border-destructive bg-destructive/10 px-1.5 py-0.5 text-xs font-bold text-destructive"><ShieldAlert className="size-3" /> জরুরি</span>}</div>
        <p className="mt-3 line-clamp-2 break-all text-xs leading-6 text-foreground">{appeal.detail}</p>
        <div className="mt-3 flex items-center justify-between gap-3 border-t border-border pt-3">
          <span className="flex items-center gap-1.5 text-[13px] text-muted-foreground">{appeal.contactEmail ? <Mail className="size-3.5" /> : <MailWarning className="size-3.5 text-warning" />}{formatBnRelative(appeal.receivedAt)}</span>
          <Button onClick={() => onReview(appeal)} size="sm">পর্যালোচনা <ArrowRight /></Button>
        </div>
      </article>)}
    </div>

    <div className="hidden overflow-x-auto border-2 border-border bg-card shadow-hard md:block">
      <Table>
        <TableHeader><TableRow className="border-b-2 border-border bg-muted/40 hover:bg-muted/40">
          <AdminTableHead className="pl-4">রিপোর্ট ও প্রতিষ্ঠান</AdminTableHead>
          <AdminTableHead>আপিলের কারণ</AdminTableHead>
          <AdminTableHead>আবেদনের সারাংশ</AdminTableHead>
          <AdminTableHead>যোগাযোগ</AdminTableHead>
          <AdminTableHead align="right">জমা</AdminTableHead>
          <AdminTableHead align="right">অবস্থা</AdminTableHead>
          <AdminTableHead align="right" className="pr-4">একশন</AdminTableHead>
        </TableRow></TableHeader>
        <TableBody>{appeals.map((appeal) => {
          const urgent = appeal.reason === "privacy_risk" && isAppealPending(appeal);
          return <TableRow key={appeal.id} className={urgent ? "bg-destructive/[0.035] hover:bg-destructive/[0.07]" : "hover:bg-primary/5"}>
            <AdminTableCell className="max-w-72 pl-4"><p className="break-all font-mono text-[13px] font-bold text-primary">{appeal.caseId}</p><p className="mt-1 break-words font-heading text-sm font-bold">{appeal.reportTitle || "শিরোনাম পাওয়া যায়নি"}</p><p className="mt-0.5 truncate text-xs text-muted-foreground">{appeal.institutionName || "প্রতিষ্ঠান উল্লেখ নেই"}</p></AdminTableCell>
            <AdminTableCell><div className="flex items-center gap-1.5"><MetaBadge meta={APPEAL_REASON_META[appeal.reason]} short size="sm" />{urgent && <ShieldAlert className="size-4 shrink-0 text-destructive" aria-label="জরুরি গোপনীয়তা ঝুঁকি" />}</div></AdminTableCell>
            <AdminTableCell className="max-w-96"><p className="line-clamp-2 break-all text-xs leading-5">{appeal.detail}</p></AdminTableCell>
            <AdminTableCell><span className={appeal.contactEmail ? "inline-flex items-center gap-1.5 text-xs" : "inline-flex items-center gap-1.5 text-xs text-warning dark:text-warning"}>{appeal.contactEmail ? <Mail className="size-3.5" /> : <MailWarning className="size-3.5" />}{appeal.contactEmail ? "ইমেইল আছে" : "ইমেইল নেই"}</span></AdminTableCell>
            <AdminTableCell align="right" className="text-xs text-muted-foreground">{formatBnRelative(appeal.receivedAt)}{isAppealPending(appeal) && (appealAgeDays(appeal) ?? 0) >= 2 && <span className="mt-1 block font-bold text-destructive">{formatBnNumber(appealAgeDays(appeal) ?? 0)} দিন অপেক্ষমাণ</span>}</AdminTableCell>
            <AdminTableCell align="right"><MetaBadge meta={APPEAL_STATUS_META[appeal.status]} short size="sm" /></AdminTableCell>
            <AdminTableCell align="right" className="pr-4"><Button onClick={() => onReview(appeal)} size="sm" variant="outline">পর্যালোচনা <ArrowRight /></Button></AdminTableCell>
          </TableRow>;
        })}</TableBody>
      </Table>
    </div>
  </>;
}
