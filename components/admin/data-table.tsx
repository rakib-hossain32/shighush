import type { ReactNode } from "react";
import Link from "next/link";

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { cn } from "@/lib/utils";

/**
 * One table for every staff list: reports, flags, appeals, institutions,
 * people, users, audit log. Each page is a column definition plus a query
 * call instead of bespoke markup, and every list shares the same row
 * behaviour:
 *
 * - Fully clickable rows via ONE stretched-link pattern: the `primary`
 *   column's link stretches over the whole row (`after:absolute
 *   after:inset-0`), so there is exactly one real anchor per row.
 * - Only cells marked `interactive` (checkbox, button, select, another
 *   link) are raised above that overlay. Plain cells must NOT be raised —
 *   a raised plain cell silently swallows the row click, which is how
 *   "hover promises click, only the title works" happened.
 * - Optional `mobileCard`: below `md` the table is replaced by cards
 *   (same rows, same actions) instead of hiding action columns, so core
 *   duties stay possible on a phone. Cards use `AdminMobileCard` +
 *   `StretchedLink` from this module — the same overlay, one system.
 *
 * Server Component: no client JavaScript of its own. Sorting/filtering go
 * through the URL; client callers may pass interactive cell content.
 */

export type Column<T> = {
  /** Stable identity for the column; also the React key. */
  key: string;
  header: ReactNode;
  cell: (row: T) => ReactNode;
  /** Right-align numerics and status columns. */
  align?: "start" | "end";
  /** Hide on narrow screens (desktop table only; see `mobileCard`). */
  hideBelow?: "sm" | "md" | "lg" | "xl";
  /** Extra classes on both the `<th>` and `<td>`. */
  className?: string;
  /**
   * Marks the column that carries the row link. Exactly one column should
   * set this when `rowHref` is provided.
   */
  primary?: boolean;
  /**
   * Cell contains its own control (checkbox/button/select/link) that must
   * stay usable above the stretched row link.
   */
  interactive?: boolean;
};

const HIDE_CLASS = {
  sm: "hidden sm:table-cell",
  md: "hidden md:table-cell",
  lg: "hidden lg:table-cell",
  xl: "hidden xl:table-cell",
} as const;

/** The stretched-link overlay classes — the one definition, reused by
 *  bespoke rows/cards that cannot use DataTable columns. The ancestor row
 *  or card must be `relative`. */
export const stretchedLinkClass =
  "after:absolute after:inset-0 after:content-[''] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring";

/** Raise an interactive element above a stretched row/card link. */
export const raiseInteractiveClass = "relative z-10";

/** Title link that makes its whole `relative` row/card clickable. */
export function StretchedLink({
  href,
  className,
  children,
}: {
  href: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <Link
      className={cn(
        "font-medium hover:text-primary hover:underline",
        stretchedLinkClass,
        className,
      )}
      href={href}
    >
      {children}
    </Link>
  );
}

/**
 * Mobile list card shell: same surface as the desktop table
 * (border-2 border-foreground, shadow-hard-sm), `relative` so a
 * StretchedLink title covers the card; wrap controls in
 * `raiseInteractiveClass`.
 */
export function AdminMobileCard({
  className,
  children,
}: {
  className?: string;
  children: ReactNode;
}) {
  return (
    <article
      className={cn(
        "relative border-2 border-foreground bg-card p-4 shadow-hard-sm transition-colors hover:bg-primary/5",
        className,
      )}
    >
      {children}
    </article>
  );
}

export function DataTable<T>({
  columns,
  rows,
  rowKey,
  rowHref,
  mobileCard,
  empty,
  className,
}: {
  columns: Array<Column<T>>;
  rows: T[];
  rowKey: (row: T) => string;
  /** When given, the `primary` column becomes a link covering the whole row. */
  rowHref?: (row: T) => string | undefined;
  /** Card rendering below `md`; actions must not be hidden instead. */
  mobileCard?: (row: T) => ReactNode;
  empty: { title: string; description?: string; action?: ReactNode };
  className?: string;
}) {
  const safeRows = Array.isArray(rows) ? rows : [];

  if (safeRows.length === 0) {
    return (
      <div className="border-2 border-dashed border-foreground bg-muted/40 p-10 text-center">
        <p className="font-bold">{empty.title}</p>
        {empty.description && (
          <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-muted-foreground">
            {empty.description}
          </p>
        )}
        {empty.action && <div className="mt-5 flex justify-center">{empty.action}</div>}
      </div>
    );
  }

  const table = (
    <div
      className={cn(
        "overflow-x-auto border-2 border-foreground bg-card shadow-hard-sm",
        mobileCard && "hidden md:block",
        className,
      )}
    >
      <Table>
        <TableHeader>
          <TableRow className="border-b-2 border-foreground bg-muted/40 hover:bg-muted/40">
            {columns.map((column, index) => (
              <TableHead
                className={cn(
                  "py-3 font-bold text-foreground",
                  index === 0 && "pl-4",
                  index === columns.length - 1 && "pr-4",
                  column.align === "end" && "text-right",
                  column.hideBelow && HIDE_CLASS[column.hideBelow],
                  column.className,
                )}
                key={column.key}
              >
                {column.header}
              </TableHead>
            ))}
          </TableRow>
        </TableHeader>

        <TableBody>
          {safeRows.map((row) => {
            const href = rowHref?.(row);

            return (
              <TableRow
                className={cn(
                  "relative h-14 transition-colors",
                  href && "hover:bg-primary/5 focus-within:bg-primary/5",
                )}
                key={rowKey(row)}
              >
                {columns.map((column, index) => {
                  const content = column.cell(row);

                  return (
                    <TableCell
                      className={cn(
                        "py-3 align-top",
                        index === 0 && "pl-4",
                        index === columns.length - 1 && "pr-4",
                        column.align === "end" && "text-right",
                        column.hideBelow && HIDE_CLASS[column.hideBelow],
                        column.className,
                      )}
                      key={column.key}
                    >
                      {href && column.primary ? (
                        <StretchedLink href={href}>{content}</StretchedLink>
                      ) : column.interactive ? (
                        <span className={raiseInteractiveClass}>{content}</span>
                      ) : (
                        content
                      )}
                    </TableCell>
                  );
                })}
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
    </div>
  );

  if (!mobileCard) return table;

  return (
    <>
      <div className="flex flex-col gap-3 md:hidden">
        {safeRows.map((row) => (
          <div key={rowKey(row)}>{mobileCard(row)}</div>
        ))}
      </div>
      {table}
    </>
  );
}

/** Two-line cell: a title with quieter supporting text under it. */
export function CellStack({
  title,
  subtitle,
}: {
  title: ReactNode;
  subtitle?: ReactNode;
}) {
  return (
    <span className="flex min-w-0 flex-col gap-0.5">
      <span className="truncate">{title}</span>
      {subtitle && (
        <span className="truncate text-xs font-normal text-muted-foreground">{subtitle}</span>
      )}
    </span>
  );
}
