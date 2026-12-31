import { describe, expect, test } from "vitest";

import { formatBnDate, formatBnDateTime, formatBnRelative } from "../format";

describe("Asia/Dhaka formatting", () => {
  test("UTC evening is next Dhaka morning, not server time", () => {
    // 2026-12-31T20:30Z = 2027-01-01 02:30 in Dhaka.
    expect(formatBnDateTime("2026-12-31T20:30:00.000Z")).toBe(
      "১ জানুয়ারি ২০২৭, রাত ২:৩০ (ঢাকা)",
    );
    expect(formatBnDate("2026-12-31T20:30:00.000Z")).toBe("১ জানুয়ারি ২০২৭");
  });

  test("Dhaka afternoon uses Bengali day-part", () => {
    // 10:00Z = 16:00 Dhaka.
    expect(formatBnDateTime("2026-12-31T10:00:00.000Z")).toBe(
      "৩১ ডিসেম্বর ২০২৬, দুপুর ৪:০০ (ঢাকা)",
    );
  });

  test("relative days are Dhaka calendar days", () => {
    const now = new Date("2026-12-31T19:00:00.000Z"); // 2027-01-01 01:00 Dhaka
    expect(formatBnRelative("2026-12-31T10:00:00.000Z", now)).toBe("গতকাল");
    expect(formatBnRelative("2026-12-31T18:30:00.000Z", now)).toBe("আজ");
  });
});
