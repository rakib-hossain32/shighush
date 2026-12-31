"use client";

import React, { useState, useMemo } from "react";
import Link from "next/link";
import {
  Search,
  RotateCcw,
  ArrowRight,
  FileText,
  CheckCircle2,
  ShieldAlert,
  ArrowUpRight,

} from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
  DialogClose,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
} from "@/components/ui/select";

import type { PublicReport } from "@/services/_shared/types";
import { formatCaseId, formatBnDate, toBnDigits } from "@/lib/format";
import { areaName } from "@/lib/domain/geo";
import { REPORT_CATEGORY_META } from "@/lib/domain/enums";

/* ------------------------------------------------------------------ */
/*  Display record type (mapped from PublicReport)                     */
/* ------------------------------------------------------------------ */
export interface DisplayRecord {
  id: string;
  slug: string;
  title: string;
  category: string;
  area: string;
  institution: string;
  description: string;
  date: string;
  status: "published" | "review";
  stage: number;
  verification: number;
  files: { name: string; kind: string }[];
}

export const CATEGORY_LABELS: Record<string, string> = {
  bribery: REPORT_CATEGORY_META.bribery.label,
  extortion: REPORT_CATEGORY_META.extortion.label,
  service_denial: REPORT_CATEGORY_META.service_denial.label,
  service: REPORT_CATEGORY_META.service_denial.label,
  harassment: REPORT_CATEGORY_META.harassment.label,
  abuse_of_power: REPORT_CATEGORY_META.abuse_of_power.label,
  abuse: REPORT_CATEGORY_META.abuse_of_power.label,
  procurement_irregularity: REPORT_CATEGORY_META.procurement_irregularity.label,
  fraud: REPORT_CATEGORY_META.fraud.label,
  other: REPORT_CATEGORY_META.other.label,
};

export const STATUS_LABELS: Record<string, string> = {
  published: "প্রকাশিত",
  review: "প্রক্রিয়াধীন",
};

/* ------------------------------------------------------------------ */
/*  Helper: map PublicReport → DisplayRecord                           */
/* ------------------------------------------------------------------ */
export function toDisplayRecord(r: PublicReport): DisplayRecord {
  return {
    id: formatCaseId(r.publicId),
    slug: r.slug || r.id,
    title: r.title || r.summary || "নাগরিক নথি",
    category: r.category || "other",
    area: r.location?.area ? areaName(r.location.area) : "শিবচর",
    institution: r.institution?.nameBn || "সংশ্লিষ্ট প্রতিষ্ঠান",
    description: r.summary || r.narrative || "",
    date: formatBnDate(r.publishedAt || r.updatedAt),
    status:
      r.status === "published" || r.status === "resolved"
        ? "published"
        : "review",
    stage: r.status === "published" || r.status === "resolved" ? 4 : 2,
    verification:
      r.verificationLevel === "official_record"
        ? 4
        : r.verificationLevel === "corroborated"
          ? 3
          : r.verificationLevel === "evidence_attached"
            ? 2
            : 1,
    files: (r.evidence || []).map((e) => ({
      name: e.title,
      kind: e.type,
    })),
  };
}

/* ------------------------------------------------------------------ */
/*  Subcomponent: Quick Category Filter Pills (Strictly)  */
/* ------------------------------------------------------------------ */
function QuickCategoryChips({
  selectedCategory,
  onSelect,
}: {
  selectedCategory: string;
  onSelect: (cat: string) => void;
}) {
  const quickCategories = [
    { key: "bribery", label: "ঘুষ / অতিরিক্ত অর্থ" },
    { key: "service_denial", label: "সেবা-বঞ্চনা" },
    { key: "abuse_of_power", label: "ক্ষমতার অপব্যবহার" },
    { key: "extortion", label: "চাঁদাবাজি" },
  ];

  return (
    <div className="space-y-1.5 pt-1">
      <span className="text-[13px] font-black uppercase tracking-wider text-muted-foreground block ">
        জনপ্রিয় অনুসন্ধান
      </span>
      <div className="flex flex-wrap gap-1.5">
        {quickCategories.map((item) => {
          const isSelected = selectedCategory === item.key;
          return (
            <Button
              key={item.key}
              type="button"
              size="xs"
              variant={isSelected ? "default" : "outline"}
              aria-pressed={isSelected}
              onClick={() => onSelect(isSelected ? "all" : item.key)}
            >
              {item.label}
            </Button>
          );
        })}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Subcomponent: Report Record Item Card (Matching ReportListCard)   */
/* ------------------------------------------------------------------ */
function ReportResultCard({
  record,
  onClick,
}: {
  record: DisplayRecord;
  onClick: () => void;
}) {
  return (
    <article
      onClick={onClick}
      className="group cursor-pointer border-2 border-foreground bg-card shadow-hard transition-all hover:-translate-y-0.5 hover:shadow-hard-lg"
    >
      {/* Top Banner Header */}
      <div className="flex items-center justify-between gap-1 flex-nowrap w-full overflow-hidden border-b-2 border-foreground bg-muted/40 px-2 py-1.5 sm:px-3 sm:py-2">
        <div className="flex items-center gap-1 sm:gap-1.5 shrink-0 min-w-0">
          <Badge
            variant="outline"
            className="shrink-0 px-1 py-0.5 tracking-wider shadow-hard-sm sm:px-1.5"
            lang="en"
          >
            <FileText className="size-3 shrink-0 text-primary" />
            <span>{record.id}</span>
          </Badge>
          <Badge
            variant="outline"
            className="shrink-0 bg-primary/10 px-1 py-0.5 sm:px-1.5"
          >
            <span className="max-w-[60px] truncate sm:max-w-none">{CATEGORY_LABELS[record.category] || record.category}</span>
          </Badge>
        </div>

        <div className="flex items-center gap-1 sm:gap-1.5 shrink-0 min-w-0">
          <Badge
            variant="outline"
            className="shrink-0 px-1 py-0.5 shadow-hard-sm sm:px-1.5"
          >
            {STATUS_LABELS[record.status]}
          </Badge>
          <span className="text-xs min-[360px]:text-xs sm:text-xs font-medium text-muted-foreground whitespace-nowrap shrink-0">
            {record.date}
          </span>
        </div>
      </div>

      {/* Card Content Body */}
      <div className="p-3.5 sm:p-4 space-y-2">
        <div className="font-heading text-sm sm:text-base font-black text-foreground group-hover:text-primary transition-colors leading-snug">
          {record.title}
        </div>
        <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground border-t border-border pt-2 font-medium">
          <span className="text-foreground font-semibold">
            {record.institution}
          </span>
          <span>·</span>
          <span>{record.area}</span>
          <Button
            type="button"
            variant="link"
            size="xs"
            className="ml-auto h-auto px-0 text-[13px]"
            onClick={(e) => {
              e.stopPropagation();
              onClick();
            }}
          >
            <span>বিস্তারিত দেখুন</span>
            <ArrowUpRight className="size-3" />
          </Button>
        </div>
      </div>
    </article>
  );
}

/* ------------------------------------------------------------------ */
/*  Props & Main Component                                             */
/* ------------------------------------------------------------------ */
interface SearchDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onRecordClick: (recordId: string, evidenceFocus?: boolean) => void;
  reports?: PublicReport[];
}

export function SearchDialog({
  open,
  onOpenChange,
  onRecordClick,
  reports = [],
}: SearchDialogProps) {
  const [query, setQuery] = useState("");
  // Only published reports are ever passed in, so there is no status
  // filter here — a "review" option could only ever return nothing.
  const [statusFilter] = useState<"all">("all");
  const [categoryFilter, setCategoryFilter] = useState("all");

  const selectedCategoryLabel =
    categoryFilter === "all"
      ? "সব ধরনের অভিযোগ"
      : CATEGORY_LABELS[categoryFilter] || "সব ধরনের অভিযোগ";

  const recordsList = useMemo(() => reports.map(toDisplayRecord), [reports]);

  // Is user actively searching or filtering?
  const isFiltering =
    query.trim().length > 0 ||
    statusFilter !== "all" ||
    categoryFilter !== "all";

  // Filter all reports matching criteria
  const allMatchedRecords = useMemo(() => {
    if (!isFiltering) {
      return recordsList;
    }

    return recordsList.filter((r) => {
      if (statusFilter !== "all" && r.status !== statusFilter) return false;
      if (categoryFilter !== "all" && r.category !== categoryFilter)
        return false;
      if (query.trim()) {
        const q = query.toLowerCase();
        return (
          r.id.toLowerCase().includes(q) ||
          r.slug.toLowerCase().includes(q) ||
          r.title.toLowerCase().includes(q) ||
          r.area.toLowerCase().includes(q) ||
          r.institution.toLowerCase().includes(q) ||
          r.description.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [recordsList, query, statusFilter, categoryFilter, isFiltering]);

  // REQUIREMENT: Maximum 3 reports ("sorbocho tin ti report thakbe")
  const displayedRecords = useMemo(() => {
    return allMatchedRecords.slice(0, 3);
  }, [allMatchedRecords]);

  const remainingCount = allMatchedRecords.length - displayedRecords.length;

  const handleResetFilters = () => {
    setQuery("");
    setCategoryFilter("all");
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="flex max-h-[88vh] flex-col overflow-hidden! p-0 sm:max-w-2xl">
        {/* Header with Neo-brutalist theme bar */}
        <DialogHeader className="shrink-0 border-b-2 border-foreground bg-muted/40 px-5 py-4 text-left sm:px-6">
          <div className="flex items-center gap-2 text-xs font-black uppercase tracking-wider text-primary font-mono">
            <Search className="size-3.5" />
            <span>SHIGHUSH / PUBLIC SEARCH</span>
          </div>
          <DialogTitle className="font-heading text-xl font-black text-foreground">
            সাম্প্রতিক রিপোর্ট খুঁজুন
          </DialogTitle>
          <DialogDescription className="text-xs text-muted-foreground font-medium">
            এখানে সাম্প্রতিক প্রকাশিত রিপোর্টের মধ্যে খোঁজা হয়। সব প্রকাশিত নথিতে খুঁজতে নিচের লিংকে সম্পূর্ণ তালিকায় যান।
          </DialogDescription>
        </DialogHeader>

        {/* Modal Body with Sleek Custom Scrollbar */}
        <div className="flex-1 overflow-y-auto overflow-x-hidden space-y-4 px-5 py-5 sm:px-6 custom-modal-scrollbar">
          {/* Search Input Bar with Icon (Strictly) */}
          <div className="relative">
            <Search className="absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground pointer-events-none" />
            <Input
              type="search"
              className="pl-10 pr-16 font-bold shadow-hard-sm placeholder:text-muted-foreground/70"
              placeholder="সাম্প্রতিক নথিতে খুঁজুন: বিষয়, প্রতিষ্ঠান বা এলাকা..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              autoComplete="off"
            />
            {query && (
              <Button
                type="button"
                variant="ghost"
                size="xs"
                className="absolute right-2 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                onClick={() => setQuery("")}
              >
                মুছুন
              </Button>
            )}
          </div>

          {/* Filter Bar with Buttons and Select (Strictly & Bengali Labels) */}
          <div className="flex flex-wrap items-center justify-between gap-2.5">
            {/* Select with Explicit Bengali label (NO ENGLISH) */}
            <Select
              value={categoryFilter}
              onValueChange={(val) => setCategoryFilter(val ?? "all")}
            >
              <SelectTrigger size="sm" className="w-40 text-xs font-bold shadow-hard-sm">
                <span className="truncate">{selectedCategoryLabel}</span>
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all" className="text-xs font-bold">
                  সব ধরনের অভিযোগ
                </SelectItem>
                {Object.entries(CATEGORY_LABELS).map(([val, label]) => (
                  <SelectItem key={val} value={val} className="text-xs font-bold">
                    {label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* If user is idle (not filtering), show quick chips */}
          {!isFiltering && (
            <QuickCategoryChips
              selectedCategory={categoryFilter}
              onSelect={(cat) => setCategoryFilter(cat)}
            />
          )}

          {/* Section Divider & Indicator */}
          <div className="flex items-center justify-between text-xs text-muted-foreground border-b border-border/80 pb-2">
            <div className="flex items-center gap-1.5 font-bold text-foreground">
              {isFiltering ? (
                <>
                  <FileText className="size-3.5 text-primary" />
                  <span>
                    ফলাফল: {toBnDigits(allMatchedRecords.length)}টি নথি পাওয়া
                    গেছে (সর্বোচ্চ ৩টি প্রদর্শিত)
                  </span>
                </>
              ) : (
                <>
                  <CheckCircle2 className="size-3.5 text-primary" />
                  <span>সাম্প্রতিক ৩টি নথি</span>
                </>
              )}
            </div>

            {isFiltering && (
              <Button
                variant="ghost"
                size="xs"
                className="text-muted-foreground hover:text-foreground"
                onClick={handleResetFilters}
              >
                <RotateCcw className="size-3" />
                <span>রিসেট</span>
              </Button>
            )}
          </div>

          {/* Results List: Maximum 3 items */}
          <div className="space-y-3">
            {displayedRecords.map((record) => (
              <ReportResultCard
                key={record.id}
                record={record}
                onClick={() => onRecordClick(record.slug || record.id)}
              />
            ))}

            {displayedRecords.length === 0 && (
              <div className="border-2 border-dashed border-foreground/40 bg-muted/20 py-8 px-4 text-center space-y-3">
                <ShieldAlert className="size-8 mx-auto text-muted-foreground/60" />
                <p className="font-heading font-black text-sm text-foreground">
                  কোনো নথি পাওয়া যায়নি
                </p>
                <p className="text-xs text-muted-foreground max-w-xs mx-auto">
                  সাম্প্রতিক রিপোর্টের মধ্যে কোনো রেকর্ড মেলেনি — পুরোনো নথি এখানে নাও থাকতে পারে। সব প্রকাশিত নথিতে খুঁজে দেখুন।
                </p>
                <div className="flex flex-wrap items-center justify-center gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={handleResetFilters}
                    className="mt-1"
                  >
                    সব ফিল্টার সরিয়ে দিন
                  </Button>
                  <Button asChild size="sm" className="mt-1">
                    <Link
                      href={
                        query.trim()
                          ? `/reports?search=${encodeURIComponent(query.trim())}`
                          : "/reports"
                      }
                      onClick={() => onOpenChange(false)}
                    >
                      সব প্রকাশিত নথিতে খুঁজুন
                    </Link>
                  </Button>
                </div>
              </div>
            )}

            {query.trim() && displayedRecords.length > 0 ? (
              <div className="pt-2 text-center">
                <Button asChild variant="link" size="sm" className="text-xs">
                  <Link
                    href={`/reports?search=${encodeURIComponent(query.trim())}`}
                    onClick={() => onOpenChange(false)}
                  >
                    সব প্রকাশিত নথিতে এই শব্দে খুঁজুন
                  </Link>
                </Button>
              </div>
            ) : null}

            {/* View More Link if more than 3 records exist */}
            {remainingCount > 0 && (
              <div className="pt-2 text-center">
                <Button asChild variant="outline" size="sm" className="text-xs">
                  <Link
                    href={
                      query.trim()
                        ? `/reports?search=${encodeURIComponent(query.trim())}`
                        : "/reports"
                    }
                    onClick={() => onOpenChange(false)}
                  >
                    <span>
                      আরও {toBnDigits(remainingCount)}টি নথি দেখতে সম্পূর্ণ পাতায়
                      যান
                    </span>
                    <ArrowRight className="size-3.5 text-primary" />
                  </Link>
                </Button>
              </div>
            )}
          </div>
        </div>

        {/* Footer with website disclaimer & close button (Strictly) */}
        <DialogFooter className="flex flex-row items-center justify-between border-t-2 border-foreground bg-muted/40 px-5 py-3.5 sm:px-6">
          <p className="text-[13px] font-medium leading-tight text-muted-foreground">
            নাগরিক স্বার্থে দায়িত্বশীলভাবে পর্যালোচিত নথি।
          </p>

          <DialogClose
            render={
              <Button type="button" variant="outline" size="sm" />
            }
          >
            বন্ধ করুন
          </DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
