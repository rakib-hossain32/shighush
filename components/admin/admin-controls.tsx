import type { ReactNode } from "react";
import Link from "next/link";
import { RotateCcwIcon, SearchIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

/**
 * The one filter/form control language for the whole admin dashboard.
 *
 * Every list page (flags, people, users, audit logs, institutions) filters
 * through the URL with a plain GET form, and every registry form posts to a
 * server action — both use these wrappers so a search box, a select and a
 * field label look and behave identically everywhere. No page re-declares
 * its own input/select classes; the shadcn primitives carry the style.
 */

export type ControlOption = { value: string; label: string };

/** GET filter form shell: one surface, one spacing rhythm. */
export function FilterBar({
  action,
  children,
}: {
  action: string;
  children: ReactNode;
}) {
  return (
    <form
      action={action}
      className="flex flex-wrap items-end gap-3 border-2 border-foreground bg-card p-4 shadow-hard-sm"
      method="GET"
    >
      {children}
    </form>
  );
}

/** Search field with icon; submits as `name` in the GET query string. */
export function FilterSearch({
  name = "search",
  label,
  placeholder,
  defaultValue,
  className,
}: {
  name?: string;
  label: string;
  placeholder: string;
  defaultValue?: string;
  className?: string;
}) {
  return (
    <div className={`relative min-w-56 flex-1 ${className ?? ""}`}>
      <Label className="sr-only" htmlFor={`filter-${name}`}>
        {label}
      </Label>
      <SearchIcon className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
      <Input
        className="pl-9"
        defaultValue={defaultValue ?? ""}
        id={`filter-${name}`}
        name={name}
        placeholder={placeholder}
        type="search"
      />
    </div>
  );
}

/**
 * Labelled select for GET filter forms. The Base UI Select renders a hidden
 * input for `name`, so the chosen value lands in the query string on submit
 * exactly like a native select did; `items` lets the trigger show the
 * Bengali label for the current value.
 */
export function FilterSelect({
  name,
  label,
  defaultValue,
  options,
}: {
  name: string;
  label: string;
  defaultValue: string;
  options: ControlOption[];
}) {
  return (
    <div className="grid gap-1">
      <Label className="text-xs font-bold" htmlFor={`filter-${name}`}>
        {label}
      </Label>
      <Select defaultValue={defaultValue} items={options} name={name}>
        <SelectTrigger className="min-w-40" id={`filter-${name}`}>
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {options.map((option) => (
            <SelectItem key={option.value || "all"} value={option.value}>
              {option.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}

/** Date bound for GET filter forms (submits `yyyy-mm-dd`). */
export function FilterDate({
  name,
  label,
  defaultValue,
}: {
  name: string;
  label: string;
  defaultValue?: string;
}) {
  return (
    <div className="grid gap-1">
      <Label className="text-xs font-bold" htmlFor={`filter-${name}`}>
        {label}
      </Label>
      <Input
        defaultValue={defaultValue ?? ""}
        id={`filter-${name}`}
        name={name}
        type="date"
      />
    </div>
  );
}

/** Submit + optional reset, identical on every filter bar. */
export function FilterActions({
  resetHref,
  submitLabel = "ছাঁকুন",
}: {
  /** Shown only while a filter is active. */
  resetHref?: string;
  submitLabel?: string;
}) {
  return (
    <div className="flex items-center gap-2">
      <Button type="submit">{submitLabel}</Button>
      {resetHref && (
        <Button asChild variant="ghost">
          <Link href={resetHref}>
            <RotateCcwIcon />
            রিসেট
          </Link>
        </Button>
      )}
    </div>
  );
}

/** Labelled field wrapper for server-action forms (registry create forms). */
export function FormField({
  label,
  htmlFor,
  children,
}: {
  label: string;
  htmlFor: string;
  children: ReactNode;
}) {
  return (
    <div className="grid gap-1">
      <Label className="text-xs font-bold" htmlFor={htmlFor}>
        {label}
      </Label>
      {children}
    </div>
  );
}

/**
 * Controlled select for server-action forms. Controlled (not defaultValue)
 * so the form can reset it after a successful create — Base UI selects do
 * not follow a native form reset. The hidden `name` input carries the value
 * into FormData.
 */
export function FormSelect({
  name,
  label,
  value,
  onValueChange,
  options,
  disabled,
}: {
  name: string;
  label: string;
  value: string;
  onValueChange: (value: string) => void;
  options: ControlOption[];
  disabled?: boolean;
}) {
  return (
    <FormField htmlFor={`field-${name}`} label={label}>
      <Select
        disabled={disabled}
        items={options}
        name={name}
        onValueChange={(next) => onValueChange(next ?? "")}
        value={value}
      >
        <SelectTrigger className="w-full" id={`field-${name}`}>
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {options.map((option) => (
            <SelectItem key={option.value || "empty"} value={option.value}>
              {option.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </FormField>
  );
}
