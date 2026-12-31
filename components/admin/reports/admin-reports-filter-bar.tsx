"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertTriangle,
  ArrowUpDown,
  Check,
  FileText,
  Filter,
  RotateCcw,
  SlidersHorizontal,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { FilterSearch } from "@/components/admin/admin-controls";
import {
  AdminSectionTitle,
  CheckOption,
} from "@/components/admin/admin-primitives";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  REPORT_CATEGORIES,
  REPORT_CATEGORY_META,
  REPORT_SORTS,
  REPORT_SORT_META,
  QUEUE_REPORT_STATUSES,
  REPORT_STATUS_META,
  type ReportCategory,
  type ReportStatus,
  type UserRole,
} from "@/lib/domain/enums";
import { AREAS } from "@/lib/domain/geo";
import { formatBnNumber } from "@/lib/format";
import type { ModerationQueueInput } from "@/lib/domain/schemas";

type AdminReportsFilterBarProps = {
  filters: ModerationQueueInput;
  total: number;
  role: UserRole;
};

const VIEW_OPTIONS = [
  { value: "all", label: "সব নথি" },
  { value: "active", label: "চলমান কিউ" },
  { value: "completed", label: "সম্পন্ন / প্রকাশিত" },
] as const;

const ASSIGNMENT_OPTIONS = [
  { value: "all", label: "সব দায়িত্ব" },
  { value: "mine", label: "আমার দায়িত্ব" },
  { value: "unassigned", label: "দায়িত্বহীন কিউ" },
] as const;

export function AdminReportsFilterBar({ filters, total, role }: AdminReportsFilterBarProps) {
  const router = useRouter();
  const [open, setOpen] = useState(false);

  // Draft filter states for the dialog
  const [draftView, setDraftView] = useState<string>(filters.view ?? "all");
  const [draftAssignment, setDraftAssignment] = useState<string>(
    filters.assignment ?? (role === "Moderator" ? "mine" : "all")
  );
  const [draftStatus, setDraftStatus] = useState<string[]>(filters.status);
  const [draftCategory, setDraftCategory] = useState<string[]>(filters.category);
  const [draftArea, setDraftArea] = useState<string[]>(filters.area);
  const [draftFlaggedOnly, setDraftFlaggedOnly] = useState<boolean>(Boolean(filters.flaggedOnly));
  const [draftSort, setDraftSort] = useState<string>(filters.sort ?? "newest");

  const toggleArray = (current: string[], value: string, setter: (next: string[]) => void) => {
    setter(current.includes(value) ? current.filter((item) => item !== value) : [...current, value]);
  };

  const resetDraftToApplied = () => {
    setDraftView(filters.view ?? "all");
    setDraftAssignment(filters.assignment ?? (role === "Moderator" ? "mine" : "all"));
    setDraftStatus(filters.status);
    setDraftCategory(filters.category);
    setDraftArea(filters.area);
    setDraftFlaggedOnly(Boolean(filters.flaggedOnly));
    setDraftSort(filters.sort ?? "newest");
  };

  // Cancel (X / Escape / backdrop) must not apply: hidden inputs below carry
  // the applied props, and the draft is reset whenever the dialog closes.
  const handleOpenChange = (next: boolean) => {
    if (!next) resetDraftToApplied();
    setOpen(next);
  };

  const clearDraft = () => {
    setDraftView("all");
    setDraftAssignment(role === "Moderator" ? "mine" : "all");
    setDraftStatus([]);
    setDraftCategory([]);
    setDraftArea([]);
    setDraftFlaggedOnly(false);
  };

  const formId = "admin-reports-form";

  const submitFilters = () => {
    const form = document.getElementById(formId) as HTMLFormElement | null;
    const search = form
      ? String(new FormData(form).get("search") ?? "")
      : (filters.search ?? "");
    const params = new URLSearchParams();
    if (search) params.set("search", search);
    params.set("view", draftView);
    params.set("assignment", draftAssignment);
    draftStatus.forEach((value) => params.append("status", value));
    draftCategory.forEach((value) => params.append("category", value));
    draftArea.forEach((value) => params.append("area", value));
    if (draftFlaggedOnly) params.set("flaggedOnly", "1");
    params.set("sort", draftSort);
    setOpen(false);
    router.push(`/admin/reports?${params.toString()}`);
  };

  // Active filter items for display badges
  const activeLabels: Array<{ label: string; key: string }> = [];

  if (filters.view && filters.view !== "all" && filters.status.length === 0) {
    const vOpt = VIEW_OPTIONS.find((opt) => opt.value === filters.view);
    if (vOpt) activeLabels.push({ label: `ভিউ: ${vOpt.label}`, key: "view" });
  }

  const defaultAssignment = role === "Moderator" ? "mine" : "all";
  if (filters.assignment && filters.assignment !== defaultAssignment) {
    const aOpt = ASSIGNMENT_OPTIONS.find((opt) => opt.value === filters.assignment);
    if (aOpt) activeLabels.push({ label: `দায়িত্ব: ${aOpt.label}`, key: "assignment" });
  }

  filters.status.forEach((st) => {
    const meta = REPORT_STATUS_META[st as ReportStatus];
    if (meta) activeLabels.push({ label: `অবস্থা: ${meta.label}`, key: `status-${st}` });
  });

  filters.category.forEach((cat) => {
    const meta = REPORT_CATEGORY_META[cat as ReportCategory];
    if (meta) activeLabels.push({ label: `ধরন: ${meta.short}`, key: `category-${cat}` });
  });

  filters.area.forEach((ar) => {
    const areaItem = AREAS.find((item) => item.slug === ar);
    if (areaItem) activeLabels.push({ label: `এলাকা: ${areaItem.nameBn}`, key: `area-${ar}` });
  });

  if (filters.flaggedOnly) {
    activeLabels.push({ label: "গোপনীয়তা সতর্কতা (PII)", key: "flaggedOnly" });
  }

  const activeCount = activeLabels.length + (filters.search ? 1 : 0);
  const hasFilter = activeCount > 0 || Boolean(filters.search);

  return (
    <div className="space-y-3">
      {/* Main Toolbar */}
      <form
        action="/admin/reports"
        className="flex flex-col gap-3 border-2 border-foreground bg-card p-4 shadow-hard-sm lg:flex-row lg:items-center lg:justify-between"
        id={formId}
        method="GET"
      >
        {/* Hidden inputs to preserve filters when submitting search or sort */}
        <input name="view" type="hidden" value={filters.view ?? "all"} />
        <input name="assignment" type="hidden" value={filters.assignment ?? defaultAssignment} />
        {filters.status.map((s) => (
          <input key={`status-${s}`} name="status" type="hidden" value={s} />
        ))}
        {filters.category.map((c) => (
          <input key={`category-${c}`} name="category" type="hidden" value={c} />
        ))}
        {filters.area.map((a) => (
          <input key={`area-${a}`} name="area" type="hidden" value={a} />
        ))}
        {filters.flaggedOnly && <input name="flaggedOnly" type="hidden" value="1" />}
        <input name="sort" type="hidden" value={draftSort} />

        {/* Search Input Box */}
        <FilterSearch
          className="max-w-lg min-w-0"
          defaultValue={filters.search ?? undefined}
          label="নথি নম্বর, শিরোনাম, প্রতিষ্ঠান বা শাখা দিয়ে খুঁজুন"
          placeholder="নথি নম্বর, শিরোনাম, প্রতিষ্ঠান বা শাখা দিয়ে খুঁজুন..."
        />

        {/* Action Controls */}
        <div className="flex flex-wrap items-center justify-between gap-2.5 sm:justify-end">
          {/* Filter Modal Trigger Button */}
          <Button
            aria-expanded={open}
            aria-haspopup="dialog"
            onClick={() => setOpen(true)}
            type="button"
            variant="outline"
          >
            <Filter className="size-3.5 text-primary" />
            <span>ফিল্টার</span>
            {activeCount > 0 ? (
              <Badge className="tabular-nums">{formatBnNumber(activeCount)}</Badge>
            ) : null}
          </Button>

          {/* Results Count */}
          <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <FileText className="size-3.5 text-primary" />
            <span>
              মোট <strong className="text-foreground">{formatBnNumber(total)}</strong>টি নথি
            </span>
          </div>

          {/* Sort Dropdown (Shadcn Select) */}
          <Select
            value={draftSort}
            onValueChange={(val) => {
              const next = val ?? "newest";
              setDraftSort(next);
              window.requestAnimationFrame(() => {
                const form = document.getElementById(formId) as HTMLFormElement | null;
                const sortInput = form?.querySelector<HTMLInputElement>('input[name="sort"]');
                if (sortInput) sortInput.value = next;
                form?.requestSubmit();
              });
            }}
          >
            <SelectTrigger className="w-auto min-w-36">
              <ArrowUpDown className="size-3.5 shrink-0 text-muted-foreground" />
              <SelectValue placeholder="সাজানোর ক্রম">
                {REPORT_SORT_META[draftSort as keyof typeof REPORT_SORT_META]?.label}
              </SelectValue>
            </SelectTrigger>
            <SelectContent>
              {REPORT_SORTS.map((value) => (
                <SelectItem key={value} value={value}>
                  {REPORT_SORT_META[value].label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          {/* Submit Search Button */}
          <Button type="submit">
            খুঁজুন
          </Button>
        </div>
      </form>

      {/* Active Filter Chips & Clear Bar */}
      {hasFilter && (
        <div className="flex flex-wrap items-center gap-2 border-2 border-foreground bg-card px-3.5 py-2.5 text-xs shadow-hard-sm">
          <span className="text-xs font-bold text-muted-foreground">সক্রিয় ফিল্টার:</span>

          {activeLabels.map((item) => (
            <Badge key={item.key} variant="secondary">
              <span>{item.label}</span>
            </Badge>
          ))}

          {filters.search && (
            <Badge variant="outline">
              <span>সার্চ: &ldquo;{filters.search}&rdquo;</span>
            </Badge>
          )}

          <Button asChild className="ml-auto" size="sm" variant="ghost">
            <Link href="/admin/reports">
              <RotateCcw />
              সব রিসেট
            </Link>
          </Button>
        </div>
      )}

      {/* Structured Filter Dialog */}
      <Dialog onOpenChange={handleOpenChange} open={open}>
        <DialogContent className="max-h-[88vh] overflow-y-auto p-0 sm:max-w-2xl">
          <DialogHeader className="border-b-2 border-border bg-muted/40 px-5 py-5 text-left sm:px-6">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-primary">
              <SlidersHorizontal className="size-3.5" />
              <span>মডারেশন কিউ ফিল্টার</span>
            </div>
            <DialogTitle className="font-heading text-xl font-black text-foreground">
              নথি ফিল্টার ও সাজানো
            </DialogTitle>
            <DialogDescription className="text-xs text-muted-foreground">
              মডারেশন সহজ করতে প্রয়োজনীয় ভিউ, দায়িত্ব ও অন্যান্য শর্ত নির্বাচন করুন।
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-6 px-5 py-5 sm:px-6">
            {/* View Selection */}
            <section className="space-y-2">
              <AdminSectionTitle description="কিউয়ের বর্তমান পর্যায় অনুযায়ী বেছে নিন" title="ভিউ ও ওয়ার্কফ্লো" />
              <div className="grid grid-cols-3 gap-2">
                {VIEW_OPTIONS.map((opt) => (
                  <Button
                    aria-pressed={draftView === opt.value}
                    key={opt.value}
                    onClick={() => setDraftView(opt.value)}
                    size="sm"
                    type="button"
                    variant={draftView === opt.value ? "default" : "outline"}
                  >
                    {opt.label}
                  </Button>
                ))}
              </div>
            </section>

            {/* Assignment Selection */}
            <section className="space-y-2">
              <AdminSectionTitle description="কার দায়িত্বাধীন নথি দেখতে চান" title="দায়িত্ব বণ্টন" />
              <div className="grid grid-cols-3 gap-2">
                {ASSIGNMENT_OPTIONS.map((opt) => (
                  <Button
                    aria-pressed={draftAssignment === opt.value}
                    key={opt.value}
                    onClick={() => setDraftAssignment(opt.value)}
                    size="sm"
                    type="button"
                    variant={draftAssignment === opt.value ? "default" : "outline"}
                  >
                    {opt.label}
                  </Button>
                ))}
              </div>
            </section>

            {/* Privacy Alert (PII) Checkbox */}
            <section className="border-2 border-destructive/40 bg-destructive/5 p-3.5">
              <Label className="cursor-pointer justify-between gap-3 text-xs font-bold text-destructive">
                <span className="flex items-center gap-2">
                  <AlertTriangle className="size-4 shrink-0 text-destructive" />
                  <span>শুধুমাত্র ব্যক্তিগত তথ্যের ঝুঁকি (PII Findings) যুক্ত নথি</span>
                </span>
                <Checkbox
                  checked={draftFlaggedOnly}

                  onChange={(e) => setDraftFlaggedOnly(e.target.checked)}
                />
              </Label>
            </section>

            {/* Status Grid */}
            <section className="space-y-2">
              <AdminSectionTitle description="নির্দিষ্ট অবস্থা অনুযায়ী নির্বাচন করুন" title="নথির অবস্থা" />
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                {QUEUE_REPORT_STATUSES.map((st) => (
                  <CheckOption
                    checked={draftStatus.includes(st)}
                    key={st}
                    label={REPORT_STATUS_META[st].label}
                    onChange={() => toggleArray(draftStatus, st, setDraftStatus)}
                  />
                ))}
              </div>
            </section>

            {/* Category Grid */}
            <section className="space-y-2">
              <AdminSectionTitle description="অনিয়মের বিষয়বস্তু অনুযায়ী বেছে নিন" title="অভিযোগের ধরন" />
              <div className="grid grid-cols-2 gap-2">
                {REPORT_CATEGORIES.map((cat) => (
                  <CheckOption
                    checked={draftCategory.includes(cat)}
                    key={cat}
                    label={REPORT_CATEGORY_META[cat].label}
                    onChange={() => toggleArray(draftCategory, cat, setDraftCategory)}
                  />
                ))}
              </div>
            </section>

            {/* Area Grid */}
            <section className="space-y-2">
              <AdminSectionTitle description="পৌরসভা বা ইউনিয়ন পরিষদ নির্বাচন করুন" title="প্রশাসনিক এলাকা" />
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                {AREAS.map((ar) => (
                  <CheckOption
                    checked={draftArea.includes(ar.slug)}
                    key={ar.slug}
                    label={ar.nameBn}
                    onChange={() => toggleArray(draftArea, ar.slug, setDraftArea)}
                  />
                ))}
              </div>
            </section>
          </div>

          <DialogFooter className="flex-row items-center justify-between border-t-2 border-border bg-muted/40 px-5 py-4 sm:px-6">
            <Button
              onClick={clearDraft}
              type="button"
              variant="ghost"
            >
              <RotateCcw className="size-3.5" />
              <span>রিসেট</span>
            </Button>
            <span className="flex items-center gap-2">
              <Button onClick={() => handleOpenChange(false)} type="button" variant="outline">
                বাতিল
              </Button>
            <Button
              onClick={submitFilters}
              type="button"
            >
              <Check className="size-4" />
              <span>ফিল্টার প্রয়োগ করুন</span>
            </Button>
            </span>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
