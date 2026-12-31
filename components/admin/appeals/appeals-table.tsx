"use client";

import { ArrowRight, Mail, MailWarning, ShieldAlert } from "lucide-react";

import {
  AdminTableCell,
  AdminTableHead,
  AgeChip,
  CaseIdBadge,
} from "@/components/admin/admin-primitives";
import {
  AdminMobileCard,
  raiseInteractiveClass,
  stretchedLinkClass,
} from "@/components/admin/data-table";
import { Button } from "@/components/ui/button";
import { MetaBadge, StatusBadge } from "@/components/ui/status-badge";
import { Table, TableBody, TableHeader, TableRow } from "@/components/ui/table";
import { APPEAL_REASON_META, APPEAL_STATUS_META } from "@/lib/domain/enums";
import { formatBnRelative } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { Appeal } from "@/services";
import { isAppealPending } from "./appeal-utils";

/**
 * Title as a stretched button: the whole row/card opens the review sheet
 * (same overlay as the shared stretched link, but an action, not a URL).
 * The explicit পর্যালোচনা button stays raised above it.
 */
function AppealTitleButton({
  appeal,
  onReview,
  className,
}: {
  appeal: Appeal;
  onReview: (appeal: Appeal) => void;
  className?: string;
}) {
  return (
    <Button
      className={cn(
        "h-auto justify-start p-0 text-left font-heading text-sm font-bold text-foreground whitespace-normal hover:text-primary hover:underline",
        stretchedLinkClass,
        className,
      )}
      onClick={() => onReview(appeal)}
      type="button"
      variant="link"
    >
      {appeal.reportTitle || "শিরোনাম পাওয়া যায়নি"}
    </Button>
  );
}

function UrgentBadge() {
  return (
    <StatusBadge icon={<ShieldAlert />} size="sm" tone="danger">
      জরুরি
    </StatusBadge>
  );
}

export function AppealsTable({
  appeals,
  onReview,
}: {
  appeals: Appeal[];
  onReview: (appeal: Appeal) => void;
}) {
  return (
    <>
      <div className="space-y-3 md:hidden">
        {appeals.map((appeal) => {
          const urgent = appeal.reason === "privacy_risk" && isAppealPending(appeal);
          return (
            <AdminMobileCard key={appeal.id}>
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border pb-2">
                <CaseIdBadge>{appeal.caseId}</CaseIdBadge>
                <MetaBadge meta={APPEAL_STATUS_META[appeal.status]} short size="sm" />
              </div>
              <h3 className="mt-3">
                <AppealTitleButton appeal={appeal} onReview={onReview} />
              </h3>
              <p className="mt-1 text-xs text-muted-foreground">
                {appeal.institutionName || "প্রতিষ্ঠান উল্লেখ নেই"}
              </p>
              <div className="mt-3 flex flex-wrap items-center gap-2">
                <MetaBadge meta={APPEAL_REASON_META[appeal.reason]} short size="sm" />
                {urgent && <UrgentBadge />}
                <AgeChip
                  active={isAppealPending(appeal)}
                  dangerAfterHours={48}
                  since={appeal.receivedAt}
                  warnAfterHours={24}
                />
              </div>
              <p className="mt-3 line-clamp-2 break-all text-xs leading-6">{appeal.detail}</p>
              <div className="mt-3 flex items-center justify-between gap-3 border-t border-border pt-3">
                <span className="flex items-center gap-1.5 text-xs text-muted-foreground">
                  {appeal.contactEmail ? (
                    <Mail className="size-3.5" />
                  ) : (
                    <MailWarning className="size-3.5 text-destructive" />
                  )}
                  {appeal.contactEmail ? "ইমেইল আছে" : "ইমেইল নেই"} ·{" "}
                  {formatBnRelative(appeal.receivedAt)}
                </span>
                <span className={raiseInteractiveClass}>
                  <Button onClick={() => onReview(appeal)} size="sm" type="button">
                    পর্যালোচনা <ArrowRight />
                  </Button>
                </span>
              </div>
            </AdminMobileCard>
          );
        })}
      </div>

      <div className="hidden overflow-x-auto border-2 border-foreground bg-card shadow-hard-sm md:block">
        <Table>
          <TableHeader>
            <TableRow className="border-b-2 border-foreground bg-muted/40 hover:bg-muted/40">
              <AdminTableHead className="pl-4">রিপোর্ট ও প্রতিষ্ঠান</AdminTableHead>
              <AdminTableHead>আপিলের কারণ</AdminTableHead>
              <AdminTableHead>আবেদনের সারাংশ</AdminTableHead>
              <AdminTableHead>যোগাযোগ</AdminTableHead>
              <AdminTableHead align="right">জমা ও বয়স</AdminTableHead>
              <AdminTableHead align="right">অবস্থা</AdminTableHead>
              <AdminTableHead align="right" className="pr-4">
                একশন
              </AdminTableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {appeals.map((appeal) => {
              const urgent = appeal.reason === "privacy_risk" && isAppealPending(appeal);
              return (
                <TableRow
                  className={cn(
                    "group relative transition-colors hover:bg-primary/5 focus-within:bg-primary/5",
                    urgent && "bg-destructive/5 hover:bg-destructive/10",
                  )}
                  key={appeal.id}
                >
                  <AdminTableCell className="max-w-72 pl-4">
                    <CaseIdBadge>{appeal.caseId}</CaseIdBadge>
                    <div className="mt-1">
                      <AppealTitleButton appeal={appeal} onReview={onReview} />
                    </div>
                    <p className="mt-0.5 truncate text-xs text-muted-foreground">
                      {appeal.institutionName || "প্রতিষ্ঠান উল্লেখ নেই"}
                    </p>
                  </AdminTableCell>
                  <AdminTableCell>
                    <div className="flex flex-wrap items-center gap-1.5">
                      <MetaBadge meta={APPEAL_REASON_META[appeal.reason]} short size="sm" />
                      {urgent && <UrgentBadge />}
                    </div>
                  </AdminTableCell>
                  <AdminTableCell className="max-w-96">
                    <p className="line-clamp-2 break-all text-xs leading-5">{appeal.detail}</p>
                  </AdminTableCell>
                  <AdminTableCell>
                    <span
                      className={cn(
                        "inline-flex items-center gap-1.5 text-xs",
                        !appeal.contactEmail && "text-destructive",
                      )}
                    >
                      {appeal.contactEmail ? (
                        <Mail className="size-3.5" />
                      ) : (
                        <MailWarning className="size-3.5" />
                      )}
                      {appeal.contactEmail ? "ইমেইল আছে" : "ইমেইল নেই"}
                    </span>
                  </AdminTableCell>
                  <AdminTableCell align="right">
                    <span className="flex flex-col items-end gap-1">
                      <span className="text-xs text-muted-foreground">
                        {formatBnRelative(appeal.receivedAt)}
                      </span>
                      <AgeChip
                        active={isAppealPending(appeal)}
                        dangerAfterHours={48}
                        since={appeal.receivedAt}
                        warnAfterHours={24}
                      />
                    </span>
                  </AdminTableCell>
                  <AdminTableCell align="right">
                    <MetaBadge meta={APPEAL_STATUS_META[appeal.status]} short size="sm" />
                  </AdminTableCell>
                  <AdminTableCell align="right" className="pr-4">
                    <span className={raiseInteractiveClass}>
                      <Button
                        onClick={() => onReview(appeal)}
                        size="sm"
                        type="button"
                        variant="outline"
                      >
                        পর্যালোচনা <ArrowRight />
                      </Button>
                    </span>
                  </AdminTableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </div>
    </>
  );
}
