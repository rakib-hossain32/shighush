"use client";

import { useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { FileX } from "lucide-react";
import {
  AppealDetailSheet,
  AppealFilters,
  AppealStats,
  AppealsTable,
  type AppealCounts,
} from "@/components/admin/appeals";
import { Pagination } from "@/components/pagination";
import { getAppealDetailAction, updateAppealStatusAction } from "./actions";
import { toast } from "sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import type { Appeal, PaginationMeta } from "@/services";
import type { AppealDecisionStatus } from "./actions";

interface AppealManagementClientProps {
  appeals: Appeal[];
  meta: PaginationMeta;
  counts: AppealCounts;
  /** List failed to load — the page already shows the error panel. */
  loadError?: boolean;
}

export function AppealManagementClient({
  appeals,
  meta,
  counts,
  loadError = false,
}: AppealManagementClientProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [selectedAppeal, setSelectedAppeal] = useState<Appeal | null>(null);
  const [isSheetOpen, setIsSheetOpen] = useState(false);
  // True while the sheet shows list-row data because the fresh detail
  // fetch failed — staff must know it may be stale before deciding.
  const [detailStale, setDetailStale] = useState(false);
  const triggerRef = useRef<HTMLElement | null>(null);

  const handleViewDetails = (appeal: Appeal) => {
    triggerRef.current =
      document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null;
    setSelectedAppeal(appeal);
    setDetailStale(false);
    setIsSheetOpen(true);
    // Refresh from GET appeals/{id} so contactEmail/status are current.
    void getAppealDetailAction(appeal.id).then((result) => {
      if (result.success && result.data?.id === appeal.id) {
        setSelectedAppeal(result.data);
        setDetailStale(false);
      } else {
        setDetailStale(true);
        toast.warning(
          "সর্বশেষ বিবরণ লোড হয়নি — তালিকার তথ্য দেখানো হচ্ছে, সিদ্ধান্তের আগে যাচাই করুন।",
        );
      }
    });
  };

  const handleSheetOpenChange = (open: boolean) => {
    setIsSheetOpen(open);
    if (!open) {
      // The sheet is opened programmatically (no SheetTrigger), so
      // return focus to the row button ourselves.
      requestAnimationFrame(() => triggerRef.current?.focus());
    }
  };

  const handleStatusUpdate = async (
    appealId: string,
    status: AppealDecisionStatus,
    resolution?: string,
    reportAction?: "remove" | "redact_review" | "none",
  ) => {
    const result = await updateAppealStatusAction(
      appealId,
      status,
      resolution,
      reportAction,
    );
    if (result.success) {
      // Success: one toast, sheet closes. Failure: inline in the form.
      toast.success(result.message);
      router.refresh();
      return { ok: true };
    }
    return { ok: false, error: result.error };
  };

  const isEmpty = appeals.length === 0;

  return (
    <TooltipProvider>
      <>
        <AppealStats counts={counts} />
        <AppealFilters />

        {/* On load failure the page's error panel is the one message —
            never pair it with a "no appeals" empty state. */}
        {isEmpty && !loadError ? (
          <div className="border-2 border-border bg-card p-12 text-center">
            <div className="mx-auto grid size-16 place-items-center border-2 border-border bg-muted text-muted-foreground">
              <FileX className="size-8" />
            </div>
            <h3 className="mt-4 text-lg font-bold text-foreground">
              কোনো আপিল নেই
            </h3>
            <p className="mx-auto mt-2 max-w-md text-sm text-muted-foreground">
              প্রকাশিত নথি নিয়ে এখনো কোনো সংশোধনীর আবেদন আসেনি বা ফিল্টার
              অনুযায়ী কোনো ফলাফল নেই।
            </p>
          </div>
        ) : (
          !isEmpty && (
            <div className="space-y-4">
              <AppealsTable appeals={appeals} onReview={handleViewDetails} />
              {meta.totalPages > 1 && (
                <div className="border-t-2 border-border pt-6">
                  <Pagination
                    basePath="/admin/appeals"
                    meta={meta}
                    params={Object.fromEntries(searchParams.entries())}
                    showSinglePage={false}
                  />
                </div>
              )}
            </div>
          )
        )}

        <AppealDetailSheet
          appeal={selectedAppeal}
          detailStale={detailStale}
          open={isSheetOpen}
          onOpenChange={handleSheetOpenChange}
          onStatusUpdate={handleStatusUpdate}
        />
      </>
    </TooltipProvider>
  );
}
