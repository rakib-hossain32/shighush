import { describe, expect, test } from "vitest";
import {
  EVIDENCE_MAX_BYTES,
  isAcceptedEvidenceType,
  validateEvidenceFile,
} from "../evidence-file";

describe("evidence file validation", () => {
  test("accepts common evidence types", () => {
    expect(validateEvidenceFile({ name: "photo.jpg", type: "image/jpeg", size: 1024 })).toBeNull();
    expect(validateEvidenceFile({ name: "receipt.pdf", type: "application/pdf", size: 2048 })).toBeNull();
    // Extension fallback when the browser sends no MIME type.
    expect(isAcceptedEvidenceType({ name: "VOICE.MP3", type: "" })).toBe(true);
  });

  test("rejects empty, oversized and unsupported files with Bengali reasons", () => {
    expect(validateEvidenceFile({ name: "a.jpg", type: "image/jpeg", size: 0 })).toContain("খালি");
    expect(
      validateEvidenceFile({ name: "big.mp4", type: "video/mp4", size: EVIDENCE_MAX_BYTES + 1 }),
    ).toContain("১০ এমবি");
    expect(
      validateEvidenceFile({ name: "evil.exe", type: "application/x-msdownload", size: 10 }),
    ).toContain("সমর্থিত নয়");
    expect(
      validateEvidenceFile({ name: "script.svg", type: "image/svg+xml", size: 10 }),
    ).toContain("সমর্থিত নয়");
  });
});
