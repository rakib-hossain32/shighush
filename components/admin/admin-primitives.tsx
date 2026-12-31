import type { ComponentType, ReactNode } from "react";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, Banknote } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { StatusBadge } from "@/components/ui/status-badge";
import { TableCell, TableHead } from "@/components/ui/table";
import { formatBnCurrency, formatBnNumber, toBnDigits } from "@/lib/format";
import { cn } from "@/lib/utils";

/**
 * The one visual language for admin panels, rows and chips.
 *
 * Overview, reports and detail screens used to re-declare the same panel
 * shell, header row, footnote, ranked row and count chip in every file.
 * They now compose these primitives; the shadcn Card / Badge / StatusBadge /
 * Progress underneath carry border, shadow and type, so no call site
 * re-styles a primitive.
 */

const PANEL_ICON_TONE = {
  primary: "bg-primary/20 text-primary",
  accent: "bg-accent/20 text-accent-foreground",
  destructive: "bg-destructive/15 text-destructive",
  muted: "bg-muted text-foreground",
} as const;

export type PanelIconTone = keyof typeof PANEL_ICON_TONE;

/** Bordered dashboard panel: icon + title header, body, footnote strip. */
export function AdminPanel({
  icon: Icon,
  iconTone = "muted",
  title,
  action,
  footnote,
  children,
}: {
  icon: ComponentType<{ className?: string }>;
  iconTone?: PanelIconTone;
  title: string;
  /** Header-right slot: a PanelActionLink or a muted note. */
  action?: ReactNode;
  footnote: ReactNode;
  children: ReactNode;
}) {
  return (
    <Card className="justify-between gap-0 p-5 shadow-hard">
      <div>
        <div className="mb-4 flex items-center justify-between border-b border-border pb-3">
          <div className="flex items-center gap-2">
            <span
              className={cn(
                "grid size-7 place-items-center border border-foreground",
                PANEL_ICON_TONE[iconTone],
              )}
            >
              <Icon className="size-3.5" />
            </span>
            <h3 className="font-heading text-sm font-bold text-foreground">
              {title}
            </h3>
          </div>
          {action}
        </div>
        {children}
      </div>
      <p className="mt-4 border-t border-border pt-3 text-[13px] text-muted-foreground">
        {footnote}
      </p>
    </Card>
  );
}

/** Header-right "see all" link, identical on every panel. */
export function PanelActionLink({
  href,
  tone = "muted",
  children,
}: {
  href: string;
  tone?: "muted" | "primary";
  children: ReactNode;
}) {
  const Arrow = tone === "primary" ? ArrowRight : ArrowUpRight;
  return (
    <Link
      className={cn(
        "inline-flex items-center gap-1 text-xs font-bold",
        tone === "primary"
          ? "text-primary hover:underline"
          : "text-muted-foreground hover:text-foreground",
      )}
      href={href}
    >
      {children} <Arrow className="size-3" />
    </Link>
  );
}

/** Centred empty-state line inside a panel or list. */
export function AdminEmpty({ children }: { children: ReactNode }) {
  return (
    <p className="py-6 text-center text-xs text-muted-foreground">{children}</p>
  );
}

/**
 * One ranked / roster / audit row: optional rank-or-initial box, title with
 * optional meta chip and subtitle, right-hand slot for chips or timestamps.
 */
export function AdminListRow({
  marker,
  markerSize = "sm",
  title,
  meta,
  subtitle,
  align = "center",
  children,
}: {
  /** Rank number or initial shown in the bordered box; omit for plain rows. */
  marker?: ReactNode;
  markerSize?: "sm" | "md";
  title: ReactNode;
  meta?: ReactNode;
  subtitle?: ReactNode;
  align?: "center" | "start";
  children?: ReactNode;
}) {
  return (
    <div
      className={cn(
        "flex justify-between gap-3 border border-border bg-background p-3 transition-colors hover:border-foreground",
        align === "center" ? "items-center" : "items-start",
      )}
    >
      <div className="flex min-w-0 items-center gap-2.5">
        {marker !== undefined && (
          <span
            className={cn(
              "grid shrink-0 place-items-center border border-foreground bg-muted font-heading text-xs font-bold text-foreground",
              markerSize === "md" ? "size-8" : "size-7",
            )}
          >
            {marker}
          </span>
        )}
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="truncate font-heading text-xs font-bold text-foreground">
              {title}
            </span>
            {meta}
          </div>
          {subtitle && (
            <p className="text-[13px] text-muted-foreground">
              {subtitle}
            </p>
          )}
        </div>
      </div>
      {children && (
        <div className="flex shrink-0 items-center gap-2">{children}</div>
      )}
    </div>
  );
}

/** Small muted meta tag (category short name, role, amount…). */
export function MetaChip({ children }: { children: ReactNode }) {
  return (
    <StatusBadge size="sm" tone="muted">
      {children}
    </StatusBadge>
  );
}

/** Count pill; tone picks the one Badge/StatusBadge variant for that meaning. */
export function CountChip({
  tone = "primary",
  children,
}: {
  tone?: "primary" | "danger" | "muted";
  children: ReactNode;
}) {
  if (tone === "primary") return <Badge>{children}</Badge>;
  return (
    <StatusBadge size="sm" tone={tone}>
      {children}
    </StatusBadge>
  );
}

/** Money amount chip with the banknote icon, hidden when there is no amount. */
export function AmountChip({ amount }: { amount?: number | null }) {
  if (!amount || amount <= 0) return null;
  return (
    <MetaChip>
      <Banknote />
      {formatBnCurrency(amount)}
    </MetaChip>
  );
}

/** Label + count/percentage + shadcn Progress meter, one distribution row. */
export function DistributionBar({
  label,
  chip,
  count,
  percentage,
  tone = "primary",
}: {
  label: ReactNode;
  chip?: ReactNode;
  count: number;
  percentage: number;
  tone?: "primary" | "accent";
}) {
  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between text-xs">
        <div className="flex min-w-0 items-center gap-2">
          <span className="truncate font-semibold text-foreground">
            {label}
          </span>
          {chip}
        </div>
        <div className="flex shrink-0 items-center gap-2 text-muted-foreground">
          <span>{formatBnNumber(count)}টি</span>
          <span className="font-bold text-foreground">
            ({toBnDigits(percentage)}%)
          </span>
        </div>
      </div>
      <Progress
        aria-label={typeof label === "string" ? label : undefined}
        indicatorClassName={tone === "accent" ? "bg-accent" : undefined}
        value={Math.min(100, Math.max(4, percentage))}
      />
    </div>
  );
}

/** Section heading + optional description, one type style admin-wide. */
export function AdminSectionTitle({
  title,
  description,
}: {
  title: string;
  description?: string;
}) {
  return (
    <div>
      <h3 className="font-heading text-sm font-bold text-foreground">
        {title}
      </h3>
      {description && (
        <p className="text-[13px] text-muted-foreground">{description}</p>
      )}
    </div>
  );
}

/**
 * Checkbox option card for filter dialogs: the whole card is the Label, so
 * the border/shadow language lives here once instead of on every Label.
 */
export function CheckOption({
  label,
  checked,
  onChange,
}: {
  label: string;
  checked: boolean;
  onChange: () => void;
}) {
  return (
    <Label
      className={cn(
        "cursor-pointer justify-between gap-2 border-2 border-foreground px-3 py-2 text-xs transition-all",
        checked
          ? "bg-primary/10 font-bold text-foreground shadow-hard-sm"
          : "bg-background text-muted-foreground hover:bg-muted hover:text-foreground",
      )}
    >
      <span className="truncate">{label}</span>
      <Checkbox checked={checked} onChange={onChange} />
    </Label>
  );
}

/** Report-detail card shell: bordered card, secondary header strip, body. */
export function DetailCard({
  icon: Icon,
  title,
  description,
  action,
  children,
}: {
  icon?: ComponentType<{ className?: string }>;
  title: ReactNode;
  description: string;
  action?: ReactNode;
  children: ReactNode;
}) {
  return (
    <Card className="gap-0 py-0 shadow-hard">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b-2 border-foreground bg-secondary/40 px-5 py-4">
        <div className="flex items-center gap-2.5">
          {Icon && (
            <div className="grid size-8 place-items-center border border-foreground bg-primary text-primary-foreground">
              <Icon className="size-4" />
            </div>
          )}
          <div>
            <h2 className="font-heading text-sm font-bold text-foreground sm:text-base">
              {title}
            </h2>
            <p className="text-xs text-muted-foreground">{description}</p>
          </div>
        </div>
        {action}
      </div>
      {children}
    </Card>
  );
}

/** Admin table header cell: one padding/weight for every admin table. */
export function AdminTableHead({
  align,
  className,
  children,
}: {
  align?: "right";
  className?: string;
  children?: ReactNode;
}) {
  return (
    <TableHead
      className={cn(
        "py-3 font-bold text-foreground",
        align === "right" && "text-right",
        className,
      )}
    >
      {children}
    </TableHead>
  );
}

/** Admin table body cell: top-aligned, same vertical rhythm everywhere. */
export function AdminTableCell({
  align,
  className,
  children,
}: {
  align?: "right";
  className?: string;
  children?: ReactNode;
}) {
  return (
    <TableCell
      className={cn(
        "py-3 align-top",
        align === "right" && "text-right",
        className,
      )}
    >
      {children}
    </TableCell>
  );
}
