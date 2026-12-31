import Link from "next/link";

import {
  Pagination as PaginationRoot,
  PaginationContent,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination";
import { formatBnNumber } from "@/lib/format";
import type { PaginationMeta } from "@/services/_shared/types";

/**
 * Link-based pagination. No client JavaScript: every page is a real URL, so it is
 * shareable, crawlable and back-button correct. Replaces the "আরও দেখুন" button that
 * had no handler.
 *
 * `params` is the current searchParams; `page` is overwritten and everything else
 * (filters, search, sort) is carried through.
 *
 * Built on the shadcn primitives in `@/components/ui/pagination` (which reuse
 * the shared Button variants), so this file only owns the page-window and
 * href logic — no control styling of its own.
 */
export function Pagination({
  meta,
  basePath,
  params = {},
  showSinglePage = false,
  pageParam = "page",
}: {
  meta: PaginationMeta;
  basePath: string;
  params?: Record<string, string | string[] | undefined>;
  showSinglePage?: boolean;
  /** Query key for the page number; lets a second list (e.g. candidates) paginate independently. */
  pageParam?: string;
}) {
  // Safety: handle undefined or invalid meta
  const safeMeta = meta || { page: 1, limit: 20, total: 0, totalPages: 1 };
  const { page = 1, totalPages = 1, total = 0 } = safeMeta;

  if (totalPages <= 1 && !showSinglePage) return null;

  const href = (page: number) => {
    const query = new URLSearchParams();
    for (const [key, value] of Object.entries(params)) {
      if (key === pageParam || value === undefined) continue;
      for (const item of Array.isArray(value) ? value : [value]) {
        if (item !== "") query.append(key, item);
      }
    }
    if (page > 1) query.set(pageParam, String(page));
    const qs = query.toString();
    return qs ? `${basePath}?${qs}` : basePath;
  };

  // A compact window around the current page, so 40 pages do not render 40 links.
  const windowStart = Math.max(1, Math.min(page - 1, totalPages - 2));
  const windowEnd = Math.min(totalPages, windowStart + 2);
  const pages = Array.from(
    { length: windowEnd - windowStart + 1 },
    (_, i) => windowStart + i,
  );

  return (
    <PaginationRoot className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-border pt-5 text-sm">
      <p className="text-muted-foreground">
        মোট {formatBnNumber(total)}টির মধ্যে পৃষ্ঠা {formatBnNumber(page)} /{" "}
        {formatBnNumber(totalPages)}
      </p>

      <PaginationContent>
        <PaginationItem>
          {page > 1 ? (
            <PaginationPrevious asChild>
              <Link href={href(page - 1)} rel="prev">
                আগের পাতা
              </Link>
            </PaginationPrevious>
          ) : (
            <PaginationPrevious disabled />
          )}
        </PaginationItem>

        {pages.map((value) => (
          <PaginationItem key={value}>
            <PaginationLink
              asChild
              isActive={value === page}
              aria-label={`পৃষ্ঠা ${formatBnNumber(value)}`}
            >
              <Link href={href(value)}>{formatBnNumber(value)}</Link>
            </PaginationLink>
          </PaginationItem>
        ))}

        <PaginationItem>
          {page < totalPages ? (
            <PaginationNext asChild>
              <Link href={href(page + 1)} rel="next">
                পরের পাতা
              </Link>
            </PaginationNext>
          ) : (
            <PaginationNext disabled />
          )}
        </PaginationItem>
      </PaginationContent>
    </PaginationRoot>
  );
}
