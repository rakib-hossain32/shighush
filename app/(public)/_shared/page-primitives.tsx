import type { ReactNode } from "react";
import Link from "next/link";
import { ChevronRight, Home, Shield } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";

/**
 * Shared page-level primitives for the public directory/detail pages
 * (people, institutions, reports and their detail pages). One hero,
 * breadcrumb, stat-tile and empty/error language for every public page,
 * built only from shadcn primitives + Tailwind — pages pass content,
 * never repeat these class strings or restyle the primitives.
 */

/** Full-height page shell behind every directory/detail page. */
export function PageShell({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("min-h-screen bg-background text-foreground", className)}>
      {children}
    </div>
  );
}

/**
 * Editorial hero band: paper-grid texture, bottom rule and the centred
 * max-width container. `containerClassName` only adjusts vertical rhythm
 * (detail pages sit slightly tighter than directory pages).
 */
export function PageHero({
  children,
  containerClassName,
}: {
  children: ReactNode;
  containerClassName?: string;
}) {
  return (
    <section className="relative overflow-hidden border-b-2 border-border bg-card">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-[0.04] bg-[size:32px_32px] [background-image:linear-gradient(var(--foreground)_1px,transparent_1px),linear-gradient(90deg,var(--foreground)_1px,transparent_1px)]"
      />
      <div
        className={cn(
          "relative mx-auto max-w-7xl px-4 py-4 sm:px-6 sm:py-6 lg:px-8",
          containerClassName,
        )}
      >
        {children}
      </div>
    </section>
  );
}

/** Breadcrumb row at the top of the hero, with status badges opposite. */
export function HeroTopRow({ children }: { children: ReactNode }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border/70 pb-2">
      {children}
    </div>
  );
}

export interface BreadcrumbItem {
  label: ReactNode;
  href?: string;
}

/**
 * Home → … → current breadcrumb. The current page is the muted stamp;
 * intermediate items link back to their directory.
 */
export function PageBreadcrumb({
  items,
  current,
}: {
  items?: BreadcrumbItem[];
  current: ReactNode;
}) {
  return (
    <nav
      aria-label="ব্রেডক্রাম্ব"
      className="flex min-w-0 flex-wrap items-center gap-1.5 text-sm"
    >
      <Link
        className="inline-flex min-h-11 items-center gap-1.5 px-1 font-bold text-muted-foreground transition-colors hover:text-primary"
        href="/"
      >
        <Home aria-hidden="true" className="size-4" />
        <span>হোম</span>
      </Link>
      {items?.map((item) => (
        <span className="flex items-center gap-1.5" key={item.href}>
          <ChevronRight
            aria-hidden="true"
            className="size-3 text-muted-foreground/60"
          />
          <Link
            className="inline-flex min-h-11 items-center px-1 font-bold text-muted-foreground transition-colors hover:text-primary"
            href={item.href ?? "#"}
          >
            {item.label}
          </Link>
        </span>
      ))}
      <ChevronRight
        aria-hidden="true"
        className="size-3 text-muted-foreground/60"
      />
      <span className="bg-muted px-2 py-1 text-sm font-bold break-words text-foreground">
        {current}
      </span>
    </nav>
  );
}

/** Live-count stamp beside the breadcrumb (dot + Bengali count label). */
export function LiveBadge({
  children,
  pulse = false,
}: {
  children: ReactNode;
  pulse?: boolean;
}) {
  return (
    <span className="inline-flex items-center gap-1.5 border border-primary/40 bg-primary/10 px-2.5 py-1 text-sm font-bold text-primary">
      <span
        aria-hidden="true"
        className={cn("inline-block size-1.5 bg-primary", pulse && "animate-pulse")}
      />
      <span>{children}</span>
    </span>
  );
}

/** Secondary record-kind stamp beside the live badge (desktop only). */
export function RecordBadge({ children }: { children: ReactNode }) {
  return (
    <span className="hidden items-center gap-1.5 border border-border bg-background px-2.5 py-1 text-sm font-bold text-muted-foreground md:inline-flex">
      <Shield aria-hidden="true" className="size-3 text-primary" />
      <span>{children}</span>
    </span>
  );
}

/** Title + actions row under the breadcrumb. */
export function HeroTitleRow({ children }: { children: ReactNode }) {
  return (
    <div className="flex flex-col gap-3 py-3 min-[560px]:flex-row min-[560px]:items-center min-[560px]:justify-between sm:py-4">
      {children}
    </div>
  );
}

/** The one directory/detail H1 style. */
export function PageTitle({ children }: { children: ReactNode }) {
  return (
    <h1 className="font-heading text-[26px] leading-tight font-black tracking-tight text-foreground sm:text-3xl lg:text-4xl">
      {children}
    </h1>
  );
}

/** Hero lead paragraph (hidden on phones where the title carries it). */
export function PageLead({ children }: { children: ReactNode }) {
  return (
    <p className="mt-1.5 hidden max-w-2xl text-sm leading-relaxed text-muted-foreground sm:block">
      {children}
    </p>
  );
}

/** Desktop stat-tile cluster in the hero. */
export function StatTiles({ children }: { children: ReactNode }) {
  return <div className="hidden items-center gap-2 md:flex">{children}</div>;
}

/** One hero stat tile: big Bengali number over its label. */
export function StatTile({
  value,
  label,
}: {
  value: ReactNode;
  label: ReactNode;
}) {
  return (
    <div className="border-2 border-foreground bg-background px-2.5 py-1 text-center shadow-hard-sm">
      <span className="block text-base leading-none font-black text-foreground">
        {value}
      </span>
      <span className="text-[13px] font-medium text-muted-foreground">
        {label}
      </span>
    </div>
  );
}

/** Centred content column under the hero. */
export function DirectoryMain({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <main
      className={cn(
        "mx-auto max-w-7xl space-y-4 px-4 py-4 sm:px-6 sm:py-6 lg:px-8",
        className,
      )}
    >
      {children}
    </main>
  );
}

/** "Showing X of Y" strip above a directory grid. */
export function ResultsMetaRow({ children }: { children: ReactNode }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-2 text-sm text-muted-foreground">
      {children}
    </div>
  );
}

/**
 * Dashed empty/error state for directory pages. Uses the Card primitive
 * as-is (its default border/shadow); only the dashed edge and centred
 * layout are page-level choices, defined once here.
 */
export function EmptyStateCard({
  icon,
  title,
  description,
  headingAs: Heading = "h3",
  children,
}: {
  icon: ReactNode;
  title: ReactNode;
  description: ReactNode;
  headingAs?: "h2" | "h3";
  children?: ReactNode;
}) {
  return (
    <Card className="border-dashed px-6 py-10 text-center sm:px-10">
      <CardContent className="flex flex-col items-center p-0">
        <div className="mx-auto flex size-12 items-center justify-center border-2 border-foreground bg-muted text-foreground">
          {icon}
        </div>
        <Heading className="mt-3 font-heading text-base font-black text-foreground sm:text-lg">
          {title}
        </Heading>
        <p className="mt-1.5 max-w-md text-sm leading-relaxed text-muted-foreground">
          {description}
        </p>
        {children ? (
          <div className="mt-4 flex flex-wrap items-center justify-center gap-2.5">
            {children}
          </div>
        ) : null}
      </CardContent>
    </Card>
  );
}

/**
 * Full-page load-error state for detail pages: an outage is shown
 * honestly with a retry, never as a 404 or empty record.
 */
export function DetailLoadError({
  title,
  message,
  retryHref,
}: {
  title: ReactNode;
  message: ReactNode;
  retryHref: string;
}) {
  return (
    <main className="mx-auto max-w-3xl px-4 py-16">
      <Card
        className="border-destructive/60 bg-destructive/5 p-6"
        role="alert"
      >
        <h1 className="font-heading text-xl font-black">{title}</h1>
        <p className="mt-2 text-sm leading-7 text-muted-foreground">
          {message}
        </p>
        <div>
          <Button asChild className="mt-4">
            <Link href={retryHref}>আবার চেষ্টা করুন</Link>
          </Button>
        </div>
      </Card>
    </main>
  );
}

/**
 * Closing call-to-action card for the editorial pages (safety,
 * methodology): heading + copy left, action buttons right.
 */
export function CtaCard({
  title,
  description,
  children,
}: {
  title: ReactNode;
  description: ReactNode;
  children: ReactNode;
}) {
  return (
    <Card>
      <CardContent className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="font-heading text-lg font-extrabold text-foreground sm:text-xl">
            {title}
          </h2>
          <p className="mt-1.5 max-w-xl text-sm leading-7 text-muted-foreground">
            {description}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3">{children}</div>
      </CardContent>
    </Card>
  );
}
