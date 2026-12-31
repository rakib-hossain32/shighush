import type { ReactNode } from "react";
import { AlertTriangleIcon, InboxIcon } from "lucide-react";

/**
 * Error and empty are different facts and must look different: an outage
 * must never read as "there is no data", and an empty result must never
 * read as a failure. Every list/detail page uses these two panels.
 */
export function DataError({
  title = "তথ্য লোড করা যায়নি",
  message,
  action,
}: {
  title?: string;
  message: string;
  action?: ReactNode;
}) {
  return (
    <div
      role="alert"
      className="flex items-start gap-3 border-2 border-destructive bg-destructive/5 p-4 shadow-hard-sm sm:p-5"
    >
      <span className="grid size-11 shrink-0 place-items-center border-2 border-destructive bg-destructive text-destructive-foreground">
        <AlertTriangleIcon className="size-5" />
      </span>
      <div className="min-w-0">
        <h2 className="font-heading text-base font-bold text-destructive">{title}</h2>
        <p className="mt-1 text-sm leading-6 text-muted-foreground">{message}</p>
        <p className="mt-1 text-sm text-muted-foreground">
          এটি তথ্য না থাকা নয় — সংযোগ বা সার্ভারের সমস্যা। কিছুক্ষণ পরে আবার চেষ্টা করুন।
        </p>
        {action && <div className="mt-3">{action}</div>}
      </div>
    </div>
  );
}

export function DataEmpty({
  title,
  message,
  action,
}: {
  title: string;
  message: string;
  action?: ReactNode;
}) {
  return (
    <div className="flex items-start gap-3 border-2 border-dashed border-border bg-muted/20 p-4 sm:p-5">
      <span className="grid size-11 shrink-0 place-items-center border-2 border-border bg-background text-muted-foreground">
        <InboxIcon className="size-5" />
      </span>
      <div className="min-w-0">
        <h2 className="font-heading text-base font-bold">{title}</h2>
        <p className="mt-1 text-sm leading-6 text-muted-foreground">{message}</p>
        {action && <div className="mt-3">{action}</div>}
      </div>
    </div>
  );
}
