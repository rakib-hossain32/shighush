import type { LucideIcon } from "lucide-react";

import { cn } from "@/lib/utils";
import {
  DashedEmpty,
  Eyebrow,
  MutedText,
  PanelHeader,
  PanelHeading,
  StrongText,
} from "@/components/sections/shared/section-primitives";

/**
 * Shared building blocks for the statistics page. Every section header,
 * empty panel and ranked row uses these once — no per-section copies of
 * the same Tailwind strings (standing no-repeated-styles rule).
 */

export function SectionHeader({
  icon: Icon,
  eyebrow,
  title,
  description,
  action,
}: {
  icon: LucideIcon;
  eyebrow: string;
  title: string;
  description?: string;
  action?: React.ReactNode;
}) {
  return (
    <PanelHeader tone="card" density="stat">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0">
          <div className="flex items-center gap-1.5">
            <Icon aria-hidden="true" className="size-4 shrink-0 text-primary" />
            <Eyebrow className="text-[11px] sm:text-xs">
              {eyebrow}
            </Eyebrow>
          </div>
          <PanelHeading size="lg" className="mt-1 leading-snug break-words">
            {title}
          </PanelHeading>
          {description ? (
            <MutedText size="small" className="mt-1 max-w-2xl">
              {description}
            </MutedText>
          ) : null}
        </div>
        {action ? <div className="shrink-0">{action}</div> : null}
      </div>
    </PanelHeader>
  );
}

export function EmptyPanel({
  title,
  description,
}: {
  title: string;
  description: string;
}) {
  return (
    <DashedEmpty>
      <StrongText as="p" size="xs">{title}</StrongText>
      <MutedText size="small" className="mx-auto mt-1 max-w-md">
        {description}
      </MutedText>
    </DashedEmpty>
  );
}

/** One ranked row (area / category / service / institution). */
export function RankRow({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "border-2 border-border bg-background p-3.5 transition-colors hover:border-foreground hover:shadow-hard-sm sm:p-4",
        className,
      )}
    >
      {children}
    </div>
  );
}

