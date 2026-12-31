import * as React from "react"
import { ChevronLeftIcon, ChevronRightIcon, MoreHorizontalIcon } from "lucide-react"

import { cn } from "@/lib/utils"
import { Button, type ButtonProps } from "@/components/ui/button"

/**
 * shadcn Pagination primitives in the site's one control language: every
 * link is a `Button asChild`, so border-2 border-foreground, shadow-hard-sm,
 * the outline-2 focus and the h-11 / size-11 (default / icon) 44px touch target comes from
 * `buttonVariants` alone — no pagination-local copy of those styles.
 * The current page is the `default` (primary) variant, other pages and
 * previous/next are `outline`.
 *
 * Links stay real links: pass `href` for a plain anchor, or `asChild` with a
 * Next.js `<Link>` child (href/rel and any other anchor attributes then live
 * on that child) for client-side navigation. A `disabled` previous/next
 * renders a disabled Button instead of a link, so there is no dead anchor
 * to focus or follow.
 */

function Pagination({ className, ...props }: React.ComponentProps<"nav">) {
  return (
    <nav
      aria-label="পৃষ্ঠা নির্বাচন"
      data-slot="pagination"
      className={cn(className)}
      {...props}
    />
  )
}

function PaginationContent({ className, ...props }: React.ComponentProps<"ul">) {
  return (
    <ul
      data-slot="pagination-content"
      className={cn("flex flex-wrap items-center gap-1.5", className)}
      {...props}
    />
  )
}

function PaginationItem({ className, ...props }: React.ComponentProps<"li">) {
  return (
    <li
      data-slot="pagination-item"
      className={cn("inline-flex", className)}
      {...props}
    />
  )
}

/**
 * Only the attributes a pagination link needs are accepted here; in
 * `asChild` mode anything else belongs on the child link itself. (Spreading
 * full anchor props onto Button would clash: anchor `type`/event handlers
 * are not button ones.)
 */
type PaginationLinkProps = Pick<
  React.ComponentProps<"a">,
  "href" | "rel" | "target" | "id" | "title" | "aria-label" | "aria-current"
> & {
  className?: string
  children?: React.ReactNode
  isActive?: boolean
  disabled?: boolean
  asChild?: boolean
  size?: ButtonProps["size"]
}

function PaginationLink({
  className,
  isActive = false,
  disabled = false,
  asChild = false,
  size = "icon",
  href,
  rel,
  target,
  id,
  title,
  "aria-label": ariaLabel,
  "aria-current": ariaCurrent,
  children,
}: PaginationLinkProps) {
  const variant = isActive ? "default" : "outline"
  const current = isActive ? "page" : ariaCurrent

  if (disabled) {
    // A disabled control is a Button, not a link: href/rel/target do not apply.
    return (
      <Button
        data-slot="pagination-link"
        data-active={isActive}
        variant={variant}
        size={size}
        disabled
        id={id}
        title={title}
        aria-label={ariaLabel}
        aria-current={current}
        className={cn(isActive && "font-black", className)}
      >
        {children}
      </Button>
    )
  }

  if (asChild) {
    // Slot merges these onto the child link.
    return (
      <Button
        asChild
        data-slot="pagination-link"
        data-active={isActive}
        variant={variant}
        size={size}
        id={id}
        title={title}
        aria-label={ariaLabel}
        aria-current={current}
        className={cn(isActive && "font-black", className)}
      >
        {children}
      </Button>
    )
  }

  return (
    <Button
      asChild
      data-slot="pagination-link"
      data-active={isActive}
      variant={variant}
      size={size}
      className={cn(isActive && "font-black", className)}
    >
      <a
        href={href}
        rel={rel}
        target={target}
        id={id}
        title={title}
        aria-label={ariaLabel}
        aria-current={current}
      >
        {children}
      </a>
    </Button>
  )
}

function PaginationPrevious({
  className,
  children,
  disabled = false,
  asChild = false,
  "aria-label": ariaLabel,
  ...props
}: PaginationLinkProps) {
  if (disabled) {
    return (
      <PaginationLink
        disabled
        size="default"
        className={className}
        aria-label={ariaLabel ?? "আগের পাতা"}
      >
        <ChevronLeftIcon aria-hidden="true" />
        {typeof children === "string" ? children : "আগের পাতা"}
      </PaginationLink>
    )
  }

  if (asChild) {
    const child = React.Children.only(children) as React.ReactElement<{
      children?: React.ReactNode
    }>
    return (
      <PaginationLink
        asChild
        size="default"
        className={className}
        aria-label={ariaLabel}
        {...props}
      >
        {React.cloneElement(
          child,
          undefined,
          <ChevronLeftIcon key="icon" aria-hidden="true" />,
          child.props.children ?? "আগের পাতা",
        )}
      </PaginationLink>
    )
  }

  return (
    <PaginationLink
      size="default"
      className={className}
      aria-label={ariaLabel}
      {...props}
    >
      <ChevronLeftIcon aria-hidden="true" />
      {children ?? "আগের পাতা"}
    </PaginationLink>
  )
}

function PaginationNext({
  className,
  children,
  disabled = false,
  asChild = false,
  "aria-label": ariaLabel,
  ...props
}: PaginationLinkProps) {
  if (disabled) {
    return (
      <PaginationLink
        disabled
        size="default"
        className={className}
        aria-label={ariaLabel ?? "পরের পাতা"}
      >
        {typeof children === "string" ? children : "পরের পাতা"}
        <ChevronRightIcon aria-hidden="true" />
      </PaginationLink>
    )
  }

  if (asChild) {
    const child = React.Children.only(children) as React.ReactElement<{
      children?: React.ReactNode
    }>
    return (
      <PaginationLink
        asChild
        size="default"
        className={className}
        aria-label={ariaLabel}
        {...props}
      >
        {React.cloneElement(
          child,
          undefined,
          child.props.children ?? "পরের পাতা",
          <ChevronRightIcon key="icon" aria-hidden="true" />,
        )}
      </PaginationLink>
    )
  }

  return (
    <PaginationLink
      size="default"
      className={className}
      aria-label={ariaLabel}
      {...props}
    >
      {children ?? "পরের পাতা"}
      <ChevronRightIcon aria-hidden="true" />
    </PaginationLink>
  )
}

function PaginationEllipsis({
  className,
  ...props
}: React.ComponentProps<"span">) {
  return (
    <span
      data-slot="pagination-ellipsis"
      aria-hidden="true"
      className={cn(
        "flex size-11 items-center justify-center text-muted-foreground [&>svg]:size-4",
        className,
      )}
      {...props}
    >
      <MoreHorizontalIcon />
      <span className="sr-only">আরও পৃষ্ঠা</span>
    </span>
  )
}

export {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
  PaginationPrevious,
  PaginationNext,
  PaginationEllipsis,
}
