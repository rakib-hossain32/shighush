import { describe, expect, test } from "vitest";
import { parseDataRecord, parseListEnvelope } from "../envelope";
import { ApiError, userFacingError } from "../api-error";

describe("parseListEnvelope", () => {
  test("canonical shape", () => {
    const { items, meta } = parseListEnvelope({
      success: true,
      data: [{ id: 1 }],
      meta: { page: 2, limit: 10, total: 25, totalPages: 3 },
    });
    expect(items).toHaveLength(1);
    expect(meta).toEqual({ page: 2, limit: 10, total: 25, totalPages: 3 });
  });

  test("legacy nested shape with pages", () => {
    const { items, meta } = parseListEnvelope(
      { data: { institutions: [{ id: 1 }, { id: 2 }], pagination: { page: 1, limit: 2, total: 4, pages: 2 } } },
      ["institutions"],
    );
    expect(items).toHaveLength(2);
    expect(meta.totalPages).toBe(2);
  });

  test("bare array and garbage never throw", () => {
    expect(parseListEnvelope([{ id: 1 }]).items).toHaveLength(1);
    expect(parseListEnvelope(null).items).toEqual([]);
    expect(parseListEnvelope("nope").items).toEqual([]);
    expect(parseListEnvelope({ data: { unexpected: true } }).items).toEqual([]);
  });
});

describe("parseDataRecord", () => {
  test("unwraps data, falls back to root, null on garbage", () => {
    expect(parseDataRecord({ data: { id: "1" } })).toEqual({ id: "1" });
    expect(parseDataRecord({ id: "1" })).toEqual({ id: "1" });
    expect(parseDataRecord(null)).toBeNull();
    expect(parseDataRecord([1])).toBeNull();
  });
});

describe("userFacingError", () => {
  test("short Bengali 4xx backend message passes through", () => {
    const err = new ApiError({ message: "ইমেইলটি আগেই ব্যবহৃত হয়েছে", status: 409 });
    expect(userFacingError(err)).toBe("ইমেইলটি আগেই ব্যবহৃত হয়েছে");
  });

  test("raw technical/English/5xx messages never reach the screen", () => {
    for (const err of [
      new ApiError({ message: "MongoServerError: E11000 duplicate key", status: 400 }),
      new ApiError({ message: "Internal Server Error", status: 500 }),
      new ApiError({ message: "সার্ভার ত্রুটি at Object.<anonymous> (index.js:1:1)", status: 500 }),
      new Error("TypeError: undefined is not a function"),
    ]) {
      const shown = userFacingError(err);
      expect(shown).toMatch(/[\u0980-\u09FF]/);
      expect(shown).not.toMatch(/Mongo|TypeError|Internal|at Object/);
    }
  });

  test("status-specific Bengali guidance", () => {
    expect(userFacingError(new ApiError({ message: "x", status: 401 }))).toContain("লগইন");
    expect(userFacingError(new ApiError({ message: "x", status: 403 }))).toContain("অনুমতি");
    expect(userFacingError(new ApiError({ message: "x", status: 0 }))).toContain("সংযোগ");
    expect(
      userFacingError(new ApiError({ message: "x", status: 429, retryAfterSeconds: 30 })),
    ).toContain("30");
  });
});
