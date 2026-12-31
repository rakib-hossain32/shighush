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
      className="flex flex-wrap items-center gap-2"
      aria-label="প্রতিষ্ঠানের ধরন ফিল্টার"
    >
      <span className="flex items-center gap-1.5 font-bold text-muted-foreground text-sm">
        <Sparkles aria-hidden="true" className="size-4 text-primary" />
        <span>ধরণ:</span>
      </span>

      {INSTITUTION_DIRECTORY_GROUPS.map(({ value, label, icon: Icon }) => {
        const active = (selected ?? "") === value;
        return (
          <Button
            asChild
            className="px-3.5"
            key={value || "all"}
            variant={active ? "default" : "outline"}
          >
            <Link
              aria-current={active ? "page" : undefined}
              href={groupHref(value, search, area)}
            >
              <Icon aria-hidden="true" />
              <span>{label}</span>
            </Link>
          </Button>
        );
      })}
    </div>
  );
}
