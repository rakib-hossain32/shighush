import { describe, expect, test } from "vitest";

import { isSessionRecoveryReason, safeReturnTo } from "../constants";

describe("safeReturnTo", () => {
  test.each([
    ["/admin", "/admin"],
    ["/admin/reports", "/admin/reports"],
    ["/admin/reports?status=published", "/admin/reports?status=published"],
    ["/admin/reports/abc", "/admin/reports/abc"],
    // Open redirects and lookalikes fall back to the dashboard.
    ["//evil.example", "/admin"],
    ["https://evil.example/admin", "/admin"],
    ["/administrator", "/admin"],
    ["/adminXYZ", "/admin"],
    ["/admin\\@evil.example", "/admin"],
    // The login page itself would loop.
    ["/admin/login", "/admin"],
    ["/admin/login?next=/admin/reports", "/admin"],
    ["", "/admin"],
    [null, "/admin"],
    [undefined, "/admin"],
    [42, "/admin"],
  ])("safeReturnTo(%j) = %j", (input, expected) => {
    expect(safeReturnTo(input)).toBe(expected);
  });
});

describe("isSessionRecoveryReason", () => {
  test("accepts only the known recovery reasons", () => {
    expect(isSessionRecoveryReason("revoked")).toBe(true);
    expect(isSessionRecoveryReason("inactive")).toBe(true);
    expect(isSessionRecoveryReason("expired")).toBe(true);
    expect(isSessionRecoveryReason("whatever")).toBe(false);
    expect(isSessionRecoveryReason(null)).toBe(false);
  });
});
