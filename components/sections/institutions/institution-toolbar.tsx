"use client";

import { MapPin, RotateCcw, Search, X } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { AREAS } from "@/lib/domain/geo";

export function InstitutionToolbar({
  search,
  area,
  group,
}: {
  search?: string;
  area?: readonly string[];
  group?: string;
}) {
  const router = useRouter();
  const selectedArea = area?.[0] ?? "";
  const [query, setQuery] = useState(search ?? "");

  function setArea(value: string | null) {
    if (!value) return;
    const params = new URLSearchParams(window.location.search);
    if (value === "all") params.delete("area");
    else params.set("area", value);
    params.delete("page");
    router.push(`/institutions${params.size ? `?${params}` : ""}`);
  }

  function handleSearchSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const params = new URLSearchParams(window.location.search);
    if (query.trim()) {
      params.set("search", query.trim());
    } else {
      params.delete("search");
    }
    params.delete("page");
    router.push(`/institutions${params.size ? `?${params}` : ""}`);
  }

  const hasFilter = Boolean(search || selectedArea || group);

  return (
    <form
      onSubmit={handleSearchSubmit}
      className="flex flex-col gap-2 sm:flex-row sm:items-center"
      role="search"
      aria-label="প্রতিষ্ঠান অনুসন্ধান ও ফিল্টার"
    >
      {group && <input type="hidden" name="group" value={group} />}

      {/* Search Input with inline submit & clear */}
      <div className="relative flex-1">
        <Search className="pointer-events-none absolute left-3 top-1/2 size-3.5 -translate-y-1/2 text-muted-foreground" />
        <Input
          type="search"
          name="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="প্রতিষ্ঠানের নাম বা কিওয়ার্ড খুঁজুন..."
          className="h-9 sm:h-10 rounded-none border-2 border-foreground bg-background pl-8.5 pr-20 text-xs sm:text-sm font-medium shadow-[1.5px_1.5px_0_var(--foreground)] sm:shadow-[2px_2px_0_var(--foreground)] placeholder:text-muted-foreground focus-visible:ring-0 focus-visible:border-primary"
        />

        <div className="absolute right-1 top-1/2 -translate-y-1/2 flex items-center gap-1">
          {query && (
            <button
              type="button"
              onClick={() => setQuery("")}
              className="p-1 text-muted-foreground hover:text-foreground cursor-pointer"
              aria-label="টেক্সট মুছুন"
            >
              <X className="size-3" />
            </button>
          )}
          <Button
            type="submit"
            size="sm"
            className="h-7 px-2.5 rounded-none border border-foreground bg-primary text-[11px] font-bold text-foreground shadow-[1px_1px_0_var(--foreground)] hover:translate-x-0.5 hover:translate-y-0.5 hover:shadow-none cursor-pointer"
          >
            খুঁজুন
          </Button>
        </div>
      </div>

      {/* Area Selector + Reset button row */}
      <div className="flex items-center gap-2 sm:w-auto">
        <div className="flex-1 sm:w-[180px] md:w-[210px]">
          <Select value={selectedArea || "all"} onValueChange={setArea}>
            <SelectTrigger className="h-10! w-full rounded-none border-2 border-foreground bg-background px-2.5 text-xs font-bold shadow-[1.5px_1.5px_0_var(--foreground)] sm:shadow-[2px_2px_0_var(--foreground)] focus:ring-0 cursor-pointer">
              <div className="flex items-center gap-1.5 truncate">
                <MapPin className="size-3 shrink-0 text-primary" />
                <SelectValue>
                  {selectedArea
                    ? AREAS.find((item) => item.slug === selectedArea)?.nameBn
                    : "সব এলাকা"}
                </SelectValue>
              </div>
            </SelectTrigger>
            <SelectContent className="rounded-none border-2 border-foreground bg-background shadow-[4px_4px_0_var(--foreground)]">
              <SelectItem value="all" className="font-bold text-xs">
                সব এলাকা (শিবচর)
              </SelectItem>
              {AREAS.map((item) => (
                <SelectItem key={item.slug} value={item.slug} className="text-xs">
                  {item.nameBn}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {hasFilter && (
          <Button
            asChild
            variant="outline"
            size="sm"
            className="h-9 sm:h-10 px-2.5 shrink-0 rounded-none border-2 border-border bg-background hover:border-foreground hover:text-foreground text-xs font-bold shadow-[1.5px_1.5px_0_var(--foreground)] sm:shadow-[2px_2px_0_var(--foreground)] transition-all cursor-pointer"
          >
            <Link href="/institutions" aria-label="সব ফিল্টার রিসেট করুন">
              <RotateCcw className="size-3 text-primary" />
              <span className="hidden xs:inline ml-1">রিসেট</span>
            </Link>
          </Button>
        )}
      </div>
    </form>
  );
}
