import React from "react";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, LucideIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { SectionEyebrow } from "./home-shared";

export interface SectionHeaderAction {
  href: string;
  label: string;
  icon?: LucideIcon;
  variant?: "link" | "button";
}

export interface SectionHeaderProps {
  badgeIcon?: LucideIcon;
  badgeText: string;
  title: React.ReactNode;
  description?: React.ReactNode;
  action?: SectionHeaderAction;
  children?: React.ReactNode;
  className?: string;
  borderBottom?: boolean;
}

export function SectionHeader({
  badgeIcon: BadgeIcon,
  badgeText,
  title,
  description,
  action,
  children,
  className,
  borderBottom = false,
}: SectionHeaderProps) {
  const ActionIcon = action?.icon || (action?.variant === "button" ? ArrowUpRight : ArrowRight);

  return (
    <div
      className={cn(
        "flex flex-col justify-between gap-6 lg:flex-row lg:items-end",
        borderBottom && "border-b-2 border-border pb-6 sm:pb-8",
        className,
      )}
    >
      {/* Left Column: Badge & Title */}
      <div className="max-w-2xl">
        <SectionEyebrow icon={BadgeIcon} className="px-2.5 text-[13px] sm:px-3 sm:text-xs">
          {badgeText}
        </SectionEyebrow>

        <h2 className="mt-3 text-2xl font-extrabold tracking-tight text-foreground sm:mt-4 sm:text-3xl md:text-4xl lg:text-5xl leading-tight">
          {title}
        </h2>

        {description && (
          <p className="mt-2.5 sm:mt-3 text-xs sm:text-sm md:text-base leading-relaxed text-muted-foreground max-w-xl">
            {description}
          </p>
        )}
      </div>

      {/* Right Column: Optional Action or Children */}
      {(action || children) && (
        <div className="shrink-0 flex flex-col justify-end lg:pl-6">
          {action && (
            action.variant === "button" ? (
              <Button asChild>
                <Link href={action.href}>
                  <span>{action.label}</span>
                  <ActionIcon className="size-4" />
                </Link>
              </Button>
            ) : (
              <Button
                asChild
                variant="link"
                className="h-auto px-0 text-xs text-foreground hover:text-primary sm:text-sm"
              >
                <Link href={action.href}>
                  <span>{action.label}</span>
                  <ActionIcon className="size-3.5 text-primary transition-transform group-hover/button:translate-x-0.5 sm:size-4" />
                </Link>
              </Button>
            )
          )}
          {children}
        </div>
      )}
    </div>
  );
}
