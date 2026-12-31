"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Filter, RotateCcw } from "lucide-react";
import { FilterSearch } from "@/components/admin/admin-controls";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { APPEAL_REASON_META, APPEAL_STATUS_META } from "@/lib/domain/enums";

const STATUS_LABELS = {
  all: "সব অবস্থা",
  received: APPEAL_STATUS_META.received.label,
  in_review: APPEAL_STATUS_META.in_review.label,
  upheld: APPEAL_STATUS_META.upheld.label,
  rejected: APPEAL_STATUS_META.rejected.label,
} as const;

const REASON_LABELS = {
  all: "সব কারণ",
  incorrect_info: APPEAL_REASON_META.incorrect_info.label,
  privacy_risk: APPEAL_REASON_META.privacy_risk.label,
  institution_response: APPEAL_REASON_META.institution_response.label,
  other: APPEAL_REASON_META.other.label,
} as const;

export function AppealFilters() {
  const router = useRouter();
  const searchParams = useSearchParams();
  // Invalid URL values fall back to "all" — never present a filter
  // the backend did not apply.
  const rawStatus = searchParams.get("status");
  const status = (
    rawStatus && rawStatus in STATUS_LABELS ? rawStatus : "all"
  ) as keyof typeof STATUS_LABELS;
  const rawReason = searchParams.get("reason");
  const reason = (
    rawReason && rawReason in REASON_LABELS ? rawReason : "all"
  ) as keyof typeof REASON_LABELS;
  const search = searchParams.get("search") || "";
  const update = (key: "status" | "reason", value: string | null) => {
    const params = new URLSearchParams(searchParams.toString());
    if (!value || value === "all") params.delete(key);
    else params.set(key, value);
    params.delete("page");
    router.push(
      params.size ? `/admin/appeals?${params.toString()}` : "/admin/appeals",
    );
  };
  const active = status !== "all" || reason !== "all" || Boolean(search);
  return (
    <div className="space-y-3">
      <form
        action="/admin/appeals"
        method="GET"
        className="flex flex-col gap-3 border-2 border-foreground bg-card p-4 shadow-hard-sm lg:flex-row lg:items-center"
      >
        {status !== "all" && (
          <input type="hidden" name="status" value={status} />
        )}
        {reason !== "all" && (
          <input type="hidden" name="reason" value={reason} />
        )}
        <FilterSearch
          key={search}
          className="min-w-0"
          defaultValue={search}
          label="Case ID বা আবেদনের বিবরণ দিয়ে খুঁজুন"
          placeholder="Case ID বা আবেদনের বিবরণ দিয়ে খুঁজুন..."
        />
        <div className="flex flex-wrap items-center gap-2">
          <Select
            value={status}
            onValueChange={(value) => update("status", value)}
          >
            <SelectTrigger aria-label="আপিলের অবস্থা দিয়ে ফিল্টার" className="min-w-40">
              <Filter className="size-3.5 text-muted-foreground" />
              <SelectValue>
                {STATUS_LABELS[status] || STATUS_LABELS.all}
              </SelectValue>
            </SelectTrigger>
            <SelectContent>
              {Object.entries(STATUS_LABELS).map(([value, label]) => (
                <SelectItem
                  key={value}
                  value={value}

                >
                  {label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select
            value={reason}
            onValueChange={(value) => update("reason", value)}
          >
            <SelectTrigger aria-label="আপিলের কারণ দিয়ে ফিল্টার" className="min-w-44">
              <SelectValue>
                {REASON_LABELS[reason] || REASON_LABELS.all}
              </SelectValue>
            </SelectTrigger>
            <SelectContent>
              {Object.entries(REASON_LABELS).map(([value, label]) => (
                <SelectItem
                  key={value}
                  value={value}

                >
                  {label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Button
            type="submit"

          >
            খুঁজুন
          </Button>
        </div>
      </form>
      {active && (
        <div className="flex items-center justify-between gap-3 border-2 border-foreground bg-card px-3.5 py-2.5 text-xs shadow-hard-sm">
          <span className="text-muted-foreground">
            ফিল্টার করা ফলাফল দেখানো হচ্ছে
          </span>
          <Button asChild size="sm" variant="ghost">
            <Link href="/admin/appeals">
              <RotateCcw /> সব রিসেট
            </Link>
          </Button>
        </div>
      )}
    </div>
  );
}
