import type { ReactNode } from "react";
import { AlertTriangleIcon, InboxIcon } from "lucide-react";

import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { cn } from "@/lib/utils";

/**
 * Honest per-section states for admin pages — the one feedback language
 * (shadcn Alert for errors, dashed panel for empty) instead of each page
 * hand-building its own banner. A failing backend call degrades its own
 * section to a Bengali error instead of crashing the page, and an empty
 * result is visibly different from a failure. `action` carries the retry
 * affordance so an error is never a dead end.
 */
export function SectionError({
  title,
  message,
  action,
}: {
  title: string;
  message: string;
  action?: ReactNode;
}) {
  return (
    <Alert variant="destructive">
      <AlertTriangleIcon />
      <AlertTitle>{title}</AlertTitle>
      <AlertDescription>
        <p>{message}</p>
        {action && <div className="mt-3">{action}</div>}
      </AlertDescription>
    </Alert>
  );
}

export function SectionEmpty({
  message,
  action,
  className,
}: {
  message: string;
  action?: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "flex items-start gap-3 border-2 border-dashed border-foreground bg-muted/40 p-4",
        className,
      )}
    >
      <InboxIcon className="mt-0.5 size-5 shrink-0 text-muted-foreground" />
      <div>
        <p className="text-xs leading-6 text-muted-foreground">{message}</p>
        {action && <div className="mt-3">{action}</div>}
      </div>
    </div>
  );
}
