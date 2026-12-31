"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { X } from "lucide-react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

/**
 * The one active-filter chip for the public directory pages (reports and
 * institutions). It is a shadcn Button — outline variant, 44px touch target — so its
 * border, shadow, hover press and focus outline can never drift from the
 * rest of the site. Pass `href` for URL-driven removal (reports) or
 * `onRemove` for client-driven removal (institutions); `clearAll` is the
 * dashed "সব মুছুন" variant of the same chip.
 */
export function FilterChip({
  label,
  icon,
  href,
  onRemove,
  removeLabel,
  clearAll = false,
}: {
  label: ReactNode;
  icon?: ReactNode;
  href?: string;
  onRemove?: () => void;
  removeLabel: string;
  clearAll?: boolean;
}) {
  const className = cn(
    "min-h-11 max-w-full px-3.5 text-sm",
    clearAll &&
      "border-dashed text-muted-foreground hover:text-destructive",
    !clearAll && "hover:text-destructive",
  );
  const content = (
    <>
      {icon}
      <span className="truncate">{label}</span>
      {!clearAll && <X aria-hidden="true" />}
    </>
  );

  if (href) {
    return (
      <Button asChild className={className} size="sm" variant="outline">
        <Link href={href} title={removeLabel}>
          {content}
        </Link>
      </Button>
    );
  }

  return (
    <Button
      aria-label={removeLabel}
      className={className}
      onClick={onRemove}
      size="sm"
      title={removeLabel}
      type="button"
      variant="outline"
    >
      {content}
    </Button>
  );
}
