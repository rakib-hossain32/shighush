/**
 * Defensive parsing of backend envelopes.
 *
 * Canonical contract (Phase 1):
 *   list    → { success: true, data: [...], meta: { page, limit, total, totalPages } }
 *   single  → { success: true, data: {...} }
 *   error   → { success: false, message (Bengali), code }
 *
 * The pre-Phase-1 backend also emitted nested shapes such as
 * `{ data: { institutions: [...], pagination: { pages } } }`, which crashed
 * `response.data.map(...)` on the public institutions page and in the
 * sitemap. These helpers accept the canonical shape first and the known
 * legacy shapes second, and they never throw on a shape surprise — a
 * malformed payload becomes an empty list / null record, which the UI
 * renders as an honest empty state instead of a runtime crash.
 */

import type { PaginationMeta } from "@/services/_shared/types";

export type UnknownRecord = Record<string, unknown>;

export function asRecord(value: unknown): UnknownRecord | null {
  return value !== null && typeof value === "object" && !Array.isArray(value)
    ? (value as UnknownRecord)
    : null;
}

export function asArray(value: unknown): unknown[] {
  return Array.isArray(value) ? value : [];
}

export function pickString(
  record: UnknownRecord | null,
  ...keys: string[]
): string | undefined {
  if (!record) return undefined;
  for (const key of keys) {
    const value = record[key];
    if (typeof value === "string" && value.trim() !== "") return value;
    if (typeof value === "number" && Number.isFinite(value)) return String(value);
  }
  return undefined;
}

export function toFiniteNumber(value: unknown, fallback = 0): number {
  const num = typeof value === "string" ? Number(value) : value;
  return typeof num === "number" && Number.isFinite(num) ? num : fallback;
}

export function toNonNegativeInt(value: unknown, fallback = 0): number {
  return Math.max(0, Math.trunc(toFiniteNumber(value, fallback)));
}

function parseMeta(raw: unknown, itemCount: number): PaginationMeta {
  const meta = asRecord(raw);
  const page = Math.max(1, toNonNegativeInt(meta?.page, 1) || 1);
  const limit = Math.max(1, toNonNegativeInt(meta?.limit, itemCount) || itemCount || 1);
  const total = toNonNegativeInt(meta?.total, itemCount);
  const totalPagesRaw = toNonNegativeInt(meta?.totalPages ?? meta?.pages, 0);
  const totalPages =
    totalPagesRaw > 0 ? totalPagesRaw : Math.max(1, Math.ceil(total / limit) || 1);
  return { page, limit, total, totalPages };
}

/**
 * Extract a list + pagination meta from any known envelope shape.
 * `nestedKeys` names the legacy inner arrays (e.g. "institutions", "people").
 */
export function parseListEnvelope(
  payload: unknown,
  nestedKeys: string[] = [],
): { items: unknown[]; meta: PaginationMeta } {
  const root = asRecord(payload);

  // Canonical: { success, data: [...], meta }
  if (root && Array.isArray(root.data)) {
    return { items: root.data, meta: parseMeta(root.meta, root.data.length) };
  }

  // Legacy nested: { data: { institutions: [...], pagination: {...} } }
  const dataRecord = asRecord(root?.data);
  if (dataRecord) {
    for (const key of nestedKeys) {
      if (Array.isArray(dataRecord[key])) {
        const items = dataRecord[key] as unknown[];
        return {
          items,
          meta: parseMeta(dataRecord.meta ?? dataRecord.pagination, items.length),
        };
      }
    }
    // { data: { items: [...] } } / { data: { results: [...] } }
    for (const key of ["items", "results", "records"]) {
      if (Array.isArray(dataRecord[key])) {
        const items = dataRecord[key] as unknown[];
        return {
          items,
          meta: parseMeta(dataRecord.meta ?? dataRecord.pagination, items.length),
        };
      }
    }
  }

  // Bare array payload.
  if (Array.isArray(payload)) {
    return { items: payload, meta: parseMeta(undefined, payload.length) };
  }

  return { items: [], meta: parseMeta(root?.meta, 0) };
}

/** Extract the `data` record from a single-resource envelope, or null. */
export function parseDataRecord(payload: unknown): UnknownRecord | null {
  const root = asRecord(payload);
  if (!root) return null;
  return asRecord(root.data) ?? root;
}
