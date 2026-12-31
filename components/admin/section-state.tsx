import { AlertTriangleIcon, InboxIcon } from "lucide-react";

/**
 * Honest per-section states for admin pages: one failing backend call
 * (e.g. a missing candidates endpoint) degrades its own section to a
 * Bengali error panel instead of crashing the whole page, and an empty
 * result is visibly different from a failure.
 */
export function SectionError({
  title,
  message,
}: {
  title: string;
  message: string;
}) {
  return (
    <div
      className="flex items-start gap-3 border-2 border-destructive/60 bg-destructive/5 p-4"
      role="alert"
    >
      <AlertTriangleIcon className="mt-0.5 size-5 shrink-0 text-destructive" />
      <div>
        <p className="text-sm font-bold text-foreground">{title}</p>
        <p className="mt-1 text-xs leading-6 text-muted-foreground">{message}</p>
      </div>
    </div>
  );
}

export function SectionEmpty({ message }: { message: string }) {
  return (
    <div className="flex items-start gap-3 border border-dashed border-border p-4">
      <InboxIcon className="mt-0.5 size-5 shrink-0 text-muted-foreground" />
      <p className="text-xs leading-6 text-muted-foreground">{message}</p>
    </div>
  );
}
