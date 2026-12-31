import Link from "next/link";
import {
  Building2,
  GraduationCap,
  Hospital,
  Landmark,
  LayoutGrid,
  Shapes,
  Sparkles,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export const INSTITUTION_DIRECTORY_GROUPS = [
  { value: "", label: "সব ধরন", icon: LayoutGrid },
  { value: "union_parishad", label: "ইউনিয়ন পরিষদ", icon: Landmark },
  { value: "government_office", label: "সরকারি দপ্তর", icon: Building2 },
  { value: "healthcare", label: "স্বাস্থ্যসেবা", icon: Hospital },
  { value: "education", label: "শিক্ষা প্রতিষ্ঠান", icon: GraduationCap },
  { value: "other", label: "অন্যান্য", icon: Shapes },
] as const;

function groupHref(value: string, search?: string, area?: string) {
  const params = new URLSearchParams();
  if (value) params.set("group", value);
  if (search) params.set("search", search);
  if (area) params.set("area", area);
  const query = params.toString();
  return query ? `/institutions?${query}` : "/institutions";
}

export function InstitutionDirectoryGroups({
  selected,
  search,
  area,
}: {
  selected?: string;
  search?: string;
  area?: string;
}) {
  return (
    <div
      className="flex items-center gap-1.5 overflow-x-auto pb-1 text-xs scrollbar-none whitespace-nowrap"
      aria-label="প্রতিষ্ঠানের ধরন ফিল্টার"
    >
      <span className="shrink-0 flex items-center gap-1 font-bold text-muted-foreground mr-1 text-[13px] sm:text-xs">
        <Sparkles className="size-3.5 text-primary" />
        <span>ধরণ:</span>
      </span>

      {INSTITUTION_DIRECTORY_GROUPS.map(({ value, label, icon: Icon }) => {
        const active = (selected ?? "") === value;
        return (
          <Button
            asChild
            key={value || "all"}
            variant="outline"
            size="sm"
            className={cn(
              "h-7 sm:h-8 shrink-0 border-2 px-2.5 sm:px-3 py-1 text-[13px] sm:text-xs font-bold transition-all cursor-pointer",
              active
                ? "border-foreground bg-primary text-primary-foreground shadow-hard-sm sm:shadow-hard-sm hover:bg-primary/90 hover:text-primary-foreground"
                : "border-border bg-card text-muted-foreground hover:border-foreground hover:text-foreground hover:shadow-hard-sm"
            )}
          >
            <Link
              href={groupHref(value, search, area)}
              aria-current={active ? "page" : undefined}
              className="inline-flex items-center gap-1 sm:gap-1.5"
            >
              <Icon className="size-3 sm:size-3.5 shrink-0" />
              <span>{label}</span>
            </Link>
          </Button>
        );
      })}
    </div>
  );
}
