import Link from "next/link";
import {
  CheckCheck,
  FolderOpen,
  Hourglass,
  ShieldAlert,
  Sparkles,
  User,
  UserX,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import type { ModerationQueueInput } from "@/lib/domain/schemas";
import type { UserRole } from "@/lib/domain/enums";

type AdminReportsQuickPresetsProps = {
  filters: ModerationQueueInput;
  role: UserRole;
};

/**
 * Quick presets as Button links (one control language, aria-current on
 * the active one). For a Moderator "সব নথি" must say assignment=all —
 * the bare URL defaults to mine, which made the label lie.
 */
export function AdminReportsQuickPresets({ filters, role }: AdminReportsQuickPresetsProps) {
  const defaultAssignment = role === "Moderator" ? "mine" : "all";
  const noStatus = filters.status.length === 0;
  const isDefaultAll =
    !filters.search &&
    !filters.flaggedOnly &&
    (!filters.view || filters.view === "all") &&
    filters.assignment === "all" &&
    noStatus &&
    filters.category.length === 0 &&
    filters.area.length === 0;

  const presets = [
    {
      label: "সব নথি",
      href: "/admin/reports?assignment=all",
      icon: FolderOpen,
      isActive: isDefaultAll || (role !== "Moderator" && !filters.assignment && !filters.view && noStatus && !filters.search && !filters.flaggedOnly),
    },
    {
      label: "আমার দায়িত্ব",
      href: "/admin/reports?assignment=mine",
      icon: User,
      isActive:
        filters.assignment === "mine" ||
        (!filters.assignment && defaultAssignment === "mine" && !filters.view && noStatus),
    },
    {
      label: "দায়িত্বহীন কিউ",
      href: "/admin/reports?assignment=unassigned",
      icon: UserX,
      isActive: filters.assignment === "unassigned",
    },
    {
      label: "গোপনীয়তা সতর্কতা (PII)",
      href: "/admin/reports?flaggedOnly=1",
      icon: ShieldAlert,
      isActive: Boolean(filters.flaggedOnly),
    },
    {
      label: "চলমান নথি",
      href: "/admin/reports?view=active",
      icon: Hourglass,
      // Explicit status overrides view server-side; don't light the preset.
      isActive: filters.view === "active" && noStatus,
    },
    {
      label: "সম্পন্ন ও প্রকাশিত",
      href: "/admin/reports?view=completed",
      icon: CheckCheck,
      isActive: filters.view === "completed" && noStatus,
    },
  ];

  return (
    <div className="flex flex-wrap items-center gap-2">
      <span className="flex shrink-0 items-center gap-1 text-xs font-bold text-muted-foreground">
        <Sparkles className="size-3.5 text-primary" />
        কুইক ফিল্টার:
      </span>
      {presets.map((preset) => {
        const Icon = preset.icon;
        return (
          <Button
            asChild
            key={preset.label}
            size="sm"
            variant={preset.isActive ? "default" : "outline"}
          >
            <Link aria-current={preset.isActive ? "page" : undefined} href={preset.href}>
              <Icon />
              {preset.label}
            </Link>
          </Button>
        );
      })}
    </div>
  );
}
