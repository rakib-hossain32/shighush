"use client";

import { MapPin, RotateCcw, Search, X } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { AREAS } from "@/lib/domain/geo";
import { SearchInput } from "@/components/sections/shared/section-primitives";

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
      aria-label="প্রতিষ্ঠান অনুসন্ধান ও ফিল্টার"
      className="flex flex-col gap-2.5 lg:flex-row lg:items-center"
      onSubmit={handleSearchSubmit}
      role="search"
    >
      {/* Legitimate hidden field: preserves the directory group on submit */}
      {group && <input name="group" type="hidden" value={group} />}

      {/* Search input with inline submit & clear — default Input height,
          matching the area Select and reset Button beside it. */}
      <div className="relative flex-1">
        <Search
          aria-hidden="true"
          className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
        />
        <SearchInput
          aria-label="প্রতিষ্ঠান খুঁজুন"
          className={query ? "pl-9 pr-40" : "pl-9 pr-28"}
          name="search"
          onChange={(e) => setQuery(e.target.value)}
          placeholder="প্রতিষ্ঠানের নাম বা কিওয়ার্ড খুঁজুন..."
          type="search"
          value={query}
        />
        <div className="absolute right-1 top-1/2 flex -translate-y-1/2 items-center gap-1">
          {query && (
            <Button
              aria-label="টেক্সট মুছুন"
              onClick={() => setQuery("")}
              className="size-10"
              size="icon-sm"
              type="button"
              variant="ghost"
            >
              <X aria-hidden="true" />
            </Button>
          )}
          <Button className="h-10 px-3.5" size="sm" type="submit">
            খুঁজুন
          </Button>
        </div>
      </div>

      {/* Area selector + reset */}
      <div className="flex items-center gap-2 lg:w-auto">
        <div className="min-w-0 flex-1 lg:w-[230px] lg:flex-none">
          <Select onValueChange={setArea} value={selectedArea || "all"}>
            <SelectTrigger
              aria-label="এলাকা নির্বাচন করুন"
              className="w-full"
            >
              <span className="flex items-center gap-1.5 truncate">
                <MapPin
                  aria-hidden="true"
                  className="size-4 shrink-0 text-primary"
                />
                <SelectValue>
                  {selectedArea
                    ? AREAS.find((item) => item.slug === selectedArea)?.nameBn
                    : "সব এলাকা"}
                </SelectValue>
              </span>
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">সব এলাকা (শিবচর)</SelectItem>
              {AREAS.map((item) => (
                <SelectItem key={item.slug} value={item.slug}>
                  {item.nameBn}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {hasFilter && (
          <Button asChild className="shrink-0" variant="outline">
            <Link aria-label="সব ফিল্টার রিসেট করুন" href="/institutions">
              <RotateCcw aria-hidden="true" className="text-primary" />
              <span className="hidden min-[420px]:inline">রিসেট</span>
            </Link>
          </Button>
        )}
      </div>
    </form>
  );
}
